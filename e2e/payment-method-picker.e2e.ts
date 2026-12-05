import { expect, test } from "@playwright/test";
import { openComponent, PREVIEW } from "./helpers";

/** Payment Method Picker in a real browser: roving focus, the panel swap, and availability. */
test.describe("payment method picker", () => {
  test.skip(({ isMobile }) => isMobile, "Keyboard and focus checks run on desktop.");

  test("arrows move focus and selection, and the panel follows", async ({ page }) => {
    await openComponent(page, "payment-method-picker");
    const preview = page.locator(PREVIEW);
    const group = preview.getByRole("radiogroup", { name: "Forma de pagamento" });
    const pix = group.getByRole("radio", { name: "Pix", exact: true });
    const card = group.getByRole("radio", { name: "Cartão de crédito" });
    await expect(pix).toHaveAttribute("aria-checked", "true");
    await expect(preview.getByRole("button", { name: /Copiar/ })).toBeVisible();

    await pix.focus();
    await page.keyboard.press("ArrowRight");
    await expect(card).toBeFocused();
    await expect(card).toHaveAttribute("aria-checked", "true");
    await expect(preview.getByRole("group", { name: "Cartão de crédito" })).toBeVisible();
    await expect(preview.getByRole("status").last()).toHaveText(
      /Cartão de crédito selecionado\. Total R\$\s459,90\./,
    );
    // The Pix panel collapses, then lets its content go.
    await expect(preview.getByRole("button", { name: /Copiar/ })).toHaveCount(0);
    await page.keyboard.press("End");
    await expect(group.getByRole("radio", { name: "Boleto" })).toBeFocused();
    await page.keyboard.press("Home");
    await expect(pix).toBeFocused();
  });

  test("an unavailable method is skipped and says why", async ({ page }) => {
    await openComponent(page, "payment-method-picker");
    const preview = page.locator(PREVIEW);
    const group = preview.getByRole("radiogroup", { name: "Forma de pagamento" });
    await expect(group.getByRole("radio", { name: "Pix", exact: true })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    await preview.getByRole("radio", { name: "Pedido de R$ 3.890,00" }).click();
    const boleto = group.getByRole("radio", { name: "Boleto" });
    await expect(boleto).toHaveAttribute("aria-disabled", "true");
    await expect(boleto).toHaveAccessibleDescription(/Indisponível acima de R\$\s3\.000,00/);
    await group.getByRole("radio", { name: "Cartão de crédito" }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(group.getByRole("radio", { name: "Pix", exact: true })).toBeFocused();
  });
});
