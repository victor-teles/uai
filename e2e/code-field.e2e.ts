import { expect, test } from "@playwright/test";
import { openComponent, PREVIEW } from "./helpers";

/** Code Field's single-input model in a real browser: caret placement, paste, and states. */
test.describe("code field", () => {
  test.skip(({ isMobile }) => isMobile, "Keyboard and pointer checks run on desktop.");

  test("types across cells, moves with the keyboard, and places the caret by click", async ({
    page,
  }) => {
    await openComponent(page, "code-field");
    const preview = page.locator(PREVIEW);
    const input = preview.getByRole("textbox", { name: "Verification code" });
    const cells = preview.locator("[data-slot=code-field-cell]");
    const active = preview.locator("[data-slot=code-field-cell][data-active]");

    await input.focus();
    await expect(active).toHaveAttribute("data-index", "0");
    await page.keyboard.type("48a2");
    await expect(input).toHaveValue("482");
    await expect(cells.nth(2)).toHaveText("2");
    await expect(active).toHaveAttribute("data-index", "3");

    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("ArrowLeft");
    await expect(active).toHaveAttribute("data-index", "1");
    await page.keyboard.press("Backspace");
    await expect(input).toHaveValue("42");

    // The input covers the cells, so the pointer lands on it above the cell it points at.
    const clickCell = async (index: number) => {
      const box = await cells.nth(index).boundingBox();
      if (!box) throw new Error(`cell ${index} has no box`);
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    };
    // Clicking a filled cell selects it; clicking past the code lands on the next empty cell.
    await clickCell(0);
    await expect(active).toHaveAttribute("data-index", "0");
    await clickCell(5);
    await expect(active).toHaveAttribute("data-index", "2");
  });

  test("tabbing in starts at the first empty cell and outlines the field", async ({ page }) => {
    await openComponent(page, "code-field");
    const preview = page.locator(PREVIEW);
    const input = preview.getByRole("textbox", { name: "Verification code" });
    await input.focus();
    await page.keyboard.type("48");
    await input.blur();
    await page.getByRole("button", { name: "Fill from text message" }).focus();
    await page.keyboard.press("Shift+Tab");
    await expect(input).toBeFocused();
    await expect(preview.locator("[data-slot=code-field-control]")).toHaveAttribute(
      "data-focus-visible",
      "",
    );
    await expect(preview.locator("[data-slot=code-field-cell][data-active]")).toHaveAttribute(
      "data-index",
      "2",
    );
  });

  test("paste fills every cell, a wrong code shakes and clears, and the sent code verifies", async ({
    page,
  }) => {
    await openComponent(page, "code-field");
    const preview = page.locator(PREVIEW);
    const input = preview.getByRole("textbox", { name: "Verification code" });
    await input.focus();
    await input.evaluate((node) => {
      const data = new DataTransfer();
      data.setData("text/plain", "111 - 222");
      node.dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true }));
    });
    await expect(input).toHaveAttribute("aria-busy", "true");
    await expect(input).toBeFocused();
    await expect(preview.getByRole("alert")).toHaveText(
      "That code doesn’t match. Check the latest text and try again.",
    );
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(input).toHaveValue("");

    await page.getByRole("button", { name: "Fill from text message" }).click();
    await expect(preview.getByRole("status")).toHaveText("Phone verified");
    await expect(preview.locator("[data-slot=code-field]")).toHaveAttribute(
      "data-state",
      "success",
    );
  });
});
