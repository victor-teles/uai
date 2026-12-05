import { expect, mock, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import {
  dddState,
  formatPhoneBr,
  isValidDdd,
  normalizePhoneBr,
  PHONE_BR_DDDS_BY_STATE,
  PHONE_FIELD_BR_VARIANTS,
  PhoneFieldBr,
  PhoneFieldBrControl,
  PhoneFieldBrDescription,
  type PhoneFieldBrDetails,
  PhoneFieldBrError,
  PhoneFieldBrInput,
  PhoneFieldBrKind,
  PhoneFieldBrLabel,
  PhoneFieldBrPrefix,
  type PhoneFieldBrVariant,
  parsePhoneBr,
  phoneBrToE164,
  validatePhoneBr,
} from "@/registry/uai/components/phone-field-br";

function Fixture({
  variant = "plain",
  value,
  defaultValue,
  onValueChange,
  invalid,
  required,
}: {
  variant?: PhoneFieldBrVariant;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string, details: PhoneFieldBrDetails) => void;
  invalid?: boolean;
  required?: boolean;
}) {
  return (
    <form aria-label="Contato">
      <PhoneFieldBr
        variant={variant}
        name="telefone"
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
        invalid={invalid}
        required={required}
      >
        <PhoneFieldBrLabel>Celular</PhoneFieldBrLabel>
        <PhoneFieldBrControl>
          <PhoneFieldBrPrefix />
          <PhoneFieldBrInput />
          <PhoneFieldBrKind />
        </PhoneFieldBrControl>
        <PhoneFieldBrDescription>Com DDD.</PhoneFieldBrDescription>
        <PhoneFieldBrError />
      </PhoneFieldBr>
      <button type="button">Depois</button>
    </form>
  );
}

const hidden = (container: HTMLElement) =>
  container.querySelector<HTMLInputElement>("input[name=telefone]");

function paste(input: HTMLElement, text: string) {
  fireEvent.paste(input, { clipboardData: { getData: () => text } });
}

test("ships every DDD in service, mapped to its state", () => {
  const ddds = Object.values(PHONE_BR_DDDS_BY_STATE).flat();
  expect(ddds).toHaveLength(67);
  expect(new Set(ddds).size).toBe(67);
  expect(Object.keys(PHONE_BR_DDDS_BY_STATE)).toHaveLength(27);
  expect(dddState("11")).toBe("SP");
  expect(dddState("61")).toBe("DF");
  expect(dddState("55")).toBe("RS");
  expect(dddState("99")).toBe("MA");
  for (const missing of ["10", "20", "23", "25", "26", "29", "30", "36", "39", "40", "50", "52"]) {
    expect(isValidDdd(missing)).toBe(false);
  }
  for (const missing of ["56", "57", "58", "59", "60", "70", "72", "76", "78", "80", "90"]) {
    expect(isValidDdd(missing)).toBe(false);
  }
});

test("normalizes every common way of writing a number to national digits", () => {
  const cases: [string, string][] = [
    ["(11) 91234-5678", "11912345678"],
    ["11 91234 5678", "11912345678"],
    ["11.91234.5678", "11912345678"],
    ["+55 11 91234-5678", "11912345678"],
    ["+5511912345678", "11912345678"],
    ["5511912345678", "11912345678"],
    ["551134567890", "1134567890"],
    ["0055 11 91234-5678", "11912345678"],
    ["011 91234-5678", "11912345678"],
    ["(011) 3456-7890", "1134567890"],
    ["0xx11 91234-5678", "11912345678"],
    ["(0xx21) 3456-7890", "2134567890"],
    ["0 21 11 91234-5678", "11912345678"],
    ["015 11 3456-7890", "1134567890"],
    ["+55 (0xx11) 91234-5678", "11912345678"],
    // DDD 55 (Rio Grande do Sul) is not mistaken for the country code.
    ["(55) 99123-4567", "55991234567"],
    ["+55 55 99123-4567", "55991234567"],
    ["1191234567890", "11912345678"],
    ["", ""],
  ];
  for (const [input, national] of cases)
    expect([input, normalizePhoneBr(input)]).toEqual([input, national]);
});

test("formats mobiles and landlines, partial input, and the international style", () => {
  expect(formatPhoneBr("11912345678")).toBe("(11) 91234-5678");
  expect(formatPhoneBr("1134567890")).toBe("(11) 3456-7890");
  expect(formatPhoneBr("+5511912345678", "international")).toBe("+55 11 91234-5678");
  expect(formatPhoneBr("1134567890", "international")).toBe("+55 11 3456-7890");
  expect(formatPhoneBr("1")).toBe("(1");
  expect(formatPhoneBr("11")).toBe("(11");
  expect(formatPhoneBr("119")).toBe("(11) 9");
  expect(formatPhoneBr("1191234")).toBe("(11) 91234");
  expect(formatPhoneBr("11912345")).toBe("(11) 91234-5");
  expect(formatPhoneBr("1134567")).toBe("(11) 3456-7");
  expect(formatPhoneBr("")).toBe("");
});

test("parses the parts, kind, and state", () => {
  expect(parsePhoneBr("+55 (31) 3456-7890")).toEqual({
    national: "3134567890",
    ddd: "31",
    subscriber: "34567890",
    kind: "landline",
    state: "MG",
  });
  expect(parsePhoneBr("21 98765-4321").kind).toBe("mobile");
  expect(parsePhoneBr("21 1876-4321").kind).toBeNull();
  expect(parsePhoneBr("2").state).toBeNull();
});

test("validates length, first digit, and DDD, and converts to E.164", () => {
  expect(validatePhoneBr("(11) 91234-5678")).toEqual({
    valid: true,
    error: null,
    kind: "mobile",
    state: "SP",
  });
  expect(validatePhoneBr("(11) 3456-7890").valid).toBe(true);
  expect(validatePhoneBr("").error).toBe("empty");
  expect(validatePhoneBr("(11) 9123-4567").error).toBe("incomplete");
  expect(validatePhoneBr("(11) 3456-789").error).toBe("incomplete");
  expect(validatePhoneBr("(1").error).toBe("incomplete");
  expect(validatePhoneBr("(23) 91234-5678").error).toBe("ddd");
  expect(validatePhoneBr("(20").error).toBe("ddd");
  expect(validatePhoneBr("(11) 1234-5678").error).toBe("first-digit");
  expect(validatePhoneBr("(11) 81234-5678").error).toBe("first-digit");
  expect(validatePhoneBr("(11) 34567-8901").error).toBe("too-long");

  expect(phoneBrToE164("(11) 91234-5678")).toBe("+5511912345678");
  expect(phoneBrToE164("0xx31 3456-7890")).toBe("+553134567890");
  expect(phoneBrToE164("+55 55 99123-4567")).toBe("+5555991234567");
  expect(phoneBrToE164("(23) 91234-5678")).toBeNull();
  expect(phoneBrToE164("(11) 9123-4567")).toBeNull();
});

test("masks as you type, tells mobile from landline, and reports E.164", async () => {
  const user = userEvent.setup();
  const onValueChange = mock((_value: string, _details: PhoneFieldBrDetails) => {});
  const view = render(<Fixture onValueChange={onValueChange} />);
  const input = screen.getByRole("textbox", { name: "Celular" });

  expect(input.getAttribute("inputmode")).toBe("tel");
  expect(input.getAttribute("autocomplete")).toBe("tel");

  await user.type(input, "11912345678");
  expect(input).toHaveProperty("value", "(11) 91234-5678");
  expect(
    screen.getByText("Celular", { selector: "[data-slot=phone-field-br-kind]" }),
  ).toBeDefined();
  expect(onValueChange).toHaveBeenLastCalledWith("+5511912345678", {
    valid: true,
    error: null,
    kind: "mobile",
    state: "SP",
    national: "11912345678",
    e164: "+5511912345678",
  });
  expect(hidden(view.container)?.value).toBe("+5511912345678");

  // A keystroke past the last digit changes nothing.
  await user.type(input, "9");
  expect(input).toHaveProperty("value", "(11) 91234-5678");

  await user.clear(input);
  await user.type(input, "3134567890");
  expect(input).toHaveProperty("value", "(31) 3456-7890");
  expect(view.container.querySelector("[data-slot=phone-field-br-kind]")?.textContent).toBe(
    "Fixo· MG",
  );
  expect(onValueChange.mock.lastCall?.[1].e164).toBe("+553134567890");
});

test("keeps the caret beside the same digit and deletes across mask characters", async () => {
  const user = userEvent.setup();
  render(<Fixture defaultValue="11912345678" />);
  const input = screen.getByRole("textbox", { name: "Celular" }) as HTMLInputElement;

  // Insert a digit in the DDD of a landline: the mask moves, the caret stays after it.
  await user.clear(input);
  await user.type(input, "1134567890");
  input.setSelectionRange(2, 2);
  await user.keyboard("2");
  expect(input.value).toBe("(12) 13456-7890");
  expect(input.selectionStart).toBe(3);

  // Backspace right after ") " removes the DDD's last digit instead of the space.
  await user.clear(input);
  await user.type(input, "1134567890");
  input.setSelectionRange(5, 5);
  await user.keyboard("{Backspace}");
  expect(input.value).toBe("(13) 4567-890");
  expect(input.selectionStart).toBe(2);

  // Delete before the dash removes the digit after it.
  await user.clear(input);
  await user.type(input, "1134567890");
  input.setSelectionRange(9, 9);
  await user.keyboard("{Delete}");
  expect(input.value).toBe("(11) 3456-890");
  expect(input.selectionStart).toBe(9);
});

test("a pasted number in any format replaces the value", async () => {
  const onValueChange = mock((_value: string, _details: PhoneFieldBrDetails) => {});
  render(<Fixture defaultValue="(11) 3456" onValueChange={onValueChange} />);
  const input = screen.getByRole("textbox", { name: "Celular" });

  paste(input, "+55 (0xx21) 98765.4321");
  expect(input).toHaveProperty("value", "(21) 98765-4321");
  expect(onValueChange.mock.lastCall?.[0]).toBe("+5521987654321");

  paste(input, "0 15 11 3456-7890");
  expect(input).toHaveProperty("value", "(11) 3456-7890");
});

test("an unknown DDD is an alert linked to the input right away", async () => {
  const user = userEvent.setup();
  render(<Fixture />);
  const input = screen.getByRole("textbox", { name: "Celular" });

  await user.type(input, "23");
  const alert = screen.getByRole("alert");
  expect(alert.textContent).toBe("O DDD 23 não existe. Confira o código de área.");
  expect(input.getAttribute("aria-invalid")).toBe("true");
  expect(input.getAttribute("aria-describedby")).toBe(alert.id);
  const description = screen.getByText("Com DDD.");
  expect(description.getAttribute("aria-hidden")).toBe("true");

  await user.clear(input);
  await user.type(input, "111");
  expect(screen.getByRole("alert").textContent).toBe(
    "Celulares começam com 9, e fixos, com 2 a 5.",
  );
});

test("flags missing digits only after blur, then clears the error with an exit", async () => {
  const user = userEvent.setup();
  render(<Fixture />);
  const input = screen.getByRole("textbox", { name: "Celular" });

  await user.type(input, "119123");
  expect(screen.queryByRole("alert")).toBeNull();
  expect(input.getAttribute("aria-describedby")).toBe(screen.getByText("Com DDD.").id);
  await user.tab();
  expect(screen.getByRole("alert").textContent).toBe("Celular tem 9 dígitos depois do DDD.");

  await user.click(input);
  await user.type(input, "45678");
  const leaving = document.querySelector("[data-slot=phone-field-br-error]");
  expect(leaving?.getAttribute("data-state")).toBe("closed");
  expect(leaving?.getAttribute("role")).toBeNull();
  expect(input.getAttribute("aria-invalid")).toBeNull();
});

test("required empty fields say so after blur without native validation", async () => {
  const user = userEvent.setup();
  render(<Fixture required />);
  const input = screen.getByRole("textbox", { name: "Celular" });
  expect(input.hasAttribute("required")).toBe(false);
  expect(input.getAttribute("aria-required")).toBe("true");
  await user.click(input);
  await user.tab();
  expect(screen.getByRole("alert").textContent).toBe("Informe um telefone com DDD.");
});

test("the prefix variant links +55 and uses the national autocomplete token", () => {
  render(<Fixture variant="prefix" defaultValue="+5511912345678" />);
  const input = screen.getByRole("textbox", { name: "Celular" });
  const prefix = document.querySelector("[data-slot=phone-field-br-prefix]");
  expect(prefix?.textContent).toBe("+55");
  expect(input.getAttribute("autocomplete")).toBe("tel-national");
  expect(input.getAttribute("aria-describedby")?.split(" ")).toContain(prefix?.id);
  expect(input).toHaveProperty("value", "(11) 91234-5678");
});

test("split moves focus between the DDD and the number", async () => {
  const user = userEvent.setup();
  const onValueChange = mock((_value: string, _details: PhoneFieldBrDetails) => {});
  render(<Fixture variant="split" onValueChange={onValueChange} />);
  const group = screen.getByRole("group", { name: "Celular" });
  const ddd = screen.getByRole("textbox", { name: "Celular DDD" });
  const number = screen.getByRole("textbox", { name: "Celular número" });
  expect(group.contains(ddd) && group.contains(number)).toBe(true);
  expect(ddd.getAttribute("autocomplete")).toBe("tel-area-code");
  expect(number.getAttribute("autocomplete")).toBe("tel-local");

  await user.type(ddd, "21");
  expect(number).toBe(document.activeElement as HTMLElement);
  await user.keyboard("987654321");
  expect(ddd).toHaveProperty("value", "21");
  expect(number).toHaveProperty("value", "98765-4321");
  expect(onValueChange.mock.lastCall?.[1].e164).toBe("+5521987654321");

  // Backspace at the start of the number steps back and removes the DDD's last digit.
  (number as HTMLInputElement).setSelectionRange(0, 0);
  await user.keyboard("{Backspace}");
  expect(ddd).toBe(document.activeElement as HTMLElement);
  expect(ddd).toHaveProperty("value", "2");
  expect(number).toHaveProperty("value", "98765-4321");
  expect(onValueChange.mock.lastCall?.[1].error).toBe("incomplete");

  // A wrong DDD tints only its own cell.
  await user.keyboard("3");
  expect(ddd.getAttribute("aria-invalid")).toBe("true");
  expect(number.getAttribute("aria-invalid")).toBeNull();
  expect(screen.getByRole("alert").textContent).toContain("DDD 23");

  paste(number, "+55 31 3456-7890");
  expect(ddd).toHaveProperty("value", "31");
  expect(number).toHaveProperty("value", "3456-7890");
});

test("the form posts nothing until the number is valid", async () => {
  const user = userEvent.setup();
  const view = render(<Fixture />);
  const input = screen.getByRole("textbox", { name: /Celular/ });
  await user.type(input, "119123");
  expect(hidden(view.container)?.value).toBe("");
  await user.type(input, "45678");
  expect(hidden(view.container)?.value).toBe("+5511912345678");
});

test("the split DDD cell ignores a leading 0, controlled or not", async () => {
  const user = userEvent.setup();
  const values: string[] = [];
  render(<Fixture variant="split" onValueChange={(next) => values.push(next)} />);
  const ddd = screen.getByRole("textbox", { name: /DDD/ });
  await user.type(ddd, "0");
  expect(ddd).toHaveProperty("value", "");
  await user.type(ddd, "11");
  expect(ddd).toHaveProperty("value", "11");
  expect(values.some((value) => value.startsWith("+550"))).toBe(false);
});

test("controlled values in any format stay in sync", async () => {
  const user = userEvent.setup();
  const view = render(<Fixture value="+5511912345678" />);
  const input = screen.getByRole("textbox", { name: "Celular" });
  expect(input).toHaveProperty("value", "(11) 91234-5678");
  await user.type(input, "{Backspace}");
  // The parent did not update the value, so the field keeps showing it.
  expect(input).toHaveProperty("value", "(11) 91234-5678");
  view.rerender(<Fixture value="(31) 3456-7890" />);
  expect(input).toHaveProperty("value", "(31) 3456-7890");
});

test("throws outside the root and ships every variant", () => {
  expect(() => render(<PhoneFieldBrInput />)).toThrow(
    "PhoneFieldBrInput must be used within PhoneFieldBr",
  );
  for (const variant of PHONE_FIELD_BR_VARIANTS) {
    const view = render(<Fixture variant={variant} invalid />);
    const root = view.container.querySelector("[data-slot=phone-field-br]");
    expect(root?.getAttribute("data-variant")).toBe(variant);
    expect(view.container.querySelector("[data-slot=phone-field-br-prefix]") !== null).toBe(
      variant === "prefix",
    );
    expect(view.container.querySelector("[data-slot=phone-field-br-ddd]") !== null).toBe(
      variant === "split",
    );
    view.unmount();
  }
});
