import { expect, test } from "@playwright/test";
import { openComponent, PREVIEW } from "./helpers";

/** Password Field in a real browser: reveal keeps the caret, Caps Lock, and requirements. */
test.describe("password field", () => {
  test.skip(({ isMobile }) => isMobile, "Keyboard and focus checks run on desktop.");

  test("reveal keeps focus and the caret in the input", async ({ page }) => {
    await openComponent(page, "password-field");
    const preview = page.locator(PREVIEW);
    const input = preview.getByLabel("New password (required)");
    const reveal = preview.getByRole("button", { name: "Show password" });
    await expect(input).toHaveAttribute("type", "password");

    await input.click();
    await input.evaluate((node: HTMLInputElement) => node.setSelectionRange(4, 4));
    await reveal.click();
    await expect(reveal).toHaveAttribute("aria-pressed", "true");
    await expect(input).toHaveAttribute("type", "text");
    await expect(input).toBeFocused();
    expect(await input.evaluate((node: HTMLInputElement) => node.selectionStart)).toBe(4);

    await page.keyboard.type("X");
    await expect(input).toHaveValue("harbXor-lights7");
  });

  test("checks requirements as the person types and warns about Caps Lock", async ({ page }) => {
    await openComponent(page, "password-field");
    const preview = page.locator(PREVIEW);
    const input = preview.getByLabel("New password (required)");
    const meter = preview.getByRole("meter", { name: "Strength" });
    await expect(meter).toHaveAttribute("aria-valuetext", "Good");

    await input.fill("");
    await expect(meter).toHaveAttribute("aria-valuetext", "No password yet");
    await input.pressSequentially("Harbor-lights7");
    await expect(meter).toHaveAttribute("aria-valuetext", "Strong");
    await expect(preview.getByRole("listitem").filter({ hasText: "Not met:" })).toHaveCount(0);
    await expect(preview.getByRole("status")).toHaveText("All requirements met");

    // Playwright doesn't emulate the Caps Lock modifier, so send a native key event with it.
    const key = (capsLock: boolean) =>
      input.evaluate((node, modifierCapsLock) => {
        const init = { key: "A", bubbles: true, modifierCapsLock } as KeyboardEventInit;
        node.dispatchEvent(new KeyboardEvent("keyup", init));
      }, capsLock);
    await key(true);
    await expect(preview.locator("[data-slot=password-field-caps-lock]")).toHaveText(
      "Caps Lock is on",
    );
    await expect(input).toHaveAttribute("aria-describedby", /caps-lock/);
    await key(false);
    await expect(preview.locator("[data-slot=password-field-caps-lock]")).toHaveCount(0);
  });

  test("shows an inline error on blur without a native bubble", async ({ page }) => {
    await openComponent(page, "password-field");
    const preview = page.locator(PREVIEW);
    const input = preview.getByLabel("New password (required)");
    await input.fill("short");
    await input.blur();
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(preview.getByRole("alert")).toHaveText(
      "Meet every requirement to save the new password.",
    );
    expect(await input.evaluate((node: HTMLInputElement) => node.validationMessage)).toBe("");
  });
});
