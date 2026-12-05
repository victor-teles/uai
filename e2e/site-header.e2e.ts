import { expect, type Page, test } from "@playwright/test";
import { openComponent, PREVIEW, settle } from "./helpers";

/**
 * Site Header specimen: the grouped menu's keyboard contract and floating-menu shape, the
 * header condensing while it stays pinned in a scrolling page, and the mobile sheet.
 */

const desktop = (page: Page) => page.locator(`${PREVIEW} section[aria-label="Desktop page"]`);

async function pick(page: Page, variant: string) {
  await page
    .locator(PREVIEW)
    .getByRole("button", { name: new RegExp(`^${variant}$`, "i") })
    .click();
  await settle(page);
}

test.describe("desktop", () => {
  test.skip(({ isMobile }) => isMobile, "The row navigation shows from a 768px header.");

  test("menus open from the keyboard and Escape returns focus to the trigger", async ({ page }) => {
    await openComponent(page, "site-header");
    for (const variant of ["Bar", "Floating", "Centered"]) {
      await pick(page, variant);
      const frame = desktop(page);
      const trigger = frame.getByRole("button", { name: "Solutions" });
      await trigger.focus();
      await page.keyboard.press("ArrowDown");
      await expect(trigger).toHaveAttribute("aria-expanded", "true");
      const panel = frame.locator(`#${await trigger.getAttribute("aria-controls")}`);
      await expect(panel).toBeVisible();
      await expect(panel.getByRole("link").first()).toBeFocused();
      await page.keyboard.press("ArrowDown");
      await expect(panel.getByRole("link").nth(1)).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(trigger).toHaveAttribute("aria-expanded", "false");
      await expect(trigger).toBeFocused();
      await expect(panel).toHaveCount(0);
    }
  });

  test("the open panel follows the floating-menu contract and clears the row", async ({ page }) => {
    await openComponent(page, "site-header");
    await settle(page);
    const frame = desktop(page);
    const panel = frame.locator('[data-slot="site-header-menu-content"][data-state="open"]');
    await expect(panel).toBeVisible();
    const style = await panel.evaluate((element) => {
      const computed = getComputedStyle(element);
      return {
        radius: computed.borderTopLeftRadius,
        padding: computed.paddingTop,
        origin: computed.transformOrigin,
        shadow: computed.boxShadow,
      };
    });
    expect(style.radius).toBe("14px");
    expect(style.padding).toBe("4px");
    expect(style.origin.startsWith("0px 0px")).toBe(true);
    expect(style.shadow).not.toBe("none");
    const row = await frame.locator('[data-slot="site-header-row"]').boundingBox();
    const box = await panel.boundingBox();
    expect(Math.round((box?.y ?? 0) - ((row?.y ?? 0) + (row?.height ?? 0)))).toBe(8);
  });

  test("Centered keeps the brand clear of both navs", async ({ page }) => {
    await openComponent(page, "site-header");
    await pick(page, "Centered");
    const frame = desktop(page);
    const brand = await frame.locator('[data-slot="site-header-brand"]').boundingBox();
    const items = frame.locator(
      '[data-slot="site-header-menu-trigger"], [data-slot="site-header-link"], [data-slot="site-header-action"]',
    );
    for (const box of await items.evaluateAll((nodes) =>
      nodes.map((node) => node.getBoundingClientRect().toJSON() as DOMRect),
    )) {
      const overlaps =
        brand &&
        box.width > 0 &&
        box.x < brand.x + brand.width &&
        box.x + box.width > brand.x &&
        box.y < brand.y + brand.height &&
        box.y + box.height > brand.y;
      expect(overlaps).toBeFalsy();
    }
  });

  test("scrolling the page pins and condenses the header", async ({ page }) => {
    await openComponent(page, "site-header");
    for (const variant of ["Bar", "Floating", "Centered"]) {
      await pick(page, variant);
      const frame = desktop(page);
      const header = frame.locator('[data-slot="site-header"]');
      await frame.evaluate((element) => element.scrollTo({ top: 0 }));
      await expect(header).not.toHaveAttribute("data-condensed", /.*/);
      await frame.evaluate((element) => element.scrollTo({ top: 240 }));
      await expect(header).toHaveAttribute("data-condensed", "true");
      const row = await frame.locator('[data-slot="site-header-row"]').boundingBox();
      const frameBox = await frame.boundingBox();
      expect((row?.y ?? 0) - (frameBox?.y ?? 0), variant).toBeLessThanOrEqual(12);
      expect((row?.y ?? 0) - (frameBox?.y ?? 0), variant).toBeGreaterThanOrEqual(0);
    }
  });
});

test.describe("mobile", () => {
  test.skip(({ isMobile }) => !isMobile, "The sheet replaces the row navigation on small screens.");

  test("the sheet lists menus as disclosures and closes on navigation", async ({ page }) => {
    await openComponent(page, "site-header");
    const frame = desktop(page);
    await expect(frame.getByRole("navigation", { name: "Main" })).toBeHidden();
    const open = frame.getByRole("button", { name: "Open menu" });
    await open.click();
    const sheet = page.getByRole("dialog", { name: "Menu" });
    await expect(sheet).toBeVisible();
    const disclosure = sheet.getByRole("button", { name: "Product" });
    await disclosure.click();
    await expect(disclosure).toHaveAttribute("aria-expanded", "true");
    await sheet.getByRole("link", { name: /Routing/ }).click();
    await expect(sheet).toBeHidden();
    await expect(open).toBeFocused();
  });

  test("Escape closes the sheet", async ({ page }) => {
    await openComponent(page, "site-header");
    await desktop(page).getByRole("button", { name: "Open menu" }).click();
    const sheet = page.getByRole("dialog", { name: "Menu" });
    await expect(sheet).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();
  });
});
