"use client";

import { Coffee, CupSoda } from "lucide-react";
import type { AddressLookupResult } from "@/components/uai/address-form";
import {
  CheckoutBrasil,
  CheckoutBrasilAddress,
  CheckoutBrasilBack,
  CheckoutBrasilBoletoPanel,
  CheckoutBrasilCardPanel,
  CheckoutBrasilConfirmation,
  CheckoutBrasilConfirmationDescription,
  CheckoutBrasilConfirmationTitle,
  CheckoutBrasilContinue,
  CheckoutBrasilCoupon,
  type CheckoutBrasilCouponResult,
  CheckoutBrasilDescription,
  CheckoutBrasilDocument,
  CheckoutBrasilEmail,
  CheckoutBrasilFieldRow,
  CheckoutBrasilHeader,
  type CheckoutBrasilInstallment,
  CheckoutBrasilItems,
  type CheckoutBrasilOrder,
  CheckoutBrasilOrderError,
  type CheckoutBrasilOrderResult,
  CheckoutBrasilPayment,
  CheckoutBrasilPaymentMethods,
  CheckoutBrasilPhone,
  CheckoutBrasilPixPanel,
  CheckoutBrasilProgress,
  CheckoutBrasilReceipt,
  CheckoutBrasilShipping,
  type CheckoutBrasilShippingQuote,
  CheckoutBrasilStep,
  CheckoutBrasilStepActions,
  CheckoutBrasilStepContent,
  CheckoutBrasilStepEdit,
  CheckoutBrasilStepHeader,
  CheckoutBrasilStepSummary,
  CheckoutBrasilSteps,
  CheckoutBrasilStepTitle,
  CheckoutBrasilSummary,
  CheckoutBrasilTitle,
  CheckoutBrasilTotals,
  type CheckoutBrasilVariant,
} from "@/components/uai/checkout-brasil";
import {
  CartItem,
  CartItemContent,
  CartItemDescription,
  CartItemHeader,
  CartItemMedia,
  CartItemPrice,
  CartItemTitle,
} from "@/components/ui/uai/cart-item";

const cart = [
  {
    id: "cafe",
    name: "Café especial Serra da Mantiqueira",
    detail: "Moído para coado · 500 g · 2 un.",
    price: 179.8,
    icon: Coffee,
  },
  {
    id: "caneca",
    name: "Caneca de cerâmica esmaltada",
    detail: "Verde-musgo · 300 ml · 1 un.",
    price: 64,
    icon: CupSoda,
  },
];
const subtotal = 243.8;

/*
 * Your APIs. These stand-ins resolve sample data after a short delay; swap each one for a call
 * to your backend (ViaCEP or your address service, your carriers, coupons, and payment provider).
 */
const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

const addresses: Record<string, AddressLookupResult> = {
  "30130110": {
    street: "Avenida Afonso Pena",
    district: "Centro",
    city: "Belo Horizonte",
    state: "MG",
  },
  "01310100": {
    street: "Avenida Paulista",
    district: "Bela Vista",
    city: "São Paulo",
    state: "SP",
  },
};

async function lookupAddress(cep: string) {
  await wait(700);
  if (cep === "00000000") throw new Error("offline");
  return addresses[cep] ?? null;
}

async function quoteShipping(cep: string): Promise<CheckoutBrasilShippingQuote[] | null> {
  await wait(900);
  if (cep === "00000000") throw new Error("carrier timeout");
  if (/^(69|76|77|78)/.test(cep)) return null;
  const local = cep.startsWith("3");
  return [
    {
      id: "economica",
      label: "Econômica",
      carrier: "Transportadora Serrana",
      estimate: local ? "4 a 6 dias úteis" : "6 a 9 dias úteis",
      price: local ? 0 : 21.9,
      compareAt: local ? 14.9 : undefined,
    },
    {
      id: "padrao",
      label: "Padrão",
      carrier: "Transportadora Serrana",
      estimate: local ? "2 a 3 dias úteis" : "3 a 5 dias úteis",
      price: local ? 18.9 : 34.9,
    },
    {
      id: "expressa",
      label: "Expressa",
      kind: "express",
      carrier: "Entrega própria",
      estimate: "Amanhã até 20h",
      price: 39.9,
      unavailableReason: local ? undefined : "Só para a Grande BH",
    },
  ];
}

async function applyCoupon(code: string): Promise<CheckoutBrasilCouponResult | null> {
  await wait(600);
  if (code.toUpperCase() !== "AROEIRA10") return null;
  return { code: "AROEIRA10", discount: Math.round(subtotal * 10) / 100 };
}

function installments(total: number): CheckoutBrasilInstallment[] {
  const plans: CheckoutBrasilInstallment[] = [1, 2, 3, 6].map((count) => ({
    count,
    amount: Math.round((total / count) * 100) / 100,
    interestFree: true,
  }));
  // 12x carries 1,99% a month (Price table), calculated by your payment provider.
  const rate = 0.0199;
  const amount = Math.round(((total * rate) / (1 - (1 + rate) ** -12)) * 100) / 100;
  return [...plans, { count: 12, amount, interestFree: false, total: amount * 12 }];
}

async function placeOrder(order: CheckoutBrasilOrder): Promise<CheckoutBrasilOrderResult> {
  await wait(1200);
  if (order.payment === "card" && order.installments === "12") {
    throw new Error("O banco recusou o parcelamento em 12x. Escolha até 6x ou pague com Pix.");
  }
  const expiresAt = Date.now() + 30 * 60 * 1000;
  const dueDate = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const value = order.totals.total.toFixed(2);
  return {
    orderNumber: "4821",
    pix: {
      // A sample BR Code for the total; your provider returns the real one and its QR image.
      code: `00020126580014br.gov.bcb.pix01367d9f0335-8dcc-4054-9bf9-0dbd61b2a4b9520400005303986540${value.length}${value}5802BR5912CASA AROEIRA6014BELO HORIZONTE62140510PEDIDO48216304A1B2`,
      qrCode: "/brazil/pix-qr.svg",
      expiresAt,
    },
    boleto: {
      digitableLine: "99990.00095 01234.567897 01234.567814 3 16090000045990",
      dueDate,
    },
  };
}

export function CheckoutBrasilPreview({
  variant = "stepped",
}: {
  variant?: CheckoutBrasilVariant;
}) {
  return (
    <CheckoutBrasil
      variant={variant}
      subtotal={subtotal}
      pixDiscount={0.05}
      onAddressLookup={lookupAddress}
      onShippingQuote={quoteShipping}
      onApplyCoupon={applyCoupon}
      installments={installments}
      onPlaceOrder={placeOrder}
    >
      <CheckoutBrasilHeader>
        <CheckoutBrasilTitle>Finalizar compra</CheckoutBrasilTitle>
        <CheckoutBrasilDescription>
          Casa Aroeira · A nota fiscal sai no CPF ou CNPJ que você informar.
        </CheckoutBrasilDescription>
      </CheckoutBrasilHeader>
      <CheckoutBrasilProgress />

      <CheckoutBrasilSteps>
        <CheckoutBrasilStep value="identificacao">
          <CheckoutBrasilStepHeader>
            <CheckoutBrasilStepTitle>Identificação</CheckoutBrasilStepTitle>
            <CheckoutBrasilStepSummary />
            <CheckoutBrasilStepEdit />
          </CheckoutBrasilStepHeader>
          <CheckoutBrasilStepContent>
            <CheckoutBrasilEmail />
            <CheckoutBrasilFieldRow>
              <CheckoutBrasilDocument />
              <CheckoutBrasilPhone />
            </CheckoutBrasilFieldRow>
            <CheckoutBrasilStepActions>
              <CheckoutBrasilContinue />
            </CheckoutBrasilStepActions>
          </CheckoutBrasilStepContent>
        </CheckoutBrasilStep>

        <CheckoutBrasilStep value="entrega">
          <CheckoutBrasilStepHeader>
            <CheckoutBrasilStepTitle>Entrega</CheckoutBrasilStepTitle>
            <CheckoutBrasilStepSummary />
            <CheckoutBrasilStepEdit />
          </CheckoutBrasilStepHeader>
          <CheckoutBrasilStepContent>
            <CheckoutBrasilAddress />
            <CheckoutBrasilShipping />
            <CheckoutBrasilStepActions>
              <CheckoutBrasilBack />
              <CheckoutBrasilContinue />
            </CheckoutBrasilStepActions>
          </CheckoutBrasilStepContent>
        </CheckoutBrasilStep>

        <CheckoutBrasilStep value="pagamento">
          <CheckoutBrasilStepHeader>
            <CheckoutBrasilStepTitle>Pagamento</CheckoutBrasilStepTitle>
          </CheckoutBrasilStepHeader>
          <CheckoutBrasilStepContent>
            <CheckoutBrasilPayment>
              <CheckoutBrasilPaymentMethods />
              <CheckoutBrasilPixPanel />
              <CheckoutBrasilCardPanel>
                {/* Mount your payment provider's hosted card fields here. */}
                <div className="rounded-[12px] border border-dashed border-border-strong px-3.5 py-3 text-[12.5px]/[18px] text-muted-foreground">
                  Número, validade e CVV entram nos campos seguros do seu provedor de pagamento.
                </div>
              </CheckoutBrasilCardPanel>
              <CheckoutBrasilBoletoPanel />
            </CheckoutBrasilPayment>
            <CheckoutBrasilOrderError />
            <CheckoutBrasilStepActions>
              <CheckoutBrasilBack />
              <CheckoutBrasilContinue />
            </CheckoutBrasilStepActions>
          </CheckoutBrasilStepContent>
        </CheckoutBrasilStep>
      </CheckoutBrasilSteps>

      <CheckoutBrasilConfirmation>
        <CheckoutBrasilConfirmationTitle />
        <CheckoutBrasilConfirmationDescription />
        <CheckoutBrasilReceipt />
      </CheckoutBrasilConfirmation>

      <CheckoutBrasilSummary>
        <CheckoutBrasilItems>
          {cart.map((item) => (
            <CartItem key={item.id} variant="plain">
              <CartItemMedia role="img" aria-label={item.name}>
                <div className="flex size-full items-center justify-center text-muted-foreground">
                  <item.icon className="size-6" strokeWidth={1.5} aria-hidden="true" />
                </div>
              </CartItemMedia>
              <CartItemContent>
                <CartItemHeader>
                  <div className="min-w-0">
                    <CartItemTitle>{item.name}</CartItemTitle>
                    <CartItemDescription>{item.detail}</CartItemDescription>
                  </div>
                  <CartItemPrice>
                    {item.price.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                  </CartItemPrice>
                </CartItemHeader>
              </CartItemContent>
            </CartItem>
          ))}
        </CheckoutBrasilItems>
        <CheckoutBrasilCoupon />
        <CheckoutBrasilTotals />
      </CheckoutBrasilSummary>
    </CheckoutBrasil>
  );
}
