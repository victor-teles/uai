import { BoletoPaymentPreview } from "@/components/registry/brazil/boleto-payment-preview";
import { CepFieldPreview } from "@/components/registry/brazil/cep-field-preview";
import { DocumentFieldPreview } from "@/components/registry/brazil/document-field-preview";
import { InstallmentPickerPreview } from "@/components/registry/brazil/installment-picker-preview";
import { PaymentMethodPickerPreview } from "@/components/registry/brazil/payment-method-picker-preview";
import { PhoneFieldBrPreview } from "@/components/registry/brazil/phone-field-br-preview";
import { PixAutomaticoPreview } from "@/components/registry/brazil/pix-automatico-preview";
import { PixPaymentPreview } from "@/components/registry/brazil/pix-payment-preview";

export function BrazilCompositionFixture() {
  return (
    <>
      <DocumentFieldPreview />
      <CepFieldPreview />
      <PhoneFieldBrPreview />
      <PixPaymentPreview />
      <BoletoPaymentPreview />
      <InstallmentPickerPreview />
      <PaymentMethodPickerPreview />
      <PixAutomaticoPreview />
    </>
  );
}
