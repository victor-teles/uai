import { expect, mock, test } from "bun:test";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import {
  SHIPPING_OPTIONS_STATUSES,
  SHIPPING_OPTIONS_VARIANTS,
  ShippingOption,
  ShippingOptionDescription,
  ShippingOptionEstimate,
  ShippingOptionLabel,
  ShippingOptionPrice,
  ShippingOptionReason,
  ShippingOptions,
  ShippingOptionsCep,
  ShippingOptionsEmpty,
  ShippingOptionsError,
  ShippingOptionsHint,
  ShippingOptionsList,
  ShippingOptionsRetry,
  type ShippingOptionsStatus,
  ShippingOptionsToggle,
  type ShippingOptionsVariant,
} from "@/registry/uai/components/shipping-options";

function Fixture({
  variant = "list",
  status = "quoted",
  defaultValue = "economica",
  expressDisabled = true,
  onValueChange,
  onLookup,
  onRetry,
}: {
  variant?: ShippingOptionsVariant;
  status?: ShippingOptionsStatus;
  defaultValue?: string;
  expressDisabled?: boolean;
  onValueChange?: (value: string) => void;
  onLookup?: (cep: string) => void;
  onRetry?: () => void;
}) {
  return (
    <form aria-label="Entrega">
      <ShippingOptions
        variant={variant}
        status={status}
        name="frete"
        defaultValue={defaultValue}
        onValueChange={onValueChange}
      >
        <ShippingOptionsCep onLookup={onLookup} />
        <ShippingOptionsHint>Informe o CEP para ver prazo e valor.</ShippingOptionsHint>
        <ShippingOptionsList>
          <ShippingOption value="economica">
            <ShippingOptionLabel>Econômica</ShippingOptionLabel>
            <ShippingOptionEstimate>6 a 9 dias úteis</ShippingOptionEstimate>
            <ShippingOptionDescription>Transportadora Serrana</ShippingOptionDescription>
            <ShippingOptionPrice value={0} compareAt={21.9} />
          </ShippingOption>
          <ShippingOption value="padrao">
            <ShippingOptionLabel>Padrão</ShippingOptionLabel>
            <ShippingOptionEstimate>3 a 5 dias úteis</ShippingOptionEstimate>
            <ShippingOptionPrice value={34.9} />
          </ShippingOption>
          <ShippingOption value="expressa" disabled={expressDisabled}>
            <ShippingOptionLabel>Expressa</ShippingOptionLabel>
            <ShippingOptionEstimate>Amanhã até 20h</ShippingOptionEstimate>
            <ShippingOptionReason>Só para a Grande BH</ShippingOptionReason>
            <ShippingOptionPrice value={39.9} />
          </ShippingOption>
          <ShippingOption value="retirada">
            <ShippingOptionLabel>Retirar em ponto parceiro</ShippingOptionLabel>
            <ShippingOptionEstimate>5 a 7 dias úteis</ShippingOptionEstimate>
            <ShippingOptionPrice value={0} />
          </ShippingOption>
        </ShippingOptionsList>
        <ShippingOptionsToggle />
        <ShippingOptionsEmpty>
          <p>Ainda não entregamos nessa região</p>
          <p>Use outro CEP.</p>
        </ShippingOptionsEmpty>
        <ShippingOptionsError>
          <p>Não conseguimos calcular o frete</p>
          <p>A transportadora não respondeu.</p>
          <ShippingOptionsRetry onClick={onRetry} />
        </ShippingOptionsError>
      </ShippingOptions>
    </form>
  );
}

const nbsp = (text: string) => text.replace(/ /g, " ");

function description(element: HTMLElement) {
  return nbsp(
    (element.getAttribute("aria-describedby") ?? "")
      .split(" ")
      .map((id) => document.getElementById(id)?.textContent)
      .join(" "),
  );
}

function status() {
  const root = document.querySelector('[data-slot="shipping-options"]');
  return nbsp(root?.querySelector(':scope > [role="status"]')?.textContent ?? "");
}

test("ships three structural variants and the quote statuses", () => {
  expect(SHIPPING_OPTIONS_VARIANTS).toEqual(["list", "cards", "compact"]);
  expect(SHIPPING_OPTIONS_STATUSES).toEqual([
    "idle",
    "quoting",
    "quoted",
    "out-of-coverage",
    "error",
  ]);
});

test("is a named radio group whose options describe price, estimate, carrier, and reason", () => {
  render(<Fixture />);
  expect(screen.getByRole("radiogroup", { name: "Opções de entrega" })).toBeDefined();
  const economica = screen.getByRole("radio", { name: "Econômica" });
  expect(economica.getAttribute("aria-checked")).toBe("true");
  expect(description(economica)).toBe(
    "GrátisAntes R$ 21,90 6 a 9 dias úteis Transportadora Serrana",
  );
  const expressa = screen.getByRole("radio", { name: "Expressa" });
  expect(expressa.getAttribute("aria-disabled")).toBe("true");
  expect(description(expressa)).toContain("Só para a Grande BH");
  expect(description(screen.getByRole("radio", { name: "Padrão" }))).toContain("R$ 34,90");
});

test("keeps one tab stop and submits the choice with the form", () => {
  render(<Fixture />);
  const tabbable = screen.getAllByRole("radio").filter((radio) => radio.tabIndex === 0);
  expect(tabbable.map((radio) => radio.textContent)).toEqual([
    expect.stringContaining("Econômica"),
  ]);
  const form = screen.getByRole("form", { name: "Entrega" }) as HTMLFormElement;
  expect(new FormData(form).get("frete")).toBe("economica");
});

test("submits nothing while a new quote is pending, failed, or out of coverage", () => {
  const view = render(<Fixture />);
  const form = () => screen.getByRole("form", { name: "Entrega" }) as HTMLFormElement;
  expect(new FormData(form()).get("frete")).toBe("economica");
  for (const status of ["idle", "quoting", "out-of-coverage", "error"] as const) {
    view.rerender(<Fixture status={status} />);
    expect(new FormData(form()).get("frete")).toBe("");
  }
  view.rerender(<Fixture status="quoted" />);
  expect(new FormData(form()).get("frete")).toBe("economica");
});

test("arrows, Home, and End move focus and selection and skip unavailable options", async () => {
  const user = userEvent.setup();
  const onValueChange = mock((_value: string) => {});
  render(<Fixture onValueChange={onValueChange} />);
  await user.click(screen.getByRole("radio", { name: "Econômica" }));
  await user.keyboard("{ArrowDown}");
  expect(document.activeElement).toBe(screen.getByRole("radio", { name: "Padrão" }));
  await user.keyboard("{ArrowDown}");
  const retirada = screen.getByRole("radio", { name: "Retirar em ponto parceiro" });
  expect(document.activeElement).toBe(retirada);
  expect(retirada.getAttribute("aria-checked")).toBe("true");
  await user.keyboard("{Home}");
  expect(document.activeElement).toBe(screen.getByRole("radio", { name: "Econômica" }));
  await user.keyboard("{End}");
  expect(document.activeElement).toBe(retirada);
  expect(onValueChange.mock.calls.map(([value]) => value)).toEqual([
    "padrao",
    "retirada",
    "economica",
    "retirada",
  ]);
});

test("an unavailable option ignores clicks", async () => {
  const user = userEvent.setup();
  const onValueChange = mock((_value: string) => {});
  render(<Fixture onValueChange={onValueChange} />);
  await user.click(screen.getByRole("radio", { name: "Expressa" }));
  expect(onValueChange).not.toHaveBeenCalled();
});

test("free delivery reads Grátis in success ink", () => {
  render(<Fixture />);
  const price = document.querySelector('[data-slot="shipping-option-price"][data-free]');
  expect(price?.textContent).toContain("Grátis");
  expect(price?.firstElementChild?.className).toContain("text-success-ink");
});

test("quoting shows skeleton rows, marks the list region busy, and announces the result", async () => {
  const view = render(<Fixture status="idle" />);
  expect(screen.queryByRole("radiogroup")).toBeNull();
  expect(screen.getByText("Informe o CEP para ver prazo e valor.")).toBeDefined();

  view.rerender(<Fixture status="quoting" />);
  const root = document.querySelector('[data-slot="shipping-options"]');
  expect(root?.hasAttribute("aria-busy")).toBe(false);
  const skeleton = document.querySelector('[data-slot="shipping-options-skeleton"]');
  const region = skeleton?.closest('[aria-busy="true"]');
  expect(region?.getAttribute("aria-busy")).toBe("true");
  // The status region must not sit inside the busy subtree, or it is not announced.
  expect(
    document.querySelector('[data-slot="shipping-options-status"]')?.closest('[aria-busy="true"]'),
  ).toBeNull();
  expect(skeleton?.getAttribute("aria-hidden")).toBe("true");
  expect(skeleton?.children).toHaveLength(3);
  expect(screen.queryByRole("radiogroup")).toBeNull();
  expect(status()).toBe("Calculando frete…");
  expect(screen.getByRole("button", { name: "Calcular" }).hasAttribute("disabled")).toBe(true);

  view.rerender(<Fixture status="quoted" />);
  expect(document.querySelector('[aria-busy="true"]')).toBeNull();
  expect(screen.getByRole("radiogroup", { name: "Opções de entrega" })).toBeDefined();
  expect(status()).toBe("3 opções de entrega. 1 indisponível.");
  // The idle hint collapses, then leaves.
  await act(() => new Promise((resolve) => setTimeout(resolve, 320)));
  expect(screen.queryByText("Informe o CEP para ver prazo e valor.")).toBeNull();
});

test("announces a new choice with its price and estimate", async () => {
  const user = userEvent.setup();
  render(<Fixture />);
  expect(status()).toBe("");
  await user.click(screen.getByRole("radio", { name: "Padrão" }));
  expect(status()).toBe("Entrega escolhida: Padrão, R$ 34,90, 3 a 5 dias úteis.");
});

test("out of coverage shows the consumer's message and announces it", () => {
  const view = render(<Fixture status="quoting" />);
  view.rerender(<Fixture status="out-of-coverage" />);
  expect(screen.getByText("Ainda não entregamos nessa região")).toBeDefined();
  expect(status()).toBe("Ainda não entregamos nessa região. Use outro CEP.");
});

test("a failed quote announces itself, retries, and keeps focus on the CEP", async () => {
  const user = userEvent.setup();
  const onRetry = mock(() => {});
  const view = render(<Fixture status="quoting" onRetry={onRetry} />);
  view.rerender(<Fixture status="error" onRetry={onRetry} />);
  expect(status()).toBe("Não conseguimos calcular o frete. A transportadora não respondeu.");
  await user.click(screen.getByRole("button", { name: "Tentar de novo" }));
  expect(onRetry).toHaveBeenCalledTimes(1);
  expect(document.activeElement).toBe(screen.getByLabelText("CEP de entrega"));
});

test("the CEP region quotes once eight digits are typed", async () => {
  const user = userEvent.setup();
  const onLookup = mock((_cep: string) => {});
  render(<Fixture status="idle" onLookup={onLookup} />);
  const input = screen.getByLabelText("CEP de entrega") as HTMLInputElement;
  await user.type(input, "01310100");
  expect(input.value).toBe("01310-100");
  expect(onLookup.mock.calls).toEqual([["01310100"]]);
});

test("compact folds every option but the choice behind a toggle", async () => {
  const user = userEvent.setup();
  render(<Fixture variant="compact" />);
  const toggle = screen.getByRole("button", { name: "Alterar entrega" });
  expect(toggle.getAttribute("aria-expanded")).toBe("false");
  expect(toggle.getAttribute("aria-controls")).toBe(screen.getByRole("radiogroup").id);
  // Folded options are inert, so only the choice is reachable.
  expect(screen.getAllByRole("radio").map((radio) => radio.textContent)).toEqual([
    expect.stringContaining("Econômica"),
  ]);

  await user.click(toggle);
  expect(toggle.getAttribute("aria-expanded")).toBe("true");
  expect(screen.getAllByRole("radio")).toHaveLength(4);
  // Both labels share one cell; only the current one is visible.
  expect(toggle.textContent).toContain("Recolher");

  await user.click(screen.getByRole("radio", { name: "Padrão" }));
  expect(toggle.getAttribute("aria-expanded")).toBe("false");
  expect(screen.getAllByRole("radio").map((radio) => radio.textContent)).toEqual([
    expect.stringContaining("Padrão"),
  ]);
  expect(document.activeElement).toBe(screen.getByRole("radio", { name: "Padrão" }));
});

test("compact unfolds on arrow keys and folds back on Escape", async () => {
  const user = userEvent.setup();
  render(<Fixture variant="compact" />);
  const choice = screen.getByRole("radio", { name: "Econômica" });
  act(() => choice.focus());
  await user.keyboard("{ArrowDown}");
  const padrao = screen.getByRole("radio", { name: "Padrão" });
  expect(document.activeElement).toBe(padrao);
  expect(screen.getByRole("button", { name: /Recolher/ }).getAttribute("aria-expanded")).toBe(
    "true",
  );
  await user.keyboard("{Escape}");
  expect(screen.getAllByRole("radio")).toHaveLength(1);
  expect(document.activeElement).toBe(padrao);
});

test("each variant renders the same options", () => {
  for (const variant of SHIPPING_OPTIONS_VARIANTS) {
    const view = render(<Fixture variant={variant} />);
    const root = document.querySelector('[data-slot="shipping-options"]');
    expect(root?.getAttribute("data-variant")).toBe(variant);
    expect(document.querySelectorAll('[data-slot="shipping-option"]')).toHaveLength(4);
    view.unmount();
  }
});

test("parts throw outside their root", () => {
  const spy = mock(() => {});
  const original = console.error;
  console.error = spy;
  try {
    expect(() => render(<ShippingOptionsList />)).toThrow(
      "ShippingOptionsList must be used within ShippingOptions",
    );
    expect(() =>
      render(
        <ShippingOptions status="quoted">
          <ShippingOptionLabel>Padrão</ShippingOptionLabel>
        </ShippingOptions>,
      ),
    ).toThrow("ShippingOptionLabel must be used within ShippingOption");
  } finally {
    console.error = original;
  }
});
