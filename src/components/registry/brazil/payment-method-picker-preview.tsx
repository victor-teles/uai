"use client";

import { Barcode, CreditCard, QrCode } from "lucide-react";
import { useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  BoletoPayment,
  BoletoPaymentAmount,
  BoletoPaymentBarcode,
  BoletoPaymentDigitableLine,
  BoletoPaymentHeader,
  BoletoPaymentStatusBadge,
  BoletoPaymentTitle,
} from "@/components/ui/uai/boleto-payment";
import {
  InstallmentPicker,
  InstallmentPickerAmount,
  InstallmentPickerCount,
  InstallmentPickerLegend,
  InstallmentPickerOption,
  InstallmentPickerOptions,
  InstallmentPickerTerms,
} from "@/components/ui/uai/installment-picker";
import {
  formatBrl,
  PaymentMethodBadge,
  PaymentMethodDescription,
  PaymentMethodIcon,
  PaymentMethodLabel,
  PaymentMethodList,
  PaymentMethodOption,
  PaymentMethodPanel,
  PaymentMethodPicker,
  type PaymentMethodPickerVariant,
  PaymentMethodReason,
  PaymentMethodTotal,
} from "@/components/ui/uai/payment-method-picker";
import {
  PixPayment,
  PixPaymentAmount,
  PixPaymentBody,
  PixPaymentCode,
  PixPaymentCountdown,
  PixPaymentDetails,
  PixPaymentHeader,
  PixPaymentQrCode,
  PixPaymentStatusBadge,
  PixPaymentTitle,
} from "@/components/ui/uai/pix-payment";

type Order = "459.90" | "3890.00";

const BOLETO_LIMIT = 3000;
const line = "99990.00095 01234.567897 01234.567814 3 16090000045990";

/** A sample BR Code for the Pix total (the CRC is not real). */
function pixCode(amount: number) {
  const value = amount.toFixed(2);
  return `00020126580014br.gov.bcb.pix01367d9f0335-8dcc-4054-9bf9-0dbd61b2a4b9520400005303986540${value.length}${value}5802BR5912CASA AROEIRA6014BELO HORIZONTE62140510PEDIDO48216304A1B2`;
}

export function PaymentMethodPickerPreview({
  variant = "cards",
}: {
  variant?: PaymentMethodPickerVariant;
}) {
  const [order, setOrder] = useState<Order>("459.90");
  const [method, setMethod] = useState("pix");
  const total = Number(order);
  const pixTotal = Math.round(total * 95) / 100;
  const boletoAvailable = total <= BOLETO_LIMIT;
  // Panels sit inside the list and tabs chrome, so their content drops its own card there.
  const nested = variant !== "cards";

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <ToggleGroup
        type="single"
        aria-label="Simular pedido"
        value={order}
        onValueChange={(next) => {
          if (!next) return;
          setOrder(next as Order);
          if (Number(next) > BOLETO_LIMIT && method === "boleto") setMethod("pix");
        }}
        className="justify-self-center"
      >
        <ToggleGroupItem value="459.90">Pedido de R$ 459,90</ToggleGroupItem>
        <ToggleGroupItem value="3890.00">Pedido de R$ 3.890,00</ToggleGroupItem>
      </ToggleGroup>
      <PaymentMethodPicker
        variant={variant}
        name="forma-de-pagamento"
        value={method}
        onValueChange={setMethod}
      >
        <PaymentMethodList>
          <PaymentMethodOption value="pix">
            <PaymentMethodIcon>
              <QrCode strokeWidth={1.75} />
            </PaymentMethodIcon>
            <PaymentMethodLabel>Pix</PaymentMethodLabel>
            <PaymentMethodDescription>Aprovação na hora</PaymentMethodDescription>
            <PaymentMethodBadge>5% de desconto</PaymentMethodBadge>
            <PaymentMethodTotal value={pixTotal} compareAt={total} />
          </PaymentMethodOption>
          <PaymentMethodOption value="card">
            <PaymentMethodIcon>
              <CreditCard strokeWidth={1.75} />
            </PaymentMethodIcon>
            <PaymentMethodLabel>Cartão de crédito</PaymentMethodLabel>
            <PaymentMethodDescription>Em até 10x sem juros</PaymentMethodDescription>
            <PaymentMethodTotal value={total} />
          </PaymentMethodOption>
          <PaymentMethodOption value="boleto" disabled={!boletoAvailable}>
            <PaymentMethodIcon>
              <Barcode strokeWidth={1.75} />
            </PaymentMethodIcon>
            <PaymentMethodLabel>Boleto</PaymentMethodLabel>
            <PaymentMethodDescription>Compensa em até 2 dias úteis</PaymentMethodDescription>
            <PaymentMethodReason>
              Indisponível acima de {formatBrl(BOLETO_LIMIT)}
            </PaymentMethodReason>
            <PaymentMethodTotal value={total} />
          </PaymentMethodOption>
        </PaymentMethodList>

        <PaymentMethodPanel value="pix">
          <PixPayment
            variant={nested ? "plain" : "card"}
            code={pixCode(pixTotal)}
            now="2026-10-03T14:00:00-03:00"
            expiresAt="2026-10-03T14:15:00-03:00"
          >
            <PixPaymentHeader>
              <div>
                <PixPaymentTitle>Pedido #4821 · Casa Aroeira</PixPaymentTitle>
                <PixPaymentAmount value={pixTotal} />
              </div>
              <PixPaymentStatusBadge />
            </PixPaymentHeader>
            <PixPaymentBody>
              <PixPaymentQrCode>
                {/* biome-ignore lint/performance/noImgElement: the QR comes from the payment provider */}
                <img src="/brazil/pix-qr.svg" alt="QR Code Pix do pedido #4821" />
              </PixPaymentQrCode>
              <PixPaymentDetails>
                <PixPaymentCode />
                <PixPaymentCountdown />
              </PixPaymentDetails>
            </PixPaymentBody>
          </PixPayment>
        </PaymentMethodPanel>

        <PaymentMethodPanel value="card">
          <InstallmentPicker variant={nested ? "compact" : "list"} name="parcelas" defaultValue="1">
            <InstallmentPickerLegend>Parcelamento no cartão</InstallmentPickerLegend>
            <InstallmentPickerOptions>
              {[1, 3, 6, 10].map((count) => (
                <InstallmentPickerOption key={count} value={String(count)}>
                  <InstallmentPickerCount>{count}x</InstallmentPickerCount>
                  <InstallmentPickerAmount>{formatBrl(total / count)}</InstallmentPickerAmount>
                  <InstallmentPickerTerms interestFree>sem juros</InstallmentPickerTerms>
                </InstallmentPickerOption>
              ))}
            </InstallmentPickerOptions>
          </InstallmentPicker>
        </PaymentMethodPanel>

        <PaymentMethodPanel value="boleto">
          <BoletoPayment
            variant={nested ? "plain" : "card"}
            digitableLine={line}
            dueDate="2026-10-24"
            now="2026-10-18T10:00:00-03:00"
          >
            <BoletoPaymentHeader>
              <div>
                <BoletoPaymentTitle>Pedido #4821 · Casa Aroeira</BoletoPaymentTitle>
                <BoletoPaymentAmount value={total} />
              </div>
              <BoletoPaymentStatusBadge />
            </BoletoPaymentHeader>
            <BoletoPaymentBarcode />
            <BoletoPaymentDigitableLine />
          </BoletoPayment>
        </PaymentMethodPanel>
      </PaymentMethodPicker>
    </div>
  );
}
