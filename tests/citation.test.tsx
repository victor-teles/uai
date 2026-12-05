import { expect, mock, test } from "bun:test";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  CITATION_VARIANTS,
  Citation,
  CitationClaim,
  CitationExcerpt,
  CitationLink,
  CitationPopover,
  type CitationProps,
  CitationSource,
  CitationTitle,
  CitationTrigger,
} from "@/registry/uai/components/citation";

function Fixture(props: CitationProps) {
  return (
    <p>
      Heat pumps cut emissions{" "}
      <Citation index={1} {...props}>
        <CitationClaim>by roughly 45%</CitationClaim>
        <CitationTrigger />
        <CitationPopover>
          <CitationSource>iea.org</CitationSource>
          <CitationTitle>The Future of Heat Pumps</CitationTitle>
          <CitationExcerpt>Emissions fall by around 45%.</CitationExcerpt>
          <CitationLink href="https://www.iea.org">Open report</CitationLink>
        </CitationPopover>
      </Citation>{" "}
      <button type="button">After</button>
    </p>
  );
}

test("opens on focus, lets keyboard users reach the link, and closes on Escape", async () => {
  const user = userEvent.setup();
  render(<Fixture />);
  const trigger = screen.getByRole("button", { name: "Source 1" });
  expect(trigger.getAttribute("aria-expanded")).toBe("false");
  await user.tab();
  expect(document.activeElement).toBe(trigger);
  expect(trigger.getAttribute("aria-expanded")).toBe("true");
  const preview = screen.getByRole("group", { name: "The Future of Heat Pumps" });
  expect(trigger.getAttribute("aria-controls")).toBe(preview.id);
  await user.tab();
  expect(document.activeElement).toBe(screen.getByRole("link", { name: "Open report" }));
  await user.keyboard("{Escape}");
  expect(document.activeElement).toBe(trigger);
  expect(trigger.getAttribute("aria-expanded")).toBe("false");
});

test("portals the preview next to its marker so an overflow container cannot clip it", () => {
  const view = render(
    <div style={{ overflow: "auto", height: 40 }}>
      <Fixture defaultOpen />
    </div>,
  );
  const preview = screen.getByRole("group", { name: "The Future of Heat Pumps" });
  const root = view.container.querySelector('[data-slot="citation"]') as HTMLElement;
  expect(root.contains(preview)).toBe(false);
  expect(view.container.contains(preview)).toBe(false);
  expect(preview.getAttribute("data-side")).toBe("bottom");
  expect(preview.className).toContain("data-[state=closed]:animate-out");
});

test("Shift+Tab from the source link returns to the marker", async () => {
  const user = userEvent.setup();
  render(<Fixture />);
  await user.tab();
  await user.tab();
  expect(document.activeElement).toBe(screen.getByRole("link", { name: "Open report" }));
  await user.tab({ shift: true });
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Source 1" }));
  expect(screen.getByRole("group")).toBeTruthy();
});

test("closes when focus leaves the citation", async () => {
  const user = userEvent.setup();
  render(<Fixture defaultOpen />);
  screen.getByRole("link").focus();
  await user.tab();
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "After" }));
  expect(screen.queryByRole("group")).toBeNull();
});

/** Lets the hover-intent and close timers run. */
const wait = (ms: number) => act(() => new Promise<void>((resolve) => setTimeout(resolve, ms)));
const expanded = (name: string) =>
  screen.getByRole("button", { name }).getAttribute("aria-expanded");
/** The citation root at `index`, which owns the hover handlers. */
function citationRoot(container: HTMLElement, index = 0) {
  const root = container.querySelectorAll<HTMLElement>('[data-slot="citation"]')[index];
  if (!root) throw new Error(`No citation at index ${index}`);
  return root;
}

test("opens on hover once the pointer settles and reports controlled changes", async () => {
  const change = mock((_open: boolean) => {});
  const view = render(<Fixture open={false} onOpenChange={change} />);
  fireEvent.pointerEnter(citationRoot(view.container), { pointerType: "mouse" });
  expect(change).not.toHaveBeenCalled();
  await wait(200);
  expect(change).toHaveBeenCalledWith(true);
  expect(expanded("Source 1")).toBe("false");
});

test("does not open when the pointer only passes through", async () => {
  const view = render(<Fixture />);
  const root = citationRoot(view.container);
  fireEvent.pointerEnter(root, { pointerType: "mouse" });
  fireEvent.pointerLeave(root, { pointerType: "mouse" });
  await wait(200);
  expect(expanded("Source 1")).toBe("false");
});

test("keeps one preview open at a time", async () => {
  const view = render(
    <>
      <Fixture />
      <Fixture index={2} />
    </>,
  );
  const first = citationRoot(view.container, 0);
  const second = citationRoot(view.container, 1);
  fireEvent.pointerEnter(first, { pointerType: "mouse" });
  await wait(200);
  expect(expanded("Source 1")).toBe("true");
  // The first card can cover the second marker, so opening the second closes the first at once.
  fireEvent.focus(screen.getByRole("button", { name: "Source 2" }));
  expect(expanded("Source 1")).toBe("false");
  expect(expanded("Source 2")).toBe("true");
  expect(second.getAttribute("data-state")).toBe("open");
  // A closing card must not take the pointer back.
  expect(document.querySelector('[data-slot="citation-popover"]')?.className).toContain(
    "data-[state=closed]:pointer-events-none",
  );
});

test("closes when the pointer leaves before the open state has rendered", async () => {
  const view = render(<Fixture />);
  const root = citationRoot(view.container);
  // Open and leave arrive in one batch, so the leave handler still belongs to the closed render.
  act(() => {
    fireEvent.focus(screen.getByRole("button", { name: "Source 1" }));
    fireEvent.pointerLeave(root, { pointerType: "mouse" });
  });
  expect(expanded("Source 1")).toBe("true");
  await wait(360);
  expect(expanded("Source 1")).toBe("false");
});

test("stays open while the pointer crosses from the marker to the card", async () => {
  const view = render(<Fixture />);
  const root = citationRoot(view.container);
  fireEvent.pointerEnter(root, { pointerType: "mouse" });
  await wait(200);
  fireEvent.pointerLeave(root, { pointerType: "mouse" });
  await wait(200);
  expect(expanded("Source 1")).toBe("true");
  fireEvent.pointerEnter(screen.getByRole("group"), { pointerType: "mouse" });
  await wait(360);
  expect(expanded("Source 1")).toBe("true");
});

test("stays open when the pointer returns from the card to the marker", async () => {
  const view = render(<Fixture />);
  const trigger = screen.getByRole("button", { name: "Source 1" });
  fireEvent.pointerEnter(citationRoot(view.container), { pointerType: "mouse" });
  await wait(200);
  const card = screen.getByRole("group");
  // A card that opens over the marker takes the pointer, then hands it back as it settles.
  fireEvent.pointerOut(trigger, { relatedTarget: card, pointerType: "mouse" });
  fireEvent.pointerOut(card, { relatedTarget: trigger, pointerType: "mouse" });
  await wait(360);
  expect(expanded("Source 1")).toBe("true");
});

test("renders every variant and guards compound children", () => {
  for (const variant of CITATION_VARIANTS) {
    const view = render(<Fixture variant={variant} />);
    expect(view.container.querySelector("[data-variant]")?.getAttribute("data-variant")).toBe(
      variant,
    );
    view.unmount();
  }
  expect(() => render(<CitationTrigger />)).toThrow("CitationTrigger must be used within Citation");
});

test("closes on a press outside the citation or on Escape, but not on a press inside", async () => {
  const user = userEvent.setup();
  const view = render(<Fixture defaultOpen />);
  const trigger = screen.getByRole("button", { name: "Source 1" });
  await user.click(screen.getByText("by roughly 45%"));
  await user.click(screen.getByText("Emissions fall by around 45%."));
  expect(trigger.getAttribute("aria-expanded")).toBe("true");
  await user.click(document.body);
  expect(trigger.getAttribute("aria-expanded")).toBe("false");
  expect(screen.queryByRole("group")).toBeNull();

  // Hover opens without focus, so Escape has to be caught outside the citation.
  (document.activeElement as HTMLElement | null)?.blur();
  fireEvent.pointerEnter(citationRoot(view.container), { pointerType: "mouse" });
  await wait(200);
  expect(trigger.getAttribute("aria-expanded")).toBe("true");
  await user.keyboard("{Escape}");
  expect(trigger.getAttribute("aria-expanded")).toBe("false");
  expect(document.activeElement).toBe(document.body);
});
