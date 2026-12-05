import { expect, test } from "@playwright/test";
import { openComponent, PREVIEW } from "./helpers";

/** Code Block's copy, wrap, tab, and scroll contracts in a real browser. */
test.describe("code block", () => {
  test.skip(({ isMobile }) => isMobile, "Keyboard and clipboard checks run on desktop.");

  test("copies the selected tab with a width-stable confirmation", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await openComponent(page, "code-block");
    const preview = page.locator(PREVIEW);
    const python = preview.getByRole("radio", { name: "Python" });
    await preview.getByRole("radio", { name: "TypeScript" }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(python).toBeFocused();
    await expect(python).toHaveAttribute("aria-checked", "true");
    await expect(preview.getByRole("region", { name: "publish.py" })).toBeVisible();

    const copy = preview.getByRole("button", { name: "Copy code" });
    const before = await copy.boundingBox();
    await copy.click();
    await expect(preview.getByRole("status")).toHaveText("Code copied to clipboard");
    const copied = preview.getByRole("button", { name: "Copied" });
    await expect(copied).toHaveAttribute("data-state", "copied");
    expect((await copied.boundingBox())?.width).toBe(before?.width);
    const text = await page.evaluate(() => navigator.clipboard.readText());
    expect(text.startsWith("import os\nfrom kiln import Kiln")).toBe(true);
    expect(text).not.toMatch(/^\s*1\s/m);
    await expect(preview.getByRole("button", { name: "Copy code" })).toBeVisible({
      timeout: 4_000,
    });
  });

  test("wraps long lines and keeps the scroll region reachable", async ({ page }) => {
    await page.setViewportSize({ width: 1180, height: 900 });
    await openComponent(page, "code-block");
    const preview = page.locator(PREVIEW);
    const region = preview.getByRole("region", { name: "publish.ts" });
    await expect(region).toHaveAttribute("tabindex", "0");
    await expect(region).toHaveAccessibleDescription("Highlighted lines 6–7");
    const overflow = () => region.evaluate((element) => element.scrollWidth - element.clientWidth);
    expect(await overflow()).toBeGreaterThan(0);
    await expect(region).toHaveAttribute("data-overflow-end", "");
    await region.focus();
    await page.keyboard.press("ArrowRight");
    await expect.poll(() => region.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);

    const wrap = preview.getByRole("button", { name: "Wrap lines" });
    await expect(wrap).toHaveAttribute("aria-pressed", "false");
    await wrap.click();
    await expect(wrap).toHaveAttribute("aria-pressed", "true");
    await expect.poll(overflow).toBeLessThanOrEqual(0);
  });

  test("terminal copies commands without prompts or output", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await openComponent(page, "code-block");
    await page.locator(".uai-registry-variants button", { hasText: "Terminal" }).click();
    const preview = page.locator(PREVIEW);
    await preview.getByRole("radio", { name: "npm", exact: true }).click();
    await preview.getByRole("button", { name: "Copy code" }).click();
    await expect(preview.getByRole("status")).toHaveText("Code copied to clipboard");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      "npm install @kiln/sdk\nnpx kiln deploy --prod",
    );
  });
});
