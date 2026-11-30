import {
  PAYMENT_METHOD_PICKER_VARIANTS,
  type PaymentMethodPickerVariant,
} from "@/components/ui/uai/payment-method-picker";
import { type PreviewEntry, SpecimenStage, variantControl } from "../preview-chrome";
import { PaymentMethodPickerPreview } from "./payment-method-picker-preview";

export const entry: PreviewEntry = {
  control: variantControl("payment method picker variant", PAYMENT_METHOD_PICKER_VARIANTS),
  render: (selection) => (
    <SpecimenStage label="Brazil" maxWidth={520}>
      <PaymentMethodPickerPreview variant={selection as PaymentMethodPickerVariant} />
    </SpecimenStage>
  ),
};
