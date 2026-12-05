import { expect, mock, test } from "bun:test";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { CodeFieldPreview } from "@/components/registry/forms/code-field-preview";
import {
  CODE_FIELD_VARIANTS,
  CodeField,
  CodeFieldCell,
  CodeFieldControl,
  CodeFieldDescription,
  CodeFieldError,
  CodeFieldGroup,
  CodeFieldLabel,
  type CodeFieldProps,
  CodeFieldSeparator,
  CodeFieldStatus,
} from "@/registry/uai/components/code-field";

function Field({ cells = 6, ...props }: Partial<CodeFieldProps> & { cells?: number }) {
  const positions = [...Array(cells).keys()];
  const half = Math.ceil(cells / 2);
  return (
    <CodeField length={cells} {...props}>
      <CodeFieldLabel>Verification code</CodeFieldLabel>
      <CodeFieldControl name="code">
        <CodeFieldGroup>
          {positions.slice(0, half).map((position) => (
            <CodeFieldCell key={position} index={position} />
          ))}
        </CodeFieldGroup>
        <CodeFieldSeparator />
        <CodeFieldGroup>
          {positions.slice(half).map((position) => (
            <CodeFieldCell key={position} index={position} />
          ))}
        </CodeFieldGroup>
      </CodeFieldControl>
      <CodeFieldDescription>Sent to your phone.</CodeFieldDescription>
      <CodeFieldError>That code doesn’t match.</CodeFieldError>
      <CodeFieldStatus>
        {props.busy ? "Checking code…" : props.success ? "Verified" : null}
      </CodeFieldStatus>
    </CodeField>
  );
}

const cellText = (container: HTMLElement) =>
  [...container.querySelectorAll<HTMLElement>("[data-slot=code-field-cell]")].map(
    (cell) => cell.textContent,
  );
const activeIndex = (container: HTMLElement) =>
  container.querySelector<HTMLElement>("[data-slot=code-field-cell][data-active]")?.dataset.index;

test("exposes one labelled input built for one-time codes, with decorative cells", () => {
  const view = render(<Field />);
  const input = screen.getByRole("textbox", { name: "Verification code" }) as HTMLInputElement;
  expect(input.getAttribute("autocomplete")).toBe("one-time-code");
  expect(input.getAttribute("inputmode")).toBe("numeric");
  expect(input.maxLength).toBe(6);
  expect(input.name).toBe("code");
  expect(
    input
      .getAttribute("aria-describedby")
      ?.split(" ")
      .map((id) => document.getElementById(id)?.textContent ?? null),
  ).toEqual(["Sent to your phone.", null, ""]);
  expect(screen.getAllByRole("textbox")).toHaveLength(1);
  for (const group of view.container.querySelectorAll("[data-slot=code-field-group]")) {
    expect(group.getAttribute("aria-hidden")).toBe("true");
  }
  expect(view.container.querySelectorAll("[data-slot=code-field-cell]")).toHaveLength(6);
  expect(
    view.container
      .querySelector("[data-slot=code-field-cell]")
      ?.className.includes("border-border"),
  ).toBe(true);
});

test("types into the next cell, rejects letters, and completes once", async () => {
  const user = userEvent.setup();
  const complete = mock((_code: string) => {});
  const change = mock((_code: string) => {});
  const view = render(<Field onComplete={complete} onValueChange={change} />);
  const input = screen.getByRole("textbox") as HTMLInputElement;
  await user.click(input);
  await user.keyboard("48a2");
  expect(input.value).toBe("482");
  expect(cellText(view.container)).toEqual(["4", "8", "2", "", "", ""]);
  expect(activeIndex(view.container)).toBe("3");
  expect(view.container.querySelector("[data-active] .motion-safe\\:animate-pulse")).not.toBeNull();
  await user.keyboard("913");
  expect(input.value).toBe("482913");
  expect(complete).toHaveBeenCalledTimes(1);
  expect(complete).toHaveBeenCalledWith("482913");
  expect(change).toHaveBeenLastCalledWith("482913");
});

test("paste fills every cell and strips spaces and dashes", async () => {
  const user = userEvent.setup();
  const complete = mock((_code: string) => {});
  const view = render(<Field onComplete={complete} />);
  const input = screen.getByRole("textbox") as HTMLInputElement;
  await user.click(input);
  await user.paste("482 - 913");
  expect(input.value).toBe("482913");
  expect(cellText(view.container)).toEqual(["4", "8", "2", "9", "1", "3"]);
  expect(complete).toHaveBeenCalledWith("482913");
  // A full code keeps the last cell selected, so the next character replaces it.
  expect(activeIndex(view.container)).toBe("5");
});

test("autofill landing a whole code beside old digits keeps only the new code", () => {
  render(<Field defaultValue="12" />);
  const input = screen.getByRole("textbox") as HTMLInputElement;
  act(() => {
    input.focus();
    input.setSelectionRange(2, 2);
    fireEvent.select(input);
  });
  act(() => {
    fireEvent.change(input, { target: { value: "12482913" } });
  });
  expect(input.value).toBe("482913");
});

test("Backspace steps back and arrows, Home, and End move between cells", async () => {
  const user = userEvent.setup();
  const view = render(<Field defaultValue="4829" />);
  const input = screen.getByRole("textbox") as HTMLInputElement;
  // Focus lands on the first empty cell.
  await user.tab();
  await act(() => new Promise((resolve) => setTimeout(resolve, 0)));
  expect(activeIndex(view.container)).toBe("4");
  await user.keyboard("{Backspace}");
  expect(input.value).toBe("482");
  expect(activeIndex(view.container)).toBe("3");
  await user.keyboard("{ArrowLeft}{ArrowLeft}");
  expect(activeIndex(view.container)).toBe("1");
  // The active cell is overwritten in place, then the next filled cell is selected.
  await user.keyboard("7");
  expect(input.value).toBe("472");
  expect(activeIndex(view.container)).toBe("2");
  await user.keyboard("{Home}");
  expect(activeIndex(view.container)).toBe("0");
  await user.keyboard("{End}");
  expect(activeIndex(view.container)).toBe("3");
  await user.keyboard("{ArrowRight}");
  expect(activeIndex(view.container)).toBe("3");
});

test("alphanumeric codes uppercase letters and drop punctuation", async () => {
  const user = userEvent.setup();
  render(<Field cells={4} pattern="alphanumeric" />);
  const input = screen.getByRole("textbox") as HTMLInputElement;
  expect(input.getAttribute("inputmode")).toBe("text");
  await user.click(input);
  await user.keyboard("a-7k");
  expect(input.value).toBe("A7K");
});

test("invalid, busy, success, and disabled states", () => {
  const view = render(<Field defaultValue="482913" invalid />);
  const input = screen.getByRole("textbox") as HTMLInputElement;
  const control = view.container.querySelector("[data-slot=code-field-control]");
  expect(input.getAttribute("aria-invalid")).toBe("true");
  expect(screen.getByRole("alert").textContent).toBe("That code doesn’t match.");
  expect(control?.className).toContain("animate-shake");
  expect(control?.className).toContain("motion-reduce:animate-none");
  expect(view.container.firstElementChild?.getAttribute("data-state")).toBe("invalid");

  view.rerender(<Field defaultValue="482913" invalid busy />);
  expect(input.readOnly).toBe(true);
  expect(input.disabled).toBe(false);
  expect(input.getAttribute("aria-busy")).toBe("true");
  expect(input.getAttribute("aria-invalid")).toBeNull();
  expect(screen.queryByRole("alert")).toBeNull();
  expect(control?.className).not.toContain("animate-shake");
  expect(screen.getByRole("status").textContent).toBe("Checking code…");
  expect(screen.getByRole("status").querySelector(".shimmer-text")).not.toBeNull();

  view.rerender(<Field defaultValue="482913" success />);
  expect(input.readOnly).toBe(true);
  expect(screen.getByRole("status").textContent).toBe("Verified");
  expect(screen.getByRole("status").querySelector("svg")).not.toBeNull();
  expect(view.container.querySelector("[data-slot=code-field-cell]")?.className).toContain(
    "text-success-ink",
  );

  view.rerender(<Field defaultValue="482913" disabled />);
  expect(input.disabled).toBe(true);
  expect(control?.className).toContain("opacity-55");
});

test("a controlled value stays in the consumer's hands", async () => {
  const user = userEvent.setup();
  function Controlled() {
    const [code, setCode] = useState("");
    return (
      <>
        <Field value={code} onValueChange={(next) => setCode(next.slice(0, 3))} />
        <output>{code}</output>
      </>
    );
  }
  render(<Controlled />);
  const input = screen.getByRole("textbox") as HTMLInputElement;
  await user.click(input);
  await user.keyboard("48291");
  expect(input.value).toBe("482");
});

test("keyboard focus outlines the whole field; pointer focus does not", async () => {
  const user = userEvent.setup();
  const view = render(<Field />);
  const control = view.container.querySelector("[data-slot=code-field-control]");
  await user.tab();
  expect(control?.hasAttribute("data-focus-visible")).toBe(true);
  await user.tab();
  expect(control?.hasAttribute("data-focus-visible")).toBe(false);
  await user.click(screen.getByRole("textbox"));
  expect(control?.hasAttribute("data-focus-visible")).toBe(false);
});

test("the preview verifies the sent code and clears a wrong one", async () => {
  const user = userEvent.setup();
  render(<CodeFieldPreview />);
  const input = screen.getByRole("textbox") as HTMLInputElement;
  await user.click(input);
  await user.keyboard("111111");
  expect(input.getAttribute("aria-busy")).toBe("true");
  await act(() => new Promise((resolve) => setTimeout(resolve, 750)));
  expect(screen.getByRole("alert").textContent).toContain("doesn’t match");
  expect(input.value).toBe("");
  await user.click(screen.getByRole("button", { name: "Fill from text message" }));
  await act(() => new Promise((resolve) => setTimeout(resolve, 750)));
  expect(screen.getByRole("status").textContent).toBe("Phone verified");
});

test("ships every variant and fails clearly outside its root", () => {
  for (const variant of CODE_FIELD_VARIANTS) {
    const view = render(<Field variant={variant} />);
    expect(view.container.firstElementChild?.getAttribute("data-variant")).toBe(variant);
    view.unmount();
  }
  expect(() => render(<CodeFieldCell index={0} />)).toThrow("within CodeField");
  expect(() =>
    render(
      <CodeFieldControl>
        <span />
      </CodeFieldControl>,
    ),
  ).toThrow("within CodeField");
});
