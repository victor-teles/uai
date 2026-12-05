import {
  SHIPPING_OPTIONS_VARIANTS,
  type ShippingOptionsVariant,
} from "@/components/ui/uai/shipping-options";
import type { PreviewEntry } from "../preview-chrome";
import { ShippingOptionsPreview } from "./shipping-options-preview";
import { coreEntry, options } from "./stage";

export const entry: PreviewEntry = coreEntry({
  ariaLabel: "Shipping options variant",
  defaultValue: "list",
  options: options(SHIPPING_OPTIONS_VARIANTS, {
    list: { label: "List", scene: "Checkout delivery step" },
    cards: { label: "Cards", scene: "Product page" },
    compact: { label: "Compact", scene: "Cart drawer" },
  }),
  contentClassName: "uai-preview-narrow",
  render: (selection) => (
    <>
      <ShippingOptionsPreview variant={selection as ShippingOptionsVariant} />
      {/* Preview-only: the sample carrier's test CEPs, kept out of the usage code. */}
      <p className="mt-4 text-[12px] leading-4 text-muted-foreground">
        Teste com 30130-110 (mais opções), 69900-000 (fora da área) ou 00000-000 (falha uma vez).
      </p>
    </>
  ),
});
