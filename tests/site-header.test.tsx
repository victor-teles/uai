import { expect, test } from "bun:test";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  SITE_HEADER_VARIANTS,
  SiteHeader,
  SiteHeaderAction,
  SiteHeaderActions,
  SiteHeaderAnnouncement,
  SiteHeaderBrand,
  SiteHeaderLink,
  SiteHeaderMenu,
  SiteHeaderMenuContent,
  SiteHeaderMenuGroup,
  SiteHeaderMenuLabel,
  SiteHeaderMenuLink,
  SiteHeaderMenuLinkDescription,
  SiteHeaderMenuLinkTitle,
  SiteHeaderMenuTrigger,
  SiteHeaderNav,
  SiteHeaderRow,
  SiteHeaderSheet,
  SiteHeaderSheetTrigger,
  type SiteHeaderVariant,
} from "@/registry/uai/blocks/site-header";

function ProductMenu() {
  return (
    <SiteHeaderMenu value="product">
      <SiteHeaderMenuTrigger>Product</SiteHeaderMenuTrigger>
      <SiteHeaderMenuContent>
        <SiteHeaderMenuGroup>
          <SiteHeaderMenuLabel>Platform</SiteHeaderMenuLabel>
          <SiteHeaderMenuLink href="#inbox">
            <SiteHeaderMenuLinkTitle>Shared inbox</SiteHeaderMenuLinkTitle>
            <SiteHeaderMenuLinkDescription>One queue</SiteHeaderMenuLinkDescription>
          </SiteHeaderMenuLink>
          <SiteHeaderMenuLink href="#routing">
            <SiteHeaderMenuLinkTitle>Routing</SiteHeaderMenuLinkTitle>
          </SiteHeaderMenuLink>
          <SiteHeaderMenuLink href="#updates">
            <SiteHeaderMenuLinkTitle>Customer updates</SiteHeaderMenuLinkTitle>
          </SiteHeaderMenuLink>
        </SiteHeaderMenuGroup>
      </SiteHeaderMenuContent>
    </SiteHeaderMenu>
  );
}

function Fixture({
  variant,
  onValueChange,
}: {
  variant?: SiteHeaderVariant;
  onValueChange?: (value: string | null) => void;
}) {
  return (
    <SiteHeader variant={variant} onValueChange={onValueChange}>
      <SiteHeaderAnnouncement>
        <p>New: WhatsApp routing</p>
      </SiteHeaderAnnouncement>
      <SiteHeaderRow>
        <SiteHeaderBrand href="#home">Ferrow</SiteHeaderBrand>
        <SiteHeaderNav>
          <ProductMenu />
          <SiteHeaderLink href="#pricing" active>
            Pricing
          </SiteHeaderLink>
        </SiteHeaderNav>
        <SiteHeaderActions>
          <SiteHeaderAction href="#sign-in" priority="secondary">
            Sign in
          </SiteHeaderAction>
          <SiteHeaderAction href="#trial">Start free trial</SiteHeaderAction>
        </SiteHeaderActions>
        <SiteHeaderSheetTrigger />
        <SiteHeaderSheet>
          <SiteHeaderNav>
            <ProductMenu />
            <SiteHeaderLink href="#pricing" active>
              Pricing
            </SiteHeaderLink>
          </SiteHeaderNav>
        </SiteHeaderSheet>
      </SiteHeaderRow>
    </SiteHeader>
  );
}

function trigger() {
  return screen.getByRole("button", { name: "Product" });
}
function panel() {
  const id = trigger().getAttribute("aria-controls");
  const element = id ? document.getElementById(id) : null;
  if (!element) throw new Error("panel missing");
  return element;
}

test("renders a header with a labelled nav, the current page, and one primary action", () => {
  render(<Fixture />);
  const header = document.querySelector("header");
  expect(header?.dataset.slot).toBe("site-header");
  const nav = screen.getByRole("navigation", { name: "Main" });
  const current = within(nav).getByRole("link", { name: "Pricing" });
  expect(current.getAttribute("aria-current")).toBe("page");
  expect(screen.getByRole("link", { name: "Start free trial" }).dataset.priority).toBe("primary");
  expect(screen.getByRole("link", { name: "Sign in" }).dataset.priority).toBe("secondary");
});

test("renders every variant on the root and mounts the panel only while open", () => {
  for (const variant of SITE_HEADER_VARIANTS) {
    const view = render(<Fixture variant={variant} />);
    expect(view.container.querySelector("header")?.dataset.variant).toBe(variant);
    expect(trigger().getAttribute("aria-expanded")).toBe("false");
    expect(trigger().hasAttribute("aria-controls")).toBe(false);
    expect(view.container.querySelector('[data-slot="site-header-menu-content"]')).toBeNull();
    view.unmount();
  }
});

test("a click toggles the menu, whose groups are named by their labels", async () => {
  const user = userEvent.setup();
  const changes: (string | null)[] = [];
  render(<Fixture onValueChange={(value) => changes.push(value)} />);
  await user.click(trigger());
  expect(trigger().getAttribute("aria-expanded")).toBe("true");
  expect(panel().dataset.state).toBe("open");
  expect(within(panel()).getByRole("group", { name: "Platform" })).toBeTruthy();
  await user.click(trigger());
  expect(trigger().getAttribute("aria-expanded")).toBe("false");
  expect(trigger().hasAttribute("aria-controls")).toBe(false);
  expect(changes).toEqual(["product", null]);
});

test("ArrowDown opens and focuses the first link; arrows, End, and Escape follow", async () => {
  const user = userEvent.setup();
  render(<Fixture />);
  trigger().focus();
  await user.keyboard("{ArrowDown}");
  expect(trigger().getAttribute("aria-expanded")).toBe("true");
  expect(document.activeElement?.textContent).toContain("Shared inbox");
  await user.keyboard("{ArrowDown}");
  expect(document.activeElement?.textContent).toBe("Routing");
  await user.keyboard("{End}");
  expect(document.activeElement?.textContent).toBe("Customer updates");
  await user.keyboard("{ArrowDown}");
  expect(document.activeElement?.textContent).toContain("Shared inbox");
  await user.keyboard("{Escape}");
  expect(trigger().getAttribute("aria-expanded")).toBe("false");
  expect(document.activeElement).toBe(trigger());
});

test("Enter and Space open the menu from the trigger", async () => {
  const user = userEvent.setup();
  render(<Fixture />);
  trigger().focus();
  await user.keyboard("{Enter}");
  expect(trigger().getAttribute("aria-expanded")).toBe("true");
  await user.keyboard(" ");
  expect(trigger().getAttribute("aria-expanded")).toBe("false");
  await user.keyboard(" ");
  expect(trigger().getAttribute("aria-expanded")).toBe("true");
});

test("following a link or pressing outside closes the menu", async () => {
  const user = userEvent.setup();
  render(
    <>
      <Fixture />
      <button type="button">Outside</button>
    </>,
  );
  await user.click(trigger());
  await user.click(within(panel()).getByRole("link", { name: /Routing/ }));
  expect(trigger().getAttribute("aria-expanded")).toBe("false");
  await user.click(trigger());
  await user.click(screen.getByRole("button", { name: "Outside" }));
  expect(trigger().getAttribute("aria-expanded")).toBe("false");
});

test("a press on a group label keeps the menu open, and tabbing out closes it", async () => {
  const user = userEvent.setup();
  render(<Fixture />);
  await user.click(trigger());
  await user.click(within(panel()).getByText("Platform"));
  expect(trigger().getAttribute("aria-expanded")).toBe("true");
  within(panel()).getByRole("link", { name: "Customer updates" }).focus();
  await user.tab();
  expect(trigger().getAttribute("aria-expanded")).toBe("false");
});

test("hover opens after the pointer rests and closes after it leaves", async () => {
  render(<Fixture />);
  const menu = trigger().closest("li") as HTMLElement;
  fireEvent.pointerEnter(menu, { pointerType: "mouse" });
  expect(trigger().getAttribute("aria-expanded")).toBe("false");
  await waitFor(() => expect(trigger().getAttribute("aria-expanded")).toBe("true"));
  fireEvent.pointerLeave(menu, { pointerType: "mouse" });
  expect(trigger().getAttribute("aria-expanded")).toBe("true");
  await waitFor(() => expect(trigger().getAttribute("aria-expanded")).toBe("false"));
});

test("the mobile sheet lists menus as disclosures and closes on navigation", async () => {
  const user = userEvent.setup();
  render(<Fixture />);
  await user.click(screen.getByRole("button", { name: "Open menu" }));
  const sheet = await screen.findByRole("dialog", { name: "Menu" });
  const disclosure = within(sheet).getByRole("button", { name: "Product" });
  expect(disclosure.getAttribute("aria-expanded")).toBe("false");
  await user.click(disclosure);
  expect(disclosure.getAttribute("aria-expanded")).toBe("true");
  const content = document.getElementById(disclosure.getAttribute("aria-controls") ?? "");
  expect(content?.dataset.state).toBe("open");
  await user.click(within(sheet).getByRole("link", { name: /Routing/ }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
});

test("Escape and the close button close the sheet", async () => {
  const user = userEvent.setup();
  render(<Fixture />);
  await user.click(screen.getByRole("button", { name: "Open menu" }));
  await screen.findByRole("dialog", { name: "Menu" });
  await user.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  await user.click(screen.getByRole("button", { name: "Open menu" }));
  await user.click(await screen.findByRole("button", { name: "Close menu" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
});

test("condenses once the page scrolls past the announcement", () => {
  render(<Fixture />);
  const header = document.querySelector("header") as HTMLElement;
  expect(header.dataset.condensed).toBeUndefined();
  const scrollTo = (top: number) =>
    act(() => {
      Object.defineProperty(window, "scrollY", { value: top, configurable: true });
      window.dispatchEvent(new Event("scroll"));
    });
  scrollTo(120);
  expect(header.dataset.condensed).toBe("true");
  scrollTo(0);
  expect(header.dataset.condensed).toBeUndefined();
});

test("guards parts outside their root", () => {
  expect(() => render(<SiteHeaderRow />)).toThrow("SiteHeaderRow must be used within SiteHeader");
  expect(() => render(<SiteHeaderNav />)).toThrow("SiteHeaderNav must be used within SiteHeader");
  expect(() =>
    render(
      <SiteHeader>
        <SiteHeaderMenuTrigger>Product</SiteHeaderMenuTrigger>
      </SiteHeader>,
    ),
  ).toThrow("SiteHeaderMenuTrigger must be used within SiteHeaderMenu");
});
