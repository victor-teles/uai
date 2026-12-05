import {
  CHECKOUT_BRASIL_VARIANTS,
  type CheckoutBrasilVariant,
} from "@/components/uai/checkout-brasil";
import { type PreviewEntry, SpecimenStage, variantControl } from "../preview-chrome";
import { CheckoutBrasilPreview } from "./checkout-brasil-preview";

const widths: Record<CheckoutBrasilVariant, number> = { stepped: 560, accordion: 600, split: 960 };

export const entry: PreviewEntry = {
  control: variantControl("checkout brasil variant", CHECKOUT_BRASIL_VARIANTS),
  render: (selection) => (
    <SpecimenStage label="Brazil" maxWidth={widths[selection as CheckoutBrasilVariant] ?? 960}>
      <CheckoutBrasilPreview key={selection} variant={selection as CheckoutBrasilVariant} />
      <p className="mt-4 text-center text-[12px] leading-4 text-muted-foreground">
        Experimente o CEP 30130-110, 01310-100, 69900-000 (fora da área) ou 00000-000 (sem conexão),
        o cupom AROEIRA10 e o cartão em 12x, que o banco recusa.
      </p>
    </SpecimenStage>
  ),
};
