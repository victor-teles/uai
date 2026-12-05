import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import {
  CHECKOUT_BRASIL_VARIANTS,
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
  type CheckoutBrasilValues,
  type CheckoutBrasilVariant,
  getCheckoutBrasilTotals,
} from "@/registry/uai/blocks/checkout-brasil";
import { lintSource } from "../scripts/premium-lint";

const quotes: CheckoutBrasilShippingQuote[] = [
  { id: "economica", label: "Econômica", estimate: "4 a 6 dias úteis", price: 0, compareAt: 14.9 },
  { id: "padrao", label: "Padrão", estimate: "2 a 3 dias úteis", price: 18.9 },
];

const installments = (total: number): CheckoutBrasilInstallment[] => [
  { count: 1, amount: total, interestFree: true },
  { count: 3, amount: Math.round((total / 3) * 100) / 100, interestFree: true },
  { count: 12, amount: 23.04, interestFree: false, total: 276.48 },
];

const receipt: CheckoutBrasilOrderResult = {
  orderNumber: "4821",
  pix: { code: "00020126580014br.gov.bcb.pix0136-sample", expiresAt: Date.now() + 1_800_000 },
  boleto: {
    digitableLine: "99990.00095 01234.567897 01234.567814 3 16090000045990",
    dueDate: "2026-12-10",
  },
};

type Harness = {
  orders: CheckoutBrasilOrder[];
  lookups: string[];
  quotes: string[];
  decline: boolean;
  values?: CheckoutBrasilValues;
};

function Fixture({
  harness,
  variant = "stepped",
  defaultValues,
}: {
  harness: Harness;
  variant?: CheckoutBrasilVariant;
  defaultValues?: Partial<CheckoutBrasilValues>;
}) {
  return (
    <CheckoutBrasil
      variant={variant}
      subtotal={243.8}
      pixDiscount={0.05}
      defaultValues={defaultValues}
      onValuesChange={(values) => {
        harness.values = values;
      }}
      onAddressLookup={async (cep) => {
        harness.lookups.push(cep);
        return {
          street: "Avenida Afonso Pena",
          district: "Centro",
          city: "Belo Horizonte",
          state: "MG",
        };
      }}
      onShippingQuote={async (cep) => {
        harness.quotes.push(cep);
        return quotes;
      }}
      onApplyCoupon={async (code) =>
        code === "AROEIRA10" ? { code: "AROEIRA10", discount: 24.38 } : null
      }
      installments={installments}
      onPlaceOrder={async (order) => {
        harness.orders.push(order);
        if (harness.decline) throw new Error("O banco recusou o parcelamento em 12x.");
        return receipt;
      }}
    >
      <CheckoutBrasilHeader>
        <CheckoutBrasilTitle>Finalizar compra</CheckoutBrasilTitle>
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
              <CheckoutBrasilCardPanel />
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
        <CheckoutBrasilItems />
        <CheckoutBrasilCoupon />
        <CheckoutBrasilTotals />
      </CheckoutBrasilSummary>
    </CheckoutBrasil>
  );
}

function setup(variant?: CheckoutBrasilVariant, defaultValues?: Partial<CheckoutBrasilValues>) {
  const harness: Harness = { orders: [], lookups: [], quotes: [], decline: false };
  const user = userEvent.setup();
  const view = render(
    <Fixture harness={harness} variant={variant} defaultValues={defaultValues} />,
  );
  return { harness, user, view };
}

const textbox = (name: string | RegExp) =>
  screen.getByRole("textbox", { name }) as HTMLInputElement;
const heading = (name: string | RegExp) => screen.getByRole("heading", { level: 3, name });
const continueButton = () => screen.getByRole("button", { name: /^(Continuar|Finalizar pedido)/ });
const status = (container: HTMLElement) =>
  container.querySelector("[data-slot=checkout-brasil] > p[role=status]")?.textContent ?? "";

const identity = {
  email: "ana.souza@exemplo.com.br",
  document: "52998224725",
  phone: "31987654321",
};

async function fillIdentity(user: ReturnType<typeof userEvent.setup>) {
  await user.type(textbox("E-mail"), identity.email);
  await user.type(textbox(/CPF ou CNPJ/), identity.document);
  await user.type(textbox(/Celular/), identity.phone);
}

async function fillDelivery(user: ReturnType<typeof userEvent.setup>, harness: Harness) {
  await user.type(textbox(/^CEP/), "30130110");
  // Address Form fills the looked-up fields in a short stagger; UF lands last.
  await waitFor(() => expect(harness.values?.address.state).toBe("MG"));
  expect(textbox(/^Rua/).value).toBe("Avenida Afonso Pena");
  await user.type(textbox(/^Número/), "1212");
  await waitFor(() =>
    expect(screen.getByRole("radio", { name: /Econômica/ }).getAttribute("aria-checked")).toBe(
      "true",
    ),
  );
}

test("exports three structural variants and computes the totals the way the summary shows them", () => {
  expect(CHECKOUT_BRASIL_VARIANTS).toEqual(["stepped", "accordion", "split"]);
  // The coupon and the Pix discount apply to the products; shipping is added after.
  const pix = getCheckoutBrasilTotals({
    subtotal: 243.8,
    couponDiscount: 24.38,
    shipping: 18.9,
    payment: "pix",
    pixDiscount: 0.05,
  });
  expect(pix.pixDiscount).toBe(10.97);
  expect(pix.total).toBeCloseTo(243.8 - 24.38 - 10.97 + 18.9, 2);
  expect(pix.pixTotal).toBe(pix.total);
  const card = getCheckoutBrasilTotals({
    subtotal: 243.8,
    couponDiscount: 0,
    shipping: null,
    payment: "card",
    pixDiscount: 0.05,
  });
  expect(card.pixDiscount).toBe(0);
  expect(card.total).toBe(243.8);
  expect(card.fullTotal).toBe(243.8);
  expect(card.pixTotal).toBe(231.61);
});

test("validates a step inline, without the native bubble, and focuses the first invalid field", async () => {
  const { user, view } = setup();
  const form = view.container.querySelector("[data-slot=checkout-brasil-step-content]");
  expect(form?.hasAttribute("novalidate")).toBe(true);

  await user.click(continueButton());

  const email = textbox("E-mail");
  expect(email.getAttribute("aria-invalid")).toBe("true");
  const described = (email.getAttribute("aria-describedby") ?? "")
    .split(" ")
    .map((id) => document.getElementById(id)?.textContent ?? "")
    .join(" ");
  expect(described).toContain("Informe seu e-mail.");
  expect(textbox(/CPF ou CNPJ/).getAttribute("aria-invalid")).toBe("true");
  expect(document.activeElement).toBe(email);
  // Still on the first step.
  expect(heading(/Identificação/)).toBeTruthy();
  expect(screen.queryByRole("heading", { level: 3, name: /^Entrega/ })).toBeNull();
});

test("moves focus to each step heading, quotes shipping from the same CEP, and announces the step", async () => {
  const { harness, user, view } = setup();
  await fillIdentity(user);
  await user.click(continueButton());

  await waitFor(() => expect(document.activeElement).toBe(heading(/^Entrega/)));
  expect(status(view.container)).toContain("Etapa 2 de 3: Entrega.");

  await fillDelivery(user, harness);
  expect(harness.lookups).toEqual(["30130110"]);
  expect(harness.quotes).toEqual(["30130110"]);
  // The CEP is asked once: there is a single CEP field on the step.
  expect(screen.getAllByRole("textbox", { name: /^CEP/ })).toHaveLength(1);

  await user.click(continueButton());
  await waitFor(() => expect(document.activeElement).toBe(heading(/^Pagamento/)));
  expect(status(view.container)).toContain("Etapa 3 de 3: Pagamento.");
});

test("editing a finished step keeps its values and every complete mark", async () => {
  const { harness, user } = setup();
  await fillIdentity(user);
  await user.click(continueButton());
  await waitFor(() => expect(document.activeElement).toBe(heading(/^Entrega/)));
  await fillDelivery(user, harness);
  await user.click(continueButton());
  await waitFor(() => expect(document.activeElement).toBe(heading(/^Pagamento/)));

  // Reopen the first step from the progress row: its fields come back filled.
  const progress = screen.getByRole("list", { name: "Etapas da compra" });
  await user.click(within(progress).getByRole("button", { name: /Identificação/ }));
  await waitFor(() => expect(document.activeElement).toBe(heading(/^Identificação/)));
  expect(textbox("E-mail").value).toBe(identity.email);
  expect(textbox(/CPF ou CNPJ/).value).toBe("529.982.247-25");
  expect(heading(/^Identificação/).textContent).toContain("concluída");
  // The later step keeps its mark, so Continuar returns straight to Pagamento.
  expect(within(progress).getByRole("button", { name: /Entrega/ })).toBeTruthy();
  await user.click(continueButton());
  await waitFor(() => expect(document.activeElement).toBe(heading(/^Pagamento/)));
});

test("the accordion folds finished steps into a summary with Alterar", async () => {
  const { user } = setup("accordion");
  await fillIdentity(user);
  await user.click(continueButton());
  await waitFor(() => expect(document.activeElement).toBe(heading(/^Entrega/)));

  const edit = screen.getByRole("button", { name: "Alterar" });
  expect(screen.getByText(/ana\.souza@exemplo\.com\.br · 529\.982\.247-25/)).toBeTruthy();
  await user.click(edit);
  await waitFor(() => expect(document.activeElement).toBe(heading(/^Identificação/)));
  expect(textbox("E-mail").value).toBe(identity.email);
  expect(heading(/^Identificação/).textContent).toContain("concluída");
});

test("a declined payment shows the reason and returns focus to Finalizar pedido", async () => {
  const { harness, user } = setup();
  await fillIdentity(user);
  await user.click(continueButton());
  await waitFor(() => expect(document.activeElement).toBe(heading(/^Entrega/)));
  await fillDelivery(user, harness);
  await user.click(continueButton());
  await waitFor(() => expect(document.activeElement).toBe(heading(/^Pagamento/)));

  await user.click(screen.getByRole("radio", { name: /Cartão de crédito/ }));
  await user.click(screen.getByRole("radio", { name: /12x/ }));
  harness.decline = true;
  await user.click(continueButton());

  await waitFor(() =>
    expect(screen.getByRole("alert").textContent).toContain(
      "O banco recusou o parcelamento em 12x.",
    ),
  );
  await waitFor(() => expect(document.activeElement).toBe(continueButton()));
  expect(harness.orders.at(-1)?.payment).toBe("card");
  expect(harness.orders.at(-1)?.installments).toBe("12");
});

test("a Pix order lands on the confirmation with the code, the countdown, and the order number", async () => {
  const { harness, user, view } = setup();
  await fillIdentity(user);
  await user.click(continueButton());
  await waitFor(() => expect(document.activeElement).toBe(heading(/^Entrega/)));
  await fillDelivery(user, harness);
  await user.click(continueButton());
  await waitFor(() => expect(document.activeElement).toBe(heading(/^Pagamento/)));
  await user.click(continueButton());

  await waitFor(() => expect(document.activeElement).toBe(heading(/^Pedido recebido/)));
  expect(view.container.textContent).toContain("Pedido nº 4821");
  expect(view.container.textContent).toContain(receipt.pix?.code ?? "");
  expect(view.container.textContent).toMatch(/Expira em/);
  expect(status(view.container)).toContain("Pedido nº 4821 recebido.");
  const order = harness.orders[0];
  expect(order?.payment).toBe("pix");
  expect(order?.shippingQuote?.id).toBe("economica");
  expect(order?.address.cep.replace(/\D/g, "")).toBe("30130110");
  expect(order?.totals.total).toBe(231.61);
});

test("renders every variant and keeps the source inside the premium contract", () => {
  for (const variant of CHECKOUT_BRASIL_VARIANTS) {
    const { view } = setup(variant);
    expect(view.container.querySelector(`[data-variant="${variant}"]`)).not.toBeNull();
    view.unmount();
  }
  const file = "src/registry/uai/blocks/checkout-brasil.tsx";
  const source = readFileSync(file, "utf8");
  expect(lintSource(file, source)).toEqual([]);
  expect(source).not.toContain("reportValidity");
  expect(source).not.toMatch(/var\(--uai-/);
  expect(source).not.toMatch(/style=\{\{/);
});
