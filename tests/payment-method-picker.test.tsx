import { expect, mock, test } from "bun:test";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import {
  formatBrl,
  PAYMENT_METHOD_PICKER_VARIANTS,
  PaymentMethodBadge,
  PaymentMethodDescription,
  PaymentMethodLabel,
  PaymentMethodList,
  PaymentMethodOption,
  PaymentMethodPanel,
  PaymentMethodPicker,
  type PaymentMethodPickerVariant,
  PaymentMethodReason,
  PaymentMethodTotal,
} from "@/registry/uai/components/payment-method-picker";

function Fixture({
  variant = "cards",
  defaultValue = "pix",
  boletoDisabled = false,
  onValueChange,
}: {
  variant?: PaymentMethodPickerVariant;
  defaultValue?: string;
  boletoDisabled?: boolean;
  onValueChange?: (value: string) => void;
}) {
  return (
    <form aria-label="Pagamento">
      <PaymentMethodPicker
        variant={variant}
        name="metodo"
        defaultValue={defaultValue}
        onValueChange={onValueChange}
      >
        <PaymentMethodList>
          <PaymentMethodOption value="pix">
            <PaymentMethodLabel>Pix</PaymentMethodLabel>
            <PaymentMethodDescription>Aprovação na hora</PaymentMethodDescription>
            <PaymentMethodBadge>5% de desconto</PaymentMethodBadge>
            <PaymentMethodTotal value={436.91} compareAt={459.9} />
          </PaymentMethodOption>
          <PaymentMethodOption value="card">
            <PaymentMethodLabel>Cartão de crédito</PaymentMethodLabel>
            <PaymentMethodTotal value={459.9} />
          </PaymentMethodOption>
          <PaymentMethodOption value="boleto" disabled={boletoDisabled}>
            <PaymentMethodLabel>Boleto</PaymentMethodLabel>
            <PaymentMethodReason>Indisponível acima de R$ 3.000,00</PaymentMethodReason>
            <PaymentMethodTotal value={459.9} />
          </PaymentMethodOption>
        </PaymentMethodList>
        <PaymentMethodPanel value="pix">
          <button type="button">Copiar código Pix</button>
        </PaymentMethodPanel>
        <PaymentMethodPanel value="card">
          <p>Escolha as parcelas</p>
        </PaymentMethodPanel>
        <PaymentMethodPanel value="boleto">
          <p>Linha digitável</p>
        </PaymentMethodPanel>
      </PaymentMethodPicker>
    </form>
  );
}

const nbsp = (text: string) => text.replace(/ /g, " ");

test("is a named radio group whose options describe their discount and total", () => {
  render(<Fixture />);
  expect(screen.getByRole("radiogroup", { name: "Forma de pagamento" })).toBeDefined();
  const pix = screen.getByRole("radio", { name: "Pix" });
  expect(pix.getAttribute("aria-checked")).toBe("true");
  const description = (pix.getAttribute("aria-describedby") ?? "")
    .split(" ")
    .map((id) => document.getElementById(id)?.textContent)
    .join(" ");
  expect(nbsp(description)).toBe("Aprovação na hora 5% de desconto R$ 436,91Antes R$ 459,90");
  expect(nbsp(formatBrl(1299))).toBe("R$ 1.299,00");
});

test("renders only the selected panel and links it to its option", async () => {
  const user = userEvent.setup();
  render(<Fixture />);
  const pix = screen.getByRole("radio", { name: "Pix" });
  const panel = document.getElementById(pix.getAttribute("aria-controls") ?? "");
  expect(panel?.getAttribute("role")).toBe("group");
  expect(panel?.getAttribute("data-state")).toBe("open");
  expect(panel?.getAttribute("aria-labelledby")).toBe(pix.getAttribute("aria-labelledby"));
  expect(screen.getByRole("button", { name: "Copiar código Pix" })).toBeDefined();
  expect(screen.queryByText("Escolha as parcelas")).toBeNull();

  await user.click(screen.getByRole("radio", { name: "Cartão de crédito" }));
  expect(screen.getByText("Escolha as parcelas")).toBeDefined();
  // The old panel keeps its content while it collapses, closed and inert, then lets it go.
  expect(panel?.getAttribute("data-state")).toBe("closed");
  expect(panel?.hasAttribute("inert")).toBe(true);
  await act(() => new Promise((resolve) => setTimeout(resolve, 320)));
  expect(screen.queryByRole("button", { name: "Copiar código Pix" })).toBeNull();
  expect(panel?.isConnected).toBe(true);
});

test("arrow keys, Home, and End move focus and selection, skipping unavailable methods", async () => {
  const user = userEvent.setup();
  const onValueChange = mock((_value: string) => {});
  render(<Fixture boletoDisabled onValueChange={onValueChange} />);
  const [pix, card, boleto] = screen.getAllByRole("radio") as [
    HTMLElement,
    HTMLElement,
    HTMLElement,
  ];
  expect(pix.tabIndex).toBe(0);
  expect(card.tabIndex).toBe(-1);
  expect(boleto.tabIndex).toBe(-1);

  await user.tab();
  expect(document.activeElement).toBe(pix);
  await user.keyboard("{ArrowRight}");
  expect(document.activeElement).toBe(card);
  expect(onValueChange).toHaveBeenLastCalledWith("card");
  expect(card.tabIndex).toBe(0);
  // Wraps past the disabled boleto back to Pix.
  await user.keyboard("{ArrowDown}");
  expect(document.activeElement).toBe(pix);
  await user.keyboard("{End}");
  expect(document.activeElement).toBe(card);
  await user.keyboard("{Home}");
  expect(document.activeElement).toBe(pix);
  await user.keyboard("{ArrowUp}");
  expect(document.activeElement).toBe(card);
  expect(onValueChange).not.toHaveBeenCalledWith("boleto");
});

test("an unavailable method stays visible, says why, and ignores clicks", async () => {
  const user = userEvent.setup();
  const { rerender } = render(<Fixture />);
  expect(screen.queryByText("Indisponível acima de R$ 3.000,00")).toBeNull();

  rerender(<Fixture boletoDisabled />);
  const boleto = screen.getByRole("radio", { name: "Boleto" });
  expect(boleto.getAttribute("aria-disabled")).toBe("true");
  const reasonId = (boleto.getAttribute("aria-describedby") ?? "")
    .split(" ")
    .find((id) => id.endsWith("-reason"));
  expect(document.getElementById(reasonId ?? "")?.textContent).toBe(
    "Indisponível acima de R$ 3.000,00",
  );
  await user.click(boleto);
  expect(boleto.getAttribute("aria-checked")).toBe("false");
  expect(screen.getByRole("radio", { name: "Pix" }).getAttribute("aria-checked")).toBe("true");
});

test("announces the chosen method and its total politely, and submits it", async () => {
  const user = userEvent.setup();
  render(<Fixture />);
  const status = screen.getByRole("status");
  expect(status.getAttribute("aria-live")).toBe("polite");
  expect(status.textContent).toBe("");

  await user.click(screen.getByRole("radio", { name: "Cartão de crédito" }));
  expect(nbsp(status.textContent ?? "")).toBe("Cartão de crédito selecionado. Total R$ 459,90.");
  // Focus stays on the option while the panel swaps.
  expect(document.activeElement).toBe(screen.getByRole("radio", { name: "Cartão de crédito" }));
  const form = screen.getByRole("form", { name: "Pagamento" }) as HTMLFormElement;
  expect(new FormData(form).get("metodo")).toBe("card");
});

test("with no selection, the first available method is the tab stop", () => {
  render(<Fixture defaultValue="" />);
  const radios = screen.getAllByRole("radio");
  expect(radios.map((radio) => radio.tabIndex)).toEqual([0, -1, -1]);
  expect(radios.every((radio) => radio.getAttribute("aria-checked") === "false")).toBe(true);
});

test("the list variant opens the panel under its own row", () => {
  render(<Fixture variant="list" />);
  const pix = screen.getByRole("radio", { name: "Pix" });
  const panel = document.getElementById(pix.getAttribute("aria-controls") ?? "");
  expect(panel?.parentElement?.previousElementSibling).toBe(pix);
  expect(screen.getByRole("radiogroup").contains(panel)).toBe(true);
});

test("throws outside its parents and ships every variant", () => {
  expect(() => render(<PaymentMethodOption value="pix" />)).toThrow(
    "PaymentMethodOption must be used within PaymentMethodPicker",
  );
  expect(() =>
    render(
      <PaymentMethodPicker>
        <PaymentMethodLabel>Pix</PaymentMethodLabel>
      </PaymentMethodPicker>,
    ),
  ).toThrow("PaymentMethodLabel must be used within PaymentMethodOption");
  expect(PAYMENT_METHOD_PICKER_VARIANTS).toEqual(["cards", "list", "tabs"]);
  for (const variant of PAYMENT_METHOD_PICKER_VARIANTS) {
    const view = render(<Fixture variant={variant} />);
    const root = view.container.querySelector("[data-slot=payment-method-picker]");
    expect(root?.getAttribute("data-variant")).toBe(variant);
    expect(view.container.querySelectorAll("[data-slot=payment-method-panel]")).toHaveLength(3);
    view.unmount();
  }
});
