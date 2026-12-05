import { afterEach, expect, mock, test } from "bun:test";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PasswordFieldPreview } from "@/components/registry/forms/password-field-preview";
import {
  PASSWORD_FIELD_VARIANTS,
  PasswordField,
  PasswordFieldCapsLock,
  PasswordFieldControl,
  PasswordFieldDescription,
  PasswordFieldError,
  PasswordFieldInput,
  PasswordFieldLabel,
  PasswordFieldRequirement,
  PasswordFieldRequirements,
  PasswordFieldReveal,
  PasswordFieldStrength,
  type PasswordFieldVariant,
} from "@/registry/uai/components/password-field";

const long = (value: string) => value.length >= 8;
const digit = (value: string) => /\d/.test(value);

function Field({
  variant,
  invalid = false,
  disabled = false,
  defaultValue = "",
  announceDelay = 900,
}: {
  variant?: PasswordFieldVariant;
  invalid?: boolean;
  disabled?: boolean;
  defaultValue?: string;
  announceDelay?: number;
}) {
  return (
    <PasswordField
      inputId="password"
      variant={variant}
      required
      invalid={invalid}
      disabled={disabled}
      defaultValue={defaultValue}
    >
      <PasswordFieldLabel>Password</PasswordFieldLabel>
      <PasswordFieldControl>
        <PasswordFieldInput />
        <PasswordFieldReveal />
      </PasswordFieldControl>
      <PasswordFieldDescription>Use a phrase only you know.</PasswordFieldDescription>
      <PasswordFieldCapsLock />
      <PasswordFieldStrength />
      <PasswordFieldRequirements announceDelay={announceDelay}>
        <PasswordFieldRequirement test={long}>8 characters</PasswordFieldRequirement>
        <PasswordFieldRequirement test={digit}>A number</PasswordFieldRequirement>
      </PasswordFieldRequirements>
      <PasswordFieldError>Choose a longer password.</PasswordFieldError>
    </PasswordField>
  );
}

const input = () => document.getElementById("password") as HTMLInputElement;
const describedText = () =>
  (input().getAttribute("aria-describedby") ?? "")
    .split(" ")
    .map((id) => document.getElementById(id)?.getAttribute("data-slot"));

afterEach(() => {
  mock.restore();
});

test("labels the input and links its guidance without native validation", () => {
  render(<Field />);
  const field = screen.getByLabelText("Password (required)") as HTMLInputElement;
  expect(field.type).toBe("password");
  expect(field.required).toBe(false);
  expect(field.getAttribute("aria-required")).toBe("true");
  expect(field.getAttribute("aria-invalid")).toBeNull();
  expect(describedText()).toEqual([
    "password-field-description",
    "password-field-strength",
    "password-field-requirements",
  ]);
  expect(screen.queryByRole("alert")).toBeNull();
});

test("checks consumer rules as the person types and derives strength from them", async () => {
  const user = userEvent.setup();
  render(<Field />);
  const meter = screen.getByRole("meter", { name: "Strength" });
  expect(meter.getAttribute("aria-valuetext")).toBe("No password yet");
  const items = () => screen.getAllByRole("listitem").map((item) => item.textContent);
  expect(items()).toEqual(["Not met: 8 characters", "Not met: A number"]);

  await user.type(input(), "lantern");
  expect(meter.getAttribute("aria-valuenow")).toBe("0");
  expect(meter.getAttribute("aria-valuetext")).toBe("Too weak");

  await user.type(input(), "s9");
  expect(items()).toEqual(["Met: 8 characters", "Met: A number"]);
  expect(meter.getAttribute("aria-valuenow")).toBe("4");
  expect(meter.getAttribute("aria-valuetext")).toBe("Strong");
  expect(input().closest("[data-slot=password-field]")?.getAttribute("data-complete")).toBe("true");
});

test("prefers an explicit score and met flag over derived values", () => {
  render(
    <PasswordField defaultValue="correct horse">
      <PasswordFieldLabel>Password</PasswordFieldLabel>
      <PasswordFieldControl>
        <PasswordFieldInput />
      </PasswordFieldControl>
      <PasswordFieldStrength score={2} labels={["0", "1", "Médio", "3", "4"]} label="Força" />
      <PasswordFieldRequirements>
        <PasswordFieldRequirement met={false} test={() => true}>
          Not in a known breach
        </PasswordFieldRequirement>
      </PasswordFieldRequirements>
    </PasswordField>,
  );
  const meter = screen.getByRole("meter", { name: "Força" });
  expect(meter.getAttribute("aria-valuetext")).toBe("Médio");
  expect(screen.getByRole("listitem").getAttribute("data-met")).toBeNull();
});

test("announces requirement progress once typing pauses, not per keystroke", async () => {
  render(<Field announceDelay={40} />);
  const status = screen.getByRole("status");
  fireEvent.change(input(), { target: { value: "a" } });
  fireEvent.change(input(), { target: { value: "a1" } });
  expect(status.textContent).toBe("");
  await act(() => new Promise((resolve) => setTimeout(resolve, 60)));
  expect(status.textContent).toBe("1 of 2 requirements met");
  fireEvent.change(input(), { target: { value: "a1bcdefgh" } });
  fireEvent.change(input(), { target: { value: "a1bcdefg" } });
  await act(() => new Promise((resolve) => setTimeout(resolve, 60)));
  expect(status.textContent).toBe("All requirements met");
});

test("reveal is a pressed toggle that keeps focus and the caret in the input", async () => {
  const user = userEvent.setup();
  render(<Field defaultValue="hunter22" />);
  const reveal = screen.getByRole("button", { name: "Show password" });
  expect(reveal.getAttribute("aria-pressed")).toBe("false");
  await user.click(input());
  input().setSelectionRange(3, 3);
  await user.click(reveal);
  expect(reveal.getAttribute("aria-pressed")).toBe("true");
  expect(input().type).toBe("text");
  expect(document.activeElement).toBe(input());
  expect(input().selectionStart).toBe(3);
  await user.click(reveal);
  expect(input().type).toBe("password");
  expect(screen.getByRole("button", { name: "Show password" })).toBe(reveal);
});

test("warns about Caps Lock while typing and links the warning", async () => {
  render(<Field />);
  const field = input();
  field.focus();
  const caps = { getModifierState: (key: string) => key === "CapsLock" };
  fireEvent.keyDown(field, { key: "A", ...caps });
  // fireEvent can't set getModifierState, so patch the native event.
  const event = new KeyboardEvent("keyup", { key: "A", bubbles: true });
  Object.defineProperty(event, "getModifierState", { value: caps.getModifierState });
  act(() => {
    field.dispatchEvent(event);
  });
  expect(document.querySelector("[data-slot=password-field-caps-lock]")?.textContent).toBe(
    "Caps Lock is on",
  );
  expect(screen.getByRole("status").textContent).toBe("Caps Lock is on");
  expect(describedText()).toContain("password-field-caps-lock");
  act(() => {
    field.blur();
  });
  const warning = document.querySelector("[data-slot=password-field-caps-lock]");
  expect(warning?.getAttribute("data-state")).toBe("closed");
  await act(() => new Promise((resolve) => setTimeout(resolve, 200)));
  expect(document.querySelector("[data-slot=password-field-caps-lock]")).toBeNull();
});

test("shows an inline error with an exit, and supports disabled", async () => {
  const view = render(<Field invalid />);
  expect(input().getAttribute("aria-invalid")).toBe("true");
  expect(screen.getByRole("alert").textContent).toBe("Choose a longer password.");
  expect(describedText()).toContain("password-field-error");
  view.rerender(<Field />);
  const error = document.querySelector("[data-slot=password-field-error]");
  expect(error?.getAttribute("data-state")).toBe("closed");
  expect(error?.className).toContain("animate-out");
  await act(() => new Promise((resolve) => setTimeout(resolve, 200)));
  expect(document.querySelector("[data-slot=password-field-error]")).toBeNull();

  view.rerender(<Field disabled />);
  expect(input().disabled).toBe(true);
  expect(
    (screen.getByRole("button", { name: "Show password" }) as HTMLButtonElement).disabled,
  ).toBe(true);
});

test("each variant has its own structure", async () => {
  for (const variant of PASSWORD_FIELD_VARIANTS) {
    const view = render(<Field variant={variant} defaultValue="lanterns" />);
    const root = view.container.querySelector("[data-slot=password-field]");
    expect(root?.getAttribute("data-variant")).toBe(variant);
    const visible = [...view.container.querySelectorAll("li")].filter((item) => !item.hidden);
    const meter = view.container.querySelector("[data-slot=password-field-control-meter]");
    if (variant === "stacked") {
      expect(visible).toHaveLength(2);
      expect(meter).toBeNull();
    }
    if (variant === "inline") {
      // Met rules leave; the bar rides the field's bottom edge.
      await act(() => new Promise((resolve) => setTimeout(resolve, 200)));
      expect(
        [...view.container.querySelectorAll("li")]
          .filter((item) => !item.hidden)
          .map((i) => i.textContent),
      ).toEqual(["Not met: A number"]);
      expect(meter).not.toBeNull();
      expect(screen.getByText("1 of 2 requirements met")).toBeDefined();
    }
    if (variant === "compact") {
      expect(visible.map((item) => item.textContent)).toEqual(["Not met: A number"]);
      expect(meter).toBeNull();
    }
    view.unmount();
  }
});

test("fails clearly outside its root", () => {
  expect(() => render(<PasswordFieldInput />)).toThrow("within PasswordField");
  expect(() =>
    render(
      <PasswordField>
        <PasswordFieldRequirement>Eight characters</PasswordFieldRequirement>
      </PasswordField>,
    ),
  ).toThrow("within PasswordFieldRequirements");
});

test("the preview renders every variant", () => {
  for (const variant of PASSWORD_FIELD_VARIANTS) {
    const view = render(<PasswordFieldPreview variant={variant} />);
    expect(screen.getByLabelText("New password (required)")).toBeDefined();
    view.unmount();
  }
});
