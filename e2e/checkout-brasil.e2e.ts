import { expect, type Page, test } from "@playwright/test";
import { openComponent, PREVIEW } from "./helpers";

async function openCheckout(page: Page) {
  await openComponent(page, "checkout-brasil");
  // Every step is a noValidate form: wait for React before submitting one.
  await page.waitForFunction(() => {
    const root = document.querySelector("[data-slot=checkout-brasil]");
    return root ? Object.keys(root).some((key) => key.startsWith("__react")) : false;
  });
  return page.locator(PREVIEW);
}

/** Checkout Brasil in a real browser: inline validation, heading focus, decline, and Pix. */
test.describe("checkout brasil", () => {
  test.skip(({ isMobile }) => isMobile, "Keyboard and focus checks run on desktop.");

  test("validates inline and moves focus to the next step heading", async ({ page }) => {
    const preview = await openCheckout(page);
    const email = preview.getByRole("textbox", { name: "E-mail" });
    await preview.getByRole("button", { name: "Continuar" }).click();
    await expect(email).toBeFocused();
    await expect(email).toHaveAttribute("aria-invalid", "true");
    await expect(preview.getByText("Informe seu e-mail.")).toBeVisible();
    await expect(preview.getByRole("textbox", { name: "CPF ou CNPJ" })).toHaveAttribute(
      "aria-invalid",
      "true",
    );

    await email.fill("ana.souza@exemplo.com.br");
    await preview.getByRole("textbox", { name: "CPF ou CNPJ" }).pressSequentially("52998224725");
    await preview.getByRole("textbox", { name: /Celular/ }).pressSequentially("31987654321");
    await preview.getByRole("button", { name: "Continuar" }).click();
    await expect(preview.getByRole("heading", { level: 3, name: "Entrega" })).toBeFocused();
    await expect(preview.locator("[data-slot=checkout-brasil] > p[role=status]")).toHaveText(
      "Etapa 2 de 3: Entrega.",
    );
  });

  test("recovers from a declined card and completes with Pix", async ({ page }) => {
    const preview = await openCheckout(page);
    await preview.getByRole("textbox", { name: "E-mail" }).fill("ana.souza@exemplo.com.br");
    await preview.getByRole("textbox", { name: "CPF ou CNPJ" }).pressSequentially("52998224725");
    await preview.getByRole("textbox", { name: /Celular/ }).pressSequentially("31987654321");
    await preview.getByRole("button", { name: "Continuar" }).click();

    await preview.getByRole("textbox", { name: "CEP" }).pressSequentially("30130110");
    await expect(preview.getByRole("textbox", { name: "Rua" })).toHaveValue("Avenida Afonso Pena");
    await expect(preview.getByRole("textbox", { name: "Número" })).toBeFocused();
    await page.keyboard.type("1212");
    // The same CEP quotes shipping: the cheapest option arrives selected.
    await expect(preview.getByRole("radio", { name: /Econômica/ })).toBeChecked();
    await preview.getByRole("button", { name: "Continuar" }).click();
    await expect(preview.getByRole("heading", { level: 3, name: "Pagamento" })).toBeFocused();

    // The payment step sits below the canvas fold, so it is driven from the keyboard.
    await page.keyboard.press("Tab");
    await expect(preview.getByRole("radio", { name: /^Pix/ })).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(preview.getByRole("radio", { name: /^Cartão de crédito/ })).toBeChecked();
    await preview.getByRole("radio", { name: /^1x/ }).focus();
    // Radix moves roving focus after the keydown, so hold each arrow until focus lands, as a
    // person's key press does.
    for (const label of [/^2x/, /^3x/, /^6x/, /^12x/]) {
      await page.keyboard.down("ArrowDown");
      await expect(preview.getByRole("radio", { name: label })).toBeFocused();
      await page.keyboard.up("ArrowDown");
    }
    await expect(preview.getByRole("radio", { name: /^12x/ })).toBeChecked();
    const place = preview.getByRole("button", { name: "Finalizar pedido" });
    await place.focus();
    await page.keyboard.press("Enter");
    await expect(preview.getByRole("alert")).toContainText("O banco recusou o parcelamento");
    await expect(place).toBeFocused();

    await preview.getByRole("radio", { name: /^Cartão de crédito/ }).focus();
    await page.keyboard.press("ArrowUp");
    await expect(preview.getByRole("radio", { name: /^Pix/ })).toBeChecked();
    await place.focus();
    await page.keyboard.press("Enter");
    await expect(preview.getByRole("heading", { level: 3, name: "Pedido recebido" })).toBeFocused();
    await expect(
      preview.locator("[data-slot=checkout-brasil-confirmation-description]"),
    ).toContainText("Pedido nº 4821.");
    await expect(preview.getByText(/Expira em/)).toBeVisible();
    await expect(preview.getByRole("button", { name: /Copiar código/ })).toBeVisible();
  });
});
