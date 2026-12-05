import { expect, test } from "@playwright/test";
import { openComponent, PREVIEW } from "./helpers";

/** Brazilian Phone Field in a real browser: the mask and caret, paste, and the split cells. */
test.describe("brazilian phone field", () => {
  test.skip(({ isMobile }) => isMobile, "Keyboard and caret checks run on desktop.");

  test("masks a mobile, keeps the caret, and reports E.164", async ({ page }) => {
    await openComponent(page, "phone-field-br");
    const preview = page.locator(PREVIEW);
    const input = preview.getByRole("textbox", { name: "Telefone para contato" });
    await expect(input).toHaveValue("(11) 98765-4321");
    await expect(preview.getByText("Enviado como +5511987654321.")).toBeVisible();
    await expect(preview.locator("[data-slot=phone-field-br-prefix]")).toHaveText("+55");

    await input.fill("");
    await input.pressSequentially("3134567890");
    await expect(input).toHaveValue("(31) 3456-7890");
    await expect(preview.locator("[data-slot=phone-field-br-kind]")).toHaveText(/Fixo.*MG/);
    await expect(preview.getByText("Enviado como +553134567890.")).toBeVisible();

    // Typing inside the number keeps the caret after the inserted digit.
    await input.evaluate((node: HTMLInputElement) => node.setSelectionRange(6, 6));
    await page.keyboard.type("9");
    await expect(input).toHaveValue("(31) 39456-7890");
    expect(await input.evaluate((node: HTMLInputElement) => node.selectionStart)).toBe(7);
    await expect(preview.getByRole("alert")).toHaveText(
      "Telefone fixo tem 8 dígitos depois do DDD.",
    );
    await expect(input).toHaveAttribute("aria-invalid", "true");
  });

  test("a pasted number in another format replaces the value", async ({ page }) => {
    await openComponent(page, "phone-field-br");
    const preview = page.locator(PREVIEW);
    const input = preview.getByRole("textbox", { name: "Telefone para contato" });
    await input.focus();
    await input.evaluate((node) => {
      const data = new DataTransfer();
      data.setData("text/plain", "0 15 21 3456.7890");
      node.dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true }));
    });
    await expect(input).toHaveValue("(21) 3456-7890");
    await expect(preview.getByText("Enviado como +552134567890.")).toBeVisible();
  });

  test("the invalid DDD scenario shows the alert", async ({ page }) => {
    await openComponent(page, "phone-field-br");
    await page
      .locator(".uai-registry-variants")
      .getByRole("button", { name: "Invalid DDD" })
      .click();
    const preview = page.locator(PREVIEW);
    await expect(preview.getByRole("alert")).toHaveText(
      "O DDD 23 não existe. Confira o código de área.",
    );
  });

  test("split moves focus from the DDD to the number and back", async ({ page }) => {
    await openComponent(page, "phone-field-br");
    await page.locator(".uai-registry-variants").getByRole("button", { name: "Split" }).click();
    const preview = page.locator(PREVIEW);
    const ddd = preview.getByRole("textbox", { name: "Telefone para contato DDD" });
    const number = preview.getByRole("textbox", { name: "Telefone para contato número" });
    await expect(ddd).toHaveValue("11");
    await expect(number).toHaveValue("98765-4321");

    await ddd.fill("");
    await ddd.pressSequentially("21");
    await expect(number).toBeFocused();
    await page.keyboard.press("Home");
    await page.keyboard.press("Backspace");
    await expect(ddd).toBeFocused();
    await expect(ddd).toHaveValue("2");
    await page.keyboard.type("4");
    await expect(number).toBeFocused();
    await expect(preview.getByText("Enviado como +5524987654321.")).toBeVisible();
  });
});
