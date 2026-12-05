import { expect, type Page, test } from "@playwright/test";
import { openComponent, PREVIEW, settle } from "./helpers";

/**
 * Site Footer in a real browser: columns that collapse when narrow, and the preference controls.
 * Inside the preview section a footer is not a contentinfo landmark, so it is found by slot.
 */

async function pick(page: Page, label: string) {
  await page
    .locator(PREVIEW)
    .getByRole("button", { name: new RegExp(`^${label}$`, "i") })
    .click();
  await settle(page);
}

/** On a narrow container each column heading is a disclosure button; links stay out of reach until opened. */
async function expectCollapsibleColumns(page: Page) {
  const footer = page.locator(`${PREVIEW} [data-slot="site-footer"]`);
  const product = footer.getByRole("button", { name: "Product", exact: true });
  await expect(product).toHaveAttribute("aria-expanded", "false");
  await expect(footer.getByRole("link", { name: "Dispatch board" })).toBeHidden();
  const box = await product.boundingBox();
  expect(box?.height ?? 0).toBeGreaterThanOrEqual(24);

  await product.click();
  await expect(product).toHaveAttribute("aria-expanded", "true");
  const link = footer.getByRole("link", { name: "Dispatch board" });
  await expect(link).toBeVisible();
  expect((await link.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(24);
  await expect(footer.getByRole("navigation", { name: "Product", exact: true })).toBeVisible();
}

test.describe("site footer on desktop", () => {
  test.skip(({ isMobile }) => isMobile, "The wide layout and keyboard checks run on desktop.");

  test("wide columns are plain headings over always-open links", async ({ page }) => {
    await openComponent(page, "site-footer");
    const footer = page.locator(`${PREVIEW} [data-slot="site-footer"]`);
    for (const name of ["Product", "Resources", "Company", "Legal"]) {
      await expect(footer.getByRole("navigation", { name, exact: true })).toBeVisible();
    }
    await expect(footer.getByRole("button", { name: "Product", exact: true })).toHaveCount(0);
    await expect(footer.getByRole("link", { name: "Dispatch board" })).toBeVisible();
  });

  test("the Mobile state collapses the columns into disclosures", async ({ page }) => {
    await openComponent(page, "site-footer");
    await pick(page, "Mobile");
    await expectCollapsibleColumns(page);
  });

  test("the theme switch moves with arrow keys and the language select keeps its label", async ({
    page,
  }) => {
    await openComponent(page, "site-footer");
    const footer = page.locator(`${PREVIEW} [data-slot="site-footer"]`);
    const group = footer.getByRole("radiogroup", { name: "Theme" });
    const system = group.getByRole("radio", { name: "System" });
    await expect(system).toHaveAttribute("aria-checked", "true");
    await system.focus();
    await page.keyboard.press("ArrowLeft");
    const dark = group.getByRole("radio", { name: "Dark" });
    await expect(dark).toBeFocused();
    await expect(dark).toHaveAttribute("aria-checked", "true");

    const language = footer.getByRole("combobox", { name: "Language" });
    await expect(language).toHaveText("English");
    await language.click();
    await page.getByRole("option", { name: "Español" }).click();
    await expect(language).toHaveText("Español");
  });

  test("every variant keeps one footer and named link groups", async ({ page }) => {
    await openComponent(page, "site-footer");
    for (const variant of ["Centered", "Minimal"]) {
      await pick(page, variant);
      const footer = page.locator(`${PREVIEW} [data-slot="site-footer"]`);
      await expect(footer).toHaveAttribute("data-variant", variant.toLowerCase());
      await expect(footer.getByRole("navigation", { name: "Footer" })).toBeVisible();
      await expect(footer.getByRole("radiogroup", { name: "Theme" })).toBeVisible();
    }
  });
});

test.describe("site footer on mobile", () => {
  test.skip(({ isMobile }) => !isMobile, "The phone layout runs on mobile.");

  test("columns collapse into disclosures", async ({ page }) => {
    await openComponent(page, "site-footer");
    await expectCollapsibleColumns(page);
  });
});
