import { expect, type Page, test } from "@playwright/test";

/**
 * Finding an item: the overview's catalog (search field, category filter, thumbnails)
 * and the ⌘K palette share one search that matches needs ("login", "otp") as well as
 * names. Blocks are one category, and the filters live in the URL.
 */
const CARD = ".uai-overview__card";
const SEARCH = "Search components and blocks";

const catalog = (page: Page) => page.getByRole("region", { name: "Catalog" });
const field = (page: Page) => catalog(page).getByRole("textbox", { name: SEARCH });
const chip = (page: Page, name: string) =>
  catalog(page).getByRole("group", { name: "Category" }).getByRole("button", { name });
const names = (page: Page) => catalog(page).locator(".uai-overview__name");

async function openHome(page: Page, search = "") {
  await page.goto(`/${search}`, { waitUntil: "networkidle" });
  await catalog(page).waitFor();
}

test("finds an item by the need it answers, not only by its name", async ({ page }) => {
  await openHome(page);
  await field(page).fill("login");
  await expect(names(page).first()).toContainText("Sign-in Card");
  await expect(catalog(page).getByRole("status")).toHaveText("1 result for “login”");
  await expect(page).toHaveURL(/\?q=login$/);

  // Accents and case are folded, and an id typed without its hyphens still matches.
  await field(page).fill("AUTOMATICO");
  await expect(names(page).first()).toContainText("Pix Automático");
  await field(page).fill("datatable");
  await expect(names(page).first()).toContainText("Data Table");

  // Escape clears the field and brings the grouped catalog back.
  await field(page).press("Escape");
  await expect(field(page)).toHaveValue("");
  await expect(catalog(page).getByRole("heading", { level: 2, name: "Forms" })).toBeVisible();
  await expect(page).toHaveURL(/\/$/);
});

test("filters by category, with Blocks as one category", async ({ page }) => {
  await openHome(page);
  const total = await page.locator(CARD).count();
  await expect(chip(page, "All")).toHaveAttribute("aria-pressed", "true");
  await expect(chip(page, "All").locator(".uai-catalog__chip-count")).toHaveText(String(total));

  const blocks = chip(page, "Blocks");
  const blockCount = Number(await blocks.locator(".uai-catalog__chip-count").textContent());
  await blocks.click();
  await expect(blocks).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(CARD)).toHaveCount(blockCount);
  await expect(catalog(page).getByRole("status")).toHaveText(`${blockCount} items in Blocks`);
  await expect(catalog(page).getByRole("heading", { level: 2 })).toHaveCount(0);
  await expect(page).toHaveURL(/\?category=blocks$/);

  // A search stays inside the chosen category.
  await field(page).fill("checkout");
  await expect(names(page).first()).toContainText("Checkout");
  await expect(catalog(page).getByRole("status")).toContainText("for “checkout” in Blocks");

  await chip(page, "All").click();
  await field(page).fill("");
  await expect(page.locator(CARD)).toHaveCount(total);
});

test("restores the filters a link carries", async ({ page }) => {
  await openHome(page, "?category=forms&q=upload");
  await expect(field(page)).toHaveValue("upload");
  await expect(chip(page, "Forms")).toHaveAttribute("aria-pressed", "true");
  await expect(names(page).first()).toContainText("File Upload");
  await expect(page).toHaveURL(/\?category=forms&q=upload$/);

  // An unknown category falls back to everything instead of an empty page.
  await openHome(page, "?category=nope");
  await expect(chip(page, "All")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(CARD).first()).toBeVisible();
});

test("an empty search offers a way out", async ({ page }) => {
  await openHome(page);
  await field(page).fill("zzzz");
  await expect(page.locator(CARD)).toHaveCount(0);
  await expect(catalog(page).getByRole("heading", { level: 2 })).toHaveText(
    "Nothing matches “zzzz”.",
  );

  await catalog(page).getByRole("button", { name: "table", exact: true }).click();
  await expect(field(page)).toHaveValue("table");
  await expect(names(page).first()).toContainText("Data Table");

  await field(page).fill("zzzz");
  await catalog(page).getByRole("button", { name: "Clear search" }).last().click();
  await expect(field(page)).toHaveValue("");
  await expect(page.locator(CARD).first()).toBeVisible();
});

test("every card shows a thumbnail in the current theme and links to its page", async ({
  page,
}) => {
  await openHome(page);
  const card = page.locator(CARD).first();
  const visible = card.locator(".uai-overview__thumb:visible");
  await expect(visible).toHaveCount(1);
  await card.scrollIntoViewIfNeeded();
  await expect
    .poll(() => visible.evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBeGreaterThan(0);

  const href = await card.getAttribute("href");
  expect(href).toMatch(/^\/components\/[a-z0-9-]+$/);
  await card.click();
  await expect(page).toHaveURL(new RegExp(`${href}$`));
});

test("the palette searches the same way and opens the result", async ({ page }) => {
  await openHome(page);
  await page.locator(".uai-site-topbar").getByRole("button", { name: "Search" }).click();
  const palette = page.getByRole("dialog", { name: SEARCH });
  const input = palette.getByRole("combobox");
  await expect(input).toBeFocused();

  await input.fill("zzzz");
  await expect(palette.getByRole("option")).toHaveCount(0);
  await expect(palette.getByText("Nothing matches “zzzz”.")).toBeVisible();
  await palette.getByRole("button", { name: "upload" }).click();
  await expect(palette.getByRole("option").first()).toContainText("File Upload");

  await input.fill("otp");
  await expect(palette.getByRole("option").first()).toContainText("Code Field");
  await expect(palette.getByRole("option").first()).toHaveAttribute("aria-selected", "true");
  await input.press("Enter");
  await expect(page).toHaveURL(/\/components\/code-field$/);
});

test("an item's breadcrumb leads back to its category in the catalog", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "The breadcrumb is hidden on phones.");
  await page.goto("/components/checkout", { waitUntil: "networkidle" });
  await page.locator(".uai-site-crumbs").getByRole("link", { name: "blocks" }).click();
  await expect(page).toHaveURL(/\/\?category=blocks$/);
  await expect(chip(page, "Blocks")).toHaveAttribute("aria-pressed", "true");
});

test("the catalog fits a 390px screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openHome(page);
  const overflow = () =>
    page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
  expect(await overflow()).toBeLessThanOrEqual(0);
  await field(page).fill("pagamento");
  await expect(page.locator(CARD).first()).toBeVisible();
  expect(await overflow()).toBeLessThanOrEqual(0);
});
