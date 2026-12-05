import { expect, type Page, test } from "@playwright/test";
import { openComponent, PREVIEW } from "./helpers";

const VARIANTS = ".uai-registry-variants button";
const STATUS = '[data-slot="shipping-options"] > [role="status"]';

async function selectVariant(page: Page, label: string) {
  await page.locator(VARIANTS).filter({ hasText: label }).click();
}

async function typeCep(page: Page, cep: string) {
  const input = page.locator(PREVIEW).getByLabel("CEP de entrega");
  await input.fill("");
  await input.pressSequentially(cep);
}

/** Shipping Options in a real browser: the quote flow, roving focus, the states, and the fold. */
test.describe("shipping options", () => {
  test.skip(({ isMobile }) => isMobile, "Keyboard and focus checks run on desktop.");

  test("typing a CEP quotes with skeleton rows, then options with one unavailable", async ({
    page,
  }) => {
    await openComponent(page, "shipping-options");
    const preview = page.locator(PREVIEW);
    const group = preview.getByRole("radiogroup", { name: "Opções de entrega" });
    const expressa = group.getByRole("radio", { name: "Expressa" });
    await expect(expressa).toHaveAttribute("aria-disabled", "true");
    await expect(expressa).toHaveAccessibleDescription(/Só para a Grande BH/);

    await typeCep(page, "30130110");
    await expect(preview.locator('[data-slot="shipping-options-skeleton"]')).toBeVisible();
    await expect(
      preview
        .locator('[data-slot="shipping-options-skeleton"]')
        .locator("xpath=ancestor::*[@aria-busy='true'][1]"),
    ).toHaveCount(1);
    await expect(group.getByRole("radio", { name: "Retirar na loja" })).toBeVisible();
    await expect(expressa).not.toHaveAttribute("aria-disabled", "true");
    await expect(preview.locator(STATUS)).toHaveText("4 opções de entrega.");

    await typeCep(page, "01310100");
    await expect(expressa).toHaveAttribute("aria-disabled", "true");
    const padrao = group.getByRole("radio", { name: "Padrão" });
    await padrao.focus();
    await page.keyboard.press("ArrowDown");
    // Expressa is skipped.
    const parceiro = group.getByRole("radio", { name: "Retirar em ponto parceiro" });
    await expect(parceiro).toBeFocused();
    await expect(parceiro).toHaveAttribute("aria-checked", "true");
    await expect(preview.locator(STATUS)).toHaveText(
      "Entrega escolhida: Retirar em ponto parceiro, Grátis, 5 a 7 dias úteis.",
    );
  });

  test("outside coverage, then a failed quote that retries back to options", async ({ page }) => {
    await openComponent(page, "shipping-options");
    const preview = page.locator(PREVIEW);

    await typeCep(page, "69900000");
    await expect(
      preview.getByText("Ainda não entregamos nessa região", { exact: true }),
    ).toBeVisible();
    await expect(preview.getByRole("radiogroup")).toHaveCount(0);

    await typeCep(page, "00000000");
    const retry = preview.getByRole("button", { name: "Tentar de novo" });
    await expect(retry).toBeVisible();
    await expect(preview.locator(STATUS)).toHaveText(
      "Não conseguimos calcular o frete. A transportadora não respondeu. Seu CEP continua aqui.",
    );
    await retry.click();
    await expect(preview.getByLabel("CEP de entrega")).toBeFocused();
    await expect(preview.getByRole("radiogroup", { name: "Opções de entrega" })).toBeVisible();
  });

  test("compact shows the choice and unfolds the rest", async ({ page }) => {
    await openComponent(page, "shipping-options");
    await selectVariant(page, "Compact");
    const preview = page.locator(PREVIEW);
    const toggle = preview.locator('[data-slot="shipping-options-toggle"]');
    await expect(toggle).toHaveAccessibleName("Alterar entrega");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(preview.getByRole("radio")).toHaveCount(1);
    const box = await toggle.boundingBox();

    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(preview.getByRole("radio")).toHaveCount(4);
    // Both labels share one cell, so the pill keeps its width.
    expect((await toggle.boundingBox())?.width).toBe(box?.width);

    await preview.getByRole("radio", { name: "Padrão" }).click();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(preview.getByRole("radio")).toHaveCount(1);
    await expect(preview.getByRole("radio", { name: "Padrão" })).toBeFocused();
  });
});
