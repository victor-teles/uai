"use client";

import { cva } from "class-variance-authority";
import { CircleAlert } from "lucide-react";
import {
  type ChangeEvent,
  type ClipboardEvent,
  type ComponentProps,
  createContext,
  type FocusEvent,
  type KeyboardEvent,
  type RefObject,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/uai-utils";

export const PHONE_FIELD_BR_VARIANTS = ["prefix", "plain", "split"] as const;
export type PhoneFieldBrVariant = (typeof PHONE_FIELD_BR_VARIANTS)[number];

/* -------------------------------------------------------------------------------------------------
 * Data and pure helpers
 * -----------------------------------------------------------------------------------------------*/

/** Every DDD (área code) in service, grouped by state, from ANATEL's numbering plan. */
export const PHONE_BR_DDDS_BY_STATE = {
  AC: ["68"],
  AL: ["82"],
  AM: ["92", "97"],
  AP: ["96"],
  BA: ["71", "73", "74", "75", "77"],
  CE: ["85", "88"],
  DF: ["61"],
  ES: ["27", "28"],
  GO: ["62", "64"],
  MA: ["98", "99"],
  MG: ["31", "32", "33", "34", "35", "37", "38"],
  MS: ["67"],
  MT: ["65", "66"],
  PA: ["91", "93", "94"],
  PB: ["83"],
  PE: ["81", "87"],
  PI: ["86", "89"],
  PR: ["41", "42", "43", "44", "45", "46"],
  RJ: ["21", "22", "24"],
  RN: ["84"],
  RO: ["69"],
  RR: ["95"],
  RS: ["51", "53", "54", "55"],
  SC: ["47", "48", "49"],
  SE: ["79"],
  SP: ["11", "12", "13", "14", "15", "16", "17", "18", "19"],
  TO: ["63"],
} as const satisfies Record<string, readonly string[]>;

export type BrazilState = keyof typeof PHONE_BR_DDDS_BY_STATE;
export type PhoneBrKind = "mobile" | "landline";
/** Why a number is not valid yet. `empty` and `incomplete` are only shown after blur. */
export type PhoneBrError = "empty" | "incomplete" | "ddd" | "first-digit" | "too-long";

const STATE_BY_DDD = new Map<string, BrazilState>(
  Object.entries(PHONE_BR_DDDS_BY_STATE).flatMap(([state, ddds]) =>
    ddds.map((ddd) => [ddd, state as BrazilState] as const),
  ),
);

const NATIONAL_LENGTH = 11;
const SUBSCRIBER_LENGTH = 9;

const onlyDigits = (value: string) => value.replace(/\D/g, "");

/** The state a DDD serves, or `null` when the code is not in use. */
export function dddState(ddd: string): BrazilState | null {
  return STATE_BY_DDD.get(ddd) ?? null;
}

export function isValidDdd(ddd: string) {
  return STATE_BY_DDD.has(ddd);
}

/**
 * National digits (DDD + number, at most 11) from any common way of writing a Brazilian
 * phone: masks, spaces, dots, `+55`, `0055`, a trunk `0`, and `0xx` carrier codes.
 */
export function normalizePhoneBr(input: string) {
  let digits = onlyDigits(input);
  if (/^\s*\+/.test(input)) {
    if (digits.startsWith("55")) digits = digits.slice(2);
  } else if (digits.startsWith("0055")) {
    digits = digits.slice(4);
  } else if (digits.length > NATIONAL_LENGTH && digits.startsWith("55")) {
    digits = digits.slice(2);
  }
  if (digits.startsWith("0")) {
    digits = digits.slice(1);
    // 0 + two carrier digits + DDD + number, as in 0 21 11 91234-5678.
    if (digits.length === 12 || digits.length === 13) digits = digits.slice(2);
  }
  return digits.slice(0, NATIONAL_LENGTH);
}

function kindOf(subscriber: string): PhoneBrKind | null {
  const first = subscriber[0];
  if (first === "9") return "mobile";
  if (first && first >= "2" && first <= "5") return "landline";
  return null;
}

export type PhoneBrParts = {
  /** DDD + number, digits only. */
  national: string;
  ddd: string;
  /** The number after the DDD. */
  subscriber: string;
  kind: PhoneBrKind | null;
  state: BrazilState | null;
};

export function parsePhoneBr(input: string): PhoneBrParts {
  return partsOf(normalizePhoneBr(input));
}

function partsOf(national: string, subscriber = national.slice(2)): PhoneBrParts {
  const ddd = national.slice(0, 2);
  return { national, ddd, subscriber, kind: kindOf(subscriber), state: dddState(ddd) };
}

/** `91234-5678` for mobiles, `3456-7890` for landlines, partial while typing. */
function formatSubscriber(subscriber: string) {
  const split = subscriber.length > 8 || subscriber[0] === "9" ? 5 : 4;
  const head = subscriber.slice(0, split);
  const tail = subscriber.slice(split);
  return tail ? `${head}-${tail}` : head;
}

/** `(11) 91234-5678`, or `+55 11 91234-5678` with `international`. Partial input stays partial. */
export function formatPhoneBr(input: string, style: "national" | "international" = "national") {
  const { ddd, subscriber } = parsePhoneBr(input);
  if (style === "international") {
    return ["+55", ddd, formatSubscriber(subscriber)].filter(Boolean).join(" ");
  }
  if (!ddd) return "";
  return subscriber ? `(${ddd}) ${formatSubscriber(subscriber)}` : `(${ddd}`;
}

export type PhoneBrValidation = {
  valid: boolean;
  error: PhoneBrError | null;
  kind: PhoneBrKind | null;
  state: BrazilState | null;
};

function validateParts(ddd: string, subscriber: string): PhoneBrValidation {
  const kind = kindOf(subscriber);
  const state = dddState(ddd);
  const result = (error: PhoneBrError | null) => ({ valid: error === null, error, kind, state });
  if (!ddd && !subscriber) return result("empty");
  if (ddd.length === 2 && !state) return result("ddd");
  if (subscriber && !kind) return result("first-digit");
  if (kind === "landline" && subscriber.length > 8) return result("too-long");
  if (ddd.length < 2 || subscriber.length < (kind === "landline" ? 8 : SUBSCRIBER_LENGTH)) {
    return result("incomplete");
  }
  return result(null);
}

/** Checks the length, the first digit (9 for mobiles, 2–5 for landlines), and the DDD. */
export function validatePhoneBr(input: string): PhoneBrValidation {
  const { ddd, subscriber } = parsePhoneBr(input);
  return validateParts(ddd, subscriber);
}

/** `+5511912345678`, or `null` when the number is not a valid Brazilian phone. */
export function phoneBrToE164(input: string) {
  const { national, ddd, subscriber } = parsePhoneBr(input);
  return validateParts(ddd, subscriber).valid ? `+55${national}` : null;
}

/* -------------------------------------------------------------------------------------------------
 * Root
 * -----------------------------------------------------------------------------------------------*/

export type PhoneFieldBrDetails = PhoneBrValidation & {
  /** DDD + number, digits only. */
  national: string;
  /** The E.164 number once it is valid. */
  e164: string | null;
};

export type PhoneFieldBrProps = Omit<ComponentProps<"div">, "onChange" | "defaultValue"> & {
  variant?: PhoneFieldBrVariant;
  /** Any format: `+5511912345678`, `(11) 91234-5678`, or digits. */
  value?: string;
  defaultValue?: string;
  /**
   * Receives `+55` and the digits typed so far, which is the E.164 number once it is
   * complete. `details.e164` is set only when the number is valid.
   */
  onValueChange?: (value: string, details: PhoneFieldBrDetails) => void;
  /**
   * Submits the number in E.164 (`+5511912345678`) in a hidden input under this name. The input
   * stays empty until the number is valid, so a form never posts a partial number.
   */
  name?: string;
  /**
   * Marks the field required for assistive technology and shows the missing-number error after
   * blur. Hidden inputs skip constraint validation, so check `details.valid` before submitting.
   */
  required?: boolean;
  /** Forces the invalid state, for example when the server rejects the number. */
  invalid?: boolean;
  disabled?: boolean;
};

type Parts = { ddd: string; subscriber: string };
type Target = "ddd" | "number";
type Pending = { target: Target; digits: number; focus: boolean };
type DescribedPart = "prefix" | "description" | "error";
type Tone = "idle" | "valid" | "invalid";

type PhoneFieldBrContextValue = {
  variant: PhoneFieldBrVariant;
  parts: Parts;
  national: string;
  validation: PhoneBrValidation;
  showError: boolean;
  /** Which input the visible error points at. */
  errorTarget: "ddd" | "number" | "both" | null;
  required: boolean;
  disabled: boolean;
  ids: Record<"label" | "input" | "ddd" | "prefix" | "description" | "error", string>;
  described: ReadonlySet<DescribedPart>;
  describe: (part: DescribedPart) => () => void;
  inputRef: RefObject<HTMLInputElement | null>;
  dddRef: RefObject<HTMLInputElement | null>;
  commit: (next: Parts, caret?: Pending) => void;
  leave: (event: FocusEvent<HTMLInputElement>) => void;
};

const PhoneFieldBrContext = createContext<PhoneFieldBrContextValue | null>(null);

function usePhoneFieldBr(name: string) {
  const context = useContext(PhoneFieldBrContext);
  if (!context) throw new Error(`${name} must be used within PhoneFieldBr`);
  return context;
}

const splitNational = (national: string): Parts => ({
  ddd: national.slice(0, 2),
  subscriber: national.slice(2),
});

const phoneValue = ({ ddd, subscriber }: Parts) =>
  ddd || subscriber ? `+55${ddd}${subscriber}` : "";

/** Maps a caret after `count` digits to its index in a masked string. */
function caretAfter(formatted: string, count: number) {
  if (count === 0) return formatted.startsWith("(") ? 1 : 0;
  let seen = 0;
  for (let index = 0; index < formatted.length; index += 1) {
    if (/\d/.test(formatted[index] ?? "")) seen += 1;
    if (seen === count) return index + 1;
  }
  return formatted.length;
}

const phoneFieldBrVariants = cva(
  "grid w-full min-w-0 text-[13px]/[18px] text-foreground [grid-template-areas:'label'_'control'_'message'] data-disabled:opacity-55",
  { variants: { variant: { prefix: "", plain: "", split: "" } } },
);

export function PhoneFieldBr({
  variant = "prefix",
  value,
  defaultValue = "",
  onValueChange,
  name,
  required = false,
  invalid = false,
  disabled = false,
  className,
  children,
  ...props
}: PhoneFieldBrProps) {
  const baseId = useId();
  const [internal, setInternal] = useState<Parts>(() =>
    splitNational(normalizePhoneBr(defaultValue)),
  );
  const [touched, setTouched] = useState(false);
  const [described, setDescribed] = useState<ReadonlySet<DescribedPart>>(new Set());
  const inputRef = useRef<HTMLInputElement>(null);
  const dddRef = useRef<HTMLInputElement>(null);
  const pending = useRef<Pending | null>(null);

  // Split keeps a short DDD apart from the number; a controlled value that echoes it keeps it too.
  const parts =
    value === undefined || normalizePhoneBr(value) === internal.ddd + internal.subscriber
      ? internal
      : splitNational(normalizePhoneBr(value));
  const national = parts.ddd + parts.subscriber;
  const validation = validateParts(parts.ddd, parts.subscriber);
  const { error } = validation;
  const immediate = error === "ddd" || error === "first-digit" || error === "too-long";
  const late = touched && (error === "incomplete" || (error === "empty" && required));
  const showError = invalid || immediate || late;
  const errorTarget = !showError
    ? null
    : invalid || error === "empty"
      ? "both"
      : error === "ddd" || (error === "incomplete" && parts.ddd.length < 2)
        ? "ddd"
        : "number";

  useLayoutEffect(() => {
    const caret = pending.current;
    if (!caret) return;
    pending.current = null;
    const input = caret.target === "ddd" ? dddRef.current : inputRef.current;
    if (!input) return;
    if (caret.focus) input.focus();
    else if (document.activeElement !== input) return;
    const index = caret.target === "ddd" ? caret.digits : caretAfter(input.value, caret.digits);
    input.setSelectionRange(index, index);
  });

  const commit = (next: Parts, caret?: Pending) => {
    pending.current = caret ?? null;
    setInternal(next);
    if (next.ddd === parts.ddd && next.subscriber === parts.subscriber) return;
    const nextValidation = validateParts(next.ddd, next.subscriber);
    const nextValue = phoneValue(next);
    onValueChange?.(nextValue, {
      ...nextValidation,
      national: next.ddd + next.subscriber,
      e164: nextValidation.valid ? nextValue : null,
    });
  };

  const leave = (event: FocusEvent<HTMLInputElement>) => {
    const to = event.relatedTarget;
    if (to && (to === inputRef.current || to === dddRef.current)) return;
    setTouched(true);
  };

  const describe = useCallback((part: DescribedPart) => {
    setDescribed((current) => new Set(current).add(part));
    return () =>
      setDescribed((current) => {
        const next = new Set(current);
        next.delete(part);
        return next;
      });
  }, []);

  const tone: Tone = showError ? "invalid" : validation.valid ? "valid" : "idle";

  return (
    <PhoneFieldBrContext.Provider
      value={{
        variant,
        parts,
        national,
        validation,
        showError,
        errorTarget,
        required,
        disabled,
        ids: {
          label: `${baseId}-label`,
          input: `${baseId}-input`,
          ddd: `${baseId}-ddd`,
          prefix: `${baseId}-prefix`,
          description: `${baseId}-description`,
          error: `${baseId}-error`,
        },
        described,
        describe,
        inputRef,
        dddRef,
        commit,
        leave,
      }}
    >
      <div
        data-slot="phone-field-br"
        data-variant={variant}
        data-status={tone}
        data-kind={validation.kind ?? undefined}
        data-disabled={disabled || undefined}
        className={cn(phoneFieldBrVariants({ variant }), className)}
        {...props}
      >
        {children}
        {name ? (
          <input
            type="hidden"
            data-slot="phone-field-br-value"
            name={name}
            value={validation.valid ? phoneValue(parts) : ""}
            disabled={disabled}
          />
        ) : null}
      </div>
    </PhoneFieldBrContext.Provider>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Parts
 * -----------------------------------------------------------------------------------------------*/

export type PhoneFieldBrLabelProps = ComponentProps<"label">;

export function PhoneFieldBrLabel({
  children = "Telefone",
  className,
  ...props
}: PhoneFieldBrLabelProps) {
  const context = usePhoneFieldBr("PhoneFieldBrLabel");
  return (
    <Label
      data-slot="phone-field-br-label"
      className={cn(
        "mb-1.5 block text-[12px] leading-4 font-medium text-muted-foreground select-auto [grid-area:label]",
        className,
      )}
      {...props}
      id={context.ids.label}
      htmlFor={context.variant === "split" ? context.ids.ddd : context.ids.input}
    >
      {children}
    </Label>
  );
}

const frameVariants = cva(
  [
    "flex min-w-0 items-center rounded-[14px] border bg-card",
    "transition-[border-color,box-shadow] duration-120 ease-out motion-reduce:transition-none",
    "focus-within:border-border-strong focus-within:shadow-[0_0_0_3px_color-mix(in_oklab,var(--primary)_18%,transparent)]",
  ],
  {
    variants: {
      tone: {
        idle: "border-border hover:border-border-strong",
        valid:
          "border-[color-mix(in_oklab,var(--success)_45%,var(--border))] hover:border-border-strong",
        invalid:
          "border-destructive/70 hover:border-destructive focus-within:border-destructive focus-within:shadow-[0_0_0_3px_color-mix(in_oklab,var(--destructive)_16%,transparent)]",
      },
      cell: {
        main: "flex-1 gap-1.5 py-1 pr-1.5 pl-1",
        ddd: "w-16 shrink-0 p-1",
      },
    },
  },
);

function frameTone(context: PhoneFieldBrContextValue, cell: "main" | Target): Tone {
  const { errorTarget, validation, variant } = context;
  if (errorTarget === "both" || (errorTarget && (variant !== "split" || errorTarget === cell))) {
    return "invalid";
  }
  return validation.valid ? "valid" : "idle";
}

export type PhoneFieldBrControlProps = ComponentProps<"div">;

/** The field frame. Split adds its own DDD cell before a second frame for the number. */
export function PhoneFieldBrControl({ children, className, ...props }: PhoneFieldBrControlProps) {
  const context = usePhoneFieldBr("PhoneFieldBrControl");
  if (context.variant !== "split") {
    return (
      <div
        data-slot="phone-field-br-control"
        className={cn(
          frameVariants({ tone: frameTone(context, "main"), cell: "main" }),
          "[grid-area:control]",
          className,
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
  return (
    // biome-ignore lint/a11y/useSemanticElements: one phone number in two cells, named by the field label; a fieldset would need a legend.
    <div
      data-slot="phone-field-br-control"
      role="group"
      aria-labelledby={context.ids.label}
      className={cn("flex min-w-0 items-center gap-2 [grid-area:control]", className)}
      {...props}
    >
      <div
        data-slot="phone-field-br-ddd-cell"
        className={frameVariants({ tone: frameTone(context, "ddd"), cell: "ddd" })}
      >
        <PhoneFieldBrDddInput />
      </div>
      <div
        data-slot="phone-field-br-number-cell"
        className={frameVariants({ tone: frameTone(context, "number"), cell: "main" })}
      >
        {children}
      </div>
    </div>
  );
}

const inputClass =
  "h-8 min-w-0 rounded-none border-0 bg-transparent px-2.5 py-0 text-[13px] leading-[18px] font-medium tabular-nums tracking-[0.01em] shadow-none outline-none placeholder:font-normal placeholder:text-subtle-foreground focus-visible:ring-0 aria-invalid:ring-0 disabled:pointer-events-auto disabled:cursor-not-allowed disabled:opacity-100 md:text-[13px] dark:bg-transparent";

function describedBy(context: PhoneFieldBrContextValue) {
  const { described, ids, showError } = context;
  return (
    [
      described.has("prefix") ? ids.prefix : null,
      showError && described.has("error")
        ? ids.error
        : described.has("description")
          ? ids.description
          : null,
    ]
      .filter(Boolean)
      .join(" ") || undefined
  );
}

function isInvalid(context: PhoneFieldBrContextValue, target: Target) {
  const { errorTarget, variant } = context;
  return (
    errorTarget === "both" ||
    (errorTarget !== null && (variant !== "split" || errorTarget === target))
  );
}

/** A pasted or autofilled value with at least a DDD and eight digits replaces the whole number. */
function fullNumber(text: string) {
  const national = normalizePhoneBr(text);
  return national.length >= 10 ? national : null;
}

/** The split variant's two-digit DDD cell, rendered by the control. */
function PhoneFieldBrDddInput() {
  const context = usePhoneFieldBr("PhoneFieldBrControl");
  const { parts, commit } = context;

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { value, selectionStart } = event.target;
    const full = fullNumber(value);
    if (full) {
      commit(splitNational(full), { target: "number", digits: full.length - 2, focus: true });
      return;
    }
    // No DDD starts with 0, and a leading 0 is a trunk prefix, so the cell ignores it like the
    // number input does. This keeps the emitted value stable through a controlled round trip.
    const digits = onlyDigits(value).replace(/^0+/, "");
    if (digits.length > 2) {
      // Typing past the DDD carries the extra digits to the start of the number.
      const overflow = digits.slice(2);
      commit(
        { ddd: digits.slice(0, 2), subscriber: (overflow + parts.subscriber).slice(0, 9) },
        { target: "number", digits: overflow.length, focus: true },
      );
      return;
    }
    const atEnd = (selectionStart ?? value.length) >= value.length;
    const typed = (event.nativeEvent as InputEvent).inputType?.startsWith("insert");
    if (digits.length === 2 && parts.ddd.length < 2 && atEnd && typed) {
      commit({ ...parts, ddd: digits }, { target: "number", digits: 0, focus: true });
      return;
    }
    commit(
      { ...parts, ddd: digits },
      {
        target: "ddd",
        digits: onlyDigits(value.slice(0, selectionStart ?? 0)).length,
        focus: false,
      },
    );
  };

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const full = fullNumber(event.clipboardData.getData("text"));
    if (!full) return;
    event.preventDefault();
    commit(splitNational(full), { target: "number", digits: full.length - 2, focus: true });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const atEnd =
      input.selectionStart === input.value.length && input.selectionEnd === input.value.length;
    if (event.key === "ArrowRight" && atEnd) {
      event.preventDefault();
      commit(parts, { target: "number", digits: 0, focus: true });
    }
  };

  return (
    <>
      <Input
        type="text"
        inputMode="tel"
        autoComplete="tel-area-code"
        placeholder="DDD"
        data-slot="phone-field-br-ddd"
        className={cn(inputClass, "w-full px-0 text-center")}
        ref={context.dddRef}
        id={context.ids.ddd}
        value={parts.ddd}
        onChange={handleChange}
        onPaste={handlePaste}
        onKeyDown={handleKeyDown}
        onBlur={context.leave}
        disabled={context.disabled}
        aria-required={context.required || undefined}
        aria-labelledby={`${context.ids.label} ${context.ids.ddd}-name`}
        aria-invalid={isInvalid(context, "ddd") || undefined}
        aria-describedby={describedBy(context)}
      />
      <span id={`${context.ids.ddd}-name`} className="sr-only">
        DDD
      </span>
    </>
  );
}

export type PhoneFieldBrInputProps = Omit<
  ComponentProps<"input">,
  "value" | "defaultValue" | "onChange" | "type"
>;

/** The national number (or, in split, the number after the DDD) with its mask. */
export function PhoneFieldBrInput({
  className,
  disabled,
  onKeyDown,
  onPaste,
  onBlur,
  ...props
}: PhoneFieldBrInputProps) {
  const context = usePhoneFieldBr("PhoneFieldBrInput");
  const { parts, national, commit } = context;
  const split = context.variant === "split";
  const display = split ? formatSubscriber(parts.subscriber) : formatPhoneBr(national);
  const limit = split ? SUBSCRIBER_LENGTH : NATIONAL_LENGTH;

  /** Applies the digits now in the input, keeping the caret after the same digit. */
  const apply = (digits: string, caret: number) => {
    if (split)
      commit({ ...parts, subscriber: digits }, { target: "number", digits: caret, focus: false });
    else commit(splitNational(digits), { target: "number", digits: caret, focus: false });
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { value, selectionStart } = event.target;
    const raw = onlyDigits(value);
    const caret = onlyDigits(value.slice(0, selectionStart ?? value.length)).length;
    if (raw.length <= limit && !/^\s*\+/.test(value) && !raw.startsWith("0")) {
      apply(raw, caret);
      return;
    }
    const inputType = (event.nativeEvent as InputEvent).inputType ?? "";
    // A keystroke past the last digit, or a leading + or 0 typed by hand, changes nothing.
    if (inputType === "insertText") return;
    // Autofill or a drop replaces the value: read it as a whole number with any prefix.
    const whole = inputType === "insertFromPaste" ? null : fullNumber(value);
    if (whole) {
      commit(splitNational(whole), {
        target: "number",
        digits: split ? whole.length - 2 : whole.length,
        focus: false,
      });
      return;
    }
    const trimmed = raw.replace(/^0+/, "").slice(0, limit);
    apply(trimmed, Math.min(caret, trimmed.length));
  };

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    onPaste?.(event);
    if (event.defaultPrevented) return;
    const full = fullNumber(event.clipboardData.getData("text"));
    if (!full) return;
    event.preventDefault();
    const target = splitNational(full);
    commit(target, {
      target: "number",
      digits: split ? target.subscriber.length : full.length,
      focus: false,
    });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.nativeEvent.isComposing) return;
    const input = event.currentTarget;
    const start = input.selectionStart ?? 0;
    if (start !== input.selectionEnd) return;
    const digitsBefore = onlyDigits(display.slice(0, start)).length;

    if (split && start === 0 && (event.key === "Backspace" || event.key === "ArrowLeft")) {
      // Backspace and ArrowLeft at the start of the number step back into the DDD.
      event.preventDefault();
      const ddd = event.key === "Backspace" ? parts.ddd.slice(0, -1) : parts.ddd;
      commit({ ...parts, ddd }, { target: "ddd", digits: ddd.length, focus: true });
      return;
    }
    // Deleting across a mask character removes the digit beside it instead of doing nothing.
    const own = split ? parts.subscriber : national;
    if (event.key === "Backspace" && start > 0 && !/\d/.test(display[start - 1] ?? "")) {
      if (digitsBefore === 0) return;
      event.preventDefault();
      apply(own.slice(0, digitsBefore - 1) + own.slice(digitsBefore), digitsBefore - 1);
    } else if (
      event.key === "Delete" &&
      start < display.length &&
      !/\d/.test(display[start] ?? "")
    ) {
      if (digitsBefore >= own.length) return;
      event.preventDefault();
      apply(own.slice(0, digitsBefore) + own.slice(digitsBefore + 1), digitsBefore);
    }
  };

  return (
    <>
      <Input
        type="text"
        inputMode="tel"
        autoComplete={split ? "tel-local" : context.variant === "prefix" ? "tel-national" : "tel"}
        placeholder={split ? "00000-0000" : "(00) 00000-0000"}
        data-slot="phone-field-br-input"
        className={cn(inputClass, "flex-1", className)}
        {...props}
        ref={context.inputRef}
        id={context.ids.input}
        value={display}
        onChange={handleChange}
        onPaste={handlePaste}
        onKeyDown={handleKeyDown}
        onBlur={(event) => {
          onBlur?.(event);
          context.leave(event);
        }}
        disabled={context.disabled || disabled}
        aria-required={context.required || undefined}
        aria-labelledby={split ? `${context.ids.label} ${context.ids.input}-name` : undefined}
        aria-invalid={isInvalid(context, "number") || undefined}
        aria-describedby={describedBy(context)}
      />
      {split ? (
        <span id={`${context.ids.input}-name`} className="sr-only">
          número
        </span>
      ) : null}
    </>
  );
}

export type PhoneFieldBrPrefixProps = ComponentProps<"span">;

/**
 * The fixed `+55` country code with a small flag, before the national number. It renders
 * only in the prefix variant; children replace the default content.
 */
export function PhoneFieldBrPrefix({ children, className, ...props }: PhoneFieldBrPrefixProps) {
  const context = usePhoneFieldBr("PhoneFieldBrPrefix");
  const { describe } = context;
  const shown = context.variant === "prefix";
  useLayoutEffect(() => (shown ? describe("prefix") : undefined), [shown, describe]);
  if (!shown) return null;
  return (
    <span
      data-slot="phone-field-br-prefix"
      className={cn(
        "relative flex h-8 shrink-0 items-center gap-2 pr-3 pl-2.5 font-medium text-muted-foreground tabular-nums select-none after:absolute after:inset-y-2 after:right-0 after:w-px after:bg-border",
        className,
      )}
      {...props}
      id={context.ids.prefix}
    >
      {children ?? (
        <>
          <span className="flex h-3.5 w-5 shrink-0 overflow-hidden rounded-[3px] shadow-[0_0_0_1px_color-mix(in_oklab,var(--foreground)_10%,transparent)]">
            <svg viewBox="0 0 20 14" className="size-full" aria-hidden="true" focusable="false">
              {/* The flag's own colours, an approved exception to the token rule (V1): theme
                  tokens turned the diamond orange and put the accent on decoration. */}
              <rect width="20" height="14" fill="#009C3B" />
              <path d="M10 1.8 18.2 7 10 12.2 1.8 7Z" fill="#FFDF00" />
              <circle cx="10" cy="7" r="3.2" fill="#002776" />
            </svg>
          </span>
          +55
        </>
      )}
    </span>
  );
}

const kindLabels: Record<PhoneBrKind, string> = { mobile: "Celular", landline: "Fixo" };

/** Keeps a part mounted for its 150ms exit, then lets it go. */
function usePresence(open: boolean) {
  const [present, setPresent] = useState(open);
  useEffect(() => {
    if (open) {
      setPresent(true);
      return;
    }
    const timer = window.setTimeout(() => setPresent(false), 150);
    return () => window.clearTimeout(timer);
  }, [open]);
  return { present: open || present, state: open ? "open" : "closed" } as const;
}

/** Remembers the last value while a part plays its exit. */
function useLast<T>(value: T, keep: boolean) {
  const last = useRef(value);
  if (keep) last.current = value;
  return last.current;
}

export type PhoneFieldBrKindProps = ComponentProps<"span">;

/** Names the detected kind, mobile or landline, and the DDD's state once both are known. */
export function PhoneFieldBrKind({ className, ...props }: PhoneFieldBrKindProps) {
  const context = usePhoneFieldBr("PhoneFieldBrKind");
  const { kind, state } = context.validation;
  const open = kind !== null;
  const { present, state: presence } = usePresence(open);
  const label = useLast({ kind, state }, open);
  if (!present || !label.kind) return null;
  return (
    <Badge
      key={label.kind}
      variant="secondary"
      data-slot="phone-field-br-kind"
      data-kind={label.kind}
      data-state={presence}
      className={cn(
        "h-[22px] shrink-0 gap-1 rounded-full border-0 bg-muted px-2 py-0 text-[11px] font-medium text-muted-foreground",
        "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-96 data-[state=open]:duration-180 data-[state=open]:ease-out-quint data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-96 data-[state=closed]:duration-150 data-[state=closed]:ease-out motion-reduce:animate-none data-[state=closed]:motion-reduce:hidden",
        className,
      )}
      {...props}
    >
      {kindLabels[label.kind]}
      {label.state ? (
        <span className="text-subtle-foreground">
          <span aria-hidden="true">· </span>
          {label.state}
        </span>
      ) : null}
    </Badge>
  );
}

const messageClass =
  "mt-2 flex min-w-0 items-start gap-1.5 px-1 text-[12px] leading-4 [grid-area:message]";

export type PhoneFieldBrDescriptionProps = ComponentProps<"p">;

/** Help text under the field; it steps aside while an error shows in the same place. */
export function PhoneFieldBrDescription({ className, ...props }: PhoneFieldBrDescriptionProps) {
  const context = usePhoneFieldBr("PhoneFieldBrDescription");
  const { describe, showError } = context;
  useLayoutEffect(() => describe("description"), [describe]);
  return (
    <p
      data-slot="phone-field-br-description"
      aria-hidden={showError || undefined}
      className={cn(
        messageClass,
        "text-subtle-foreground transition-opacity duration-120 ease-out motion-reduce:transition-none",
        showError && "opacity-0",
        className,
      )}
      {...props}
      id={context.ids.description}
    />
  );
}

function defaultError(validation: PhoneBrValidation, ddd: string) {
  switch (validation.error) {
    case "ddd":
      return `O DDD ${ddd} não existe. Confira o código de área.`;
    case "first-digit":
      return "Celulares começam com 9, e fixos, com 2 a 5.";
    case "too-long":
      return "Telefone fixo tem 8 dígitos depois do DDD.";
    case "incomplete":
      if (ddd.length === 2 && validation.kind === "mobile") {
        return "Celular tem 9 dígitos depois do DDD.";
      }
      if (ddd.length === 2 && validation.kind === "landline") {
        return "Telefone fixo tem 8 dígitos depois do DDD.";
      }
      return "Digite o telefone com DDD.";
    case "empty":
      return "Informe um telefone com DDD.";
    default:
      return "Confira o número de telefone.";
  }
}

export type PhoneFieldBrErrorProps = ComponentProps<"p">;

/**
 * An inline alert that names what is wrong: an unknown DDD, a wrong first digit, or a
 * missing digit after blur. Children replace the default copy. It fades out when fixed.
 */
export function PhoneFieldBrError({ children, className, ...props }: PhoneFieldBrErrorProps) {
  const context = usePhoneFieldBr("PhoneFieldBrError");
  const { describe, showError } = context;
  const { present, state } = usePresence(showError);
  const message = useLast(
    children ?? defaultError(context.validation, context.parts.ddd),
    showError,
  );
  useLayoutEffect(() => (showError ? describe("error") : undefined), [showError, describe]);
  if (!present) return null;
  return (
    <p
      data-slot="phone-field-br-error"
      data-state={state}
      className={cn(
        messageClass,
        "text-destructive-ink",
        "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-top-1 data-[state=open]:duration-200 data-[state=open]:ease-out-quint data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:duration-150 data-[state=closed]:ease-out motion-reduce:animate-none data-[state=closed]:motion-reduce:hidden",
        className,
      )}
      {...props}
      id={context.ids.error}
      role={showError ? "alert" : undefined}
    >
      <CircleAlert className="mt-px size-3.5 shrink-0" strokeWidth={1.9} aria-hidden="true" />
      <span className="min-w-0 flex-1">{message}</span>
    </p>
  );
}
