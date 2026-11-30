import { expect, test } from "@playwright/test";
import { openComponent, PREVIEW, settle } from "./helpers";

/** Data Table's live contract: sticky header, steady rows, and loading at the loaded geometry. */
test.describe("data table", () => {
  test.skip(({ isMobile }) => isMobile, "Pointer and layout checks run on desktop.");

  test("keeps the header in view while rows scroll", async ({ page }) => {
    await openComponent(page, "data-table");
    const preview = page.locator(PREVIEW);
    const region = preview.getByRole("region", { name: "Invoices" });
    const header = preview.getByRole("columnheader", { name: /Customer/ });
    const top = (await header.boundingBox())?.y ?? 0;
    await region.evaluate((element) => element.scrollTo({ top: 120 }));
    await expect.poll(() => region.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
    expect((await header.boundingBox())?.y).toBeCloseTo(top, 0);
  });

  test("expanded details stay in view while a narrow table scrolls sideways", async ({ page }) => {
    await page.setViewportSize({ width: 412, height: 915 });
    await openComponent(page, "data-table");
    const region = page.locator(PREVIEW).getByRole("region", { name: "Invoices" });
    const details = region.locator("[data-slot=data-table-expanded] [data-state=open] .sticky");
    const before = (await details.boundingBox())?.x ?? 0;
    await region.evaluate((element) => element.scrollTo({ left: 200 }));
    await expect.poll(() => region.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
    expect((await details.boundingBox())?.x).toBeCloseTo(before, 0);
  });

  test("selecting a row moves nothing and sorting replays no animation", async ({ page }) => {
    await openComponent(page, "data-table");
    await settle(page);
    const preview = page.locator(PREVIEW);
    const box = preview.getByRole("checkbox", { name: "Select INV-2041, Northwind Logistics" });
    const rows = preview.locator("[data-slot=data-table-row]");
    const measure = () =>
      rows.evaluateAll((elements) =>
        elements.map((element) => {
          const rect = element.getBoundingClientRect();
          return [rect.x, rect.y, rect.width, rect.height].map(Math.round);
        }),
      );
    const before = await measure();
    await box.click();
    await expect(box).toHaveAttribute("aria-checked", "true");
    // The toolbar's bulk bar covers its filter row; the table below stays put.
    await expect(preview.getByRole("group", { name: "Bulk actions" })).toBeVisible();
    expect(await measure()).toEqual(before);

    await preview.evaluate((element) => {
      const started: string[] = [];
      (window as unknown as { __started: string[] }).__started = started;
      element.addEventListener("animationstart", (event) => {
        if (!(event.target as Element).closest("[data-slot=data-table]")) return;
        if (getComputedStyle(event.target as Element).animationIterationCount === "infinite")
          return;
        started.push((event as AnimationEvent).animationName);
      });
    });
    const amount = preview.getByRole("columnheader", { name: /Amount/ });
    await amount.getByRole("button").click();
    await expect(amount).toHaveAttribute("aria-sort", "ascending");
    await page.waitForTimeout(300);
    expect(
      await page.evaluate(() => (window as unknown as { __started: string[] }).__started),
    ).toEqual([]);
    await expect(preview.getByRole("status").filter({ hasText: "Sorted by Amount" })).toHaveCount(
      1,
    );
  });

  test("loading rows match the loaded table's height", async ({ page }) => {
    await openComponent(page, "data-table");
    const preview = page.locator(PREVIEW);
    const table = preview.locator("[data-slot=data-table]");
    await settle(page);
    const loaded = (await table.boundingBox())?.height ?? 0;
    await page.locator(".uai-registry-variants button", { hasText: "Loading" }).click();
    await expect(preview.getByRole("table", { name: "Invoices" })).toHaveAttribute(
      "aria-busy",
      "true",
    );
    const loading = (await table.boundingBox())?.height ?? 0;
    expect(Math.abs(loading - loaded)).toBeLessThanOrEqual(1);
  });
});
