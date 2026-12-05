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
  render: (selection) => <ShippingOptionsPreview variant={selection as ShippingOptionsVariant} />,
});
