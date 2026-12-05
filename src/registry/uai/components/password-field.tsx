"use client";

import { cva } from "class-variance-authority";
import { Check, Circle, Eye, EyeOff, TriangleAlert } from "lucide-react";
import {
  type ComponentProps,
  createContext,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  type RefObject,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Toggle } from "@/components/ui/toggle";
import { cn } from "@/lib/uai-utils";

export const PASSWORD_FIELD_VARIANTS = ["stacked", "inline", "compact"] as const;
export type PasswordFieldVariant = (typeof PASSWORD_FIELD_VARIANTS)[number];

/** Default words for strength scores 0–4. Pass `labels` to translate them. */
export const PASSWORD_FIELD_STRENGTH_LABELS = [
  "Too weak",
  "Weak",
  "Fair",
  "Good",
  "Strong",
] as const;

export type PasswordFieldProps = Omit<ComponentProps<"div">, "defaultValue" | "onChange"> & {
  variant?: PasswordFieldVariant;
  inputId?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  revealed?: boolean;
  defaultRevealed?: boolean;
  onRevealedChange?: (revealed: boolean) => void;
  required?: boolean;
  invalid?: boolean;
  disabled?: boolean;
};

/** Parts that describe the input, in the order a screen reader reads them. */
const DESCRIBED_PARTS = ["description", "error", "caps-lock", "strength", "requirements"] as const;
type DescribedPart = (typeof DESCRIBED_PARTS)[number];

type PasswordFieldContextValue = {
  id: string;
  variant: PasswordFieldVariant;
  value: string;
  change: (value: string) => void;
  revealed: boolean;
  setRevealed: (revealed: boolean) => void;
  required: boolean;
  invalid: boolean;
  disabled: boolean;
  capsLock: boolean;
  setCapsLock: (on: boolean) => void;
  inputRef: RefObject<HTMLInputElement | null>;
  describedBy: string | undefined;
  describe: (part: DescribedPart) => () => void;
  /** Requirement progress; `firstUnmet` is the key of the next rule to meet. */
  progress: { met: number; total: number; firstUnmet: string | undefined };
  setRule: (key: string, met: boolean | null) => void;
  score: number | null;
  setScore: (score: number | null) => void;
  announce: (message: string) => void;
};

const PasswordFieldContext = createContext<PasswordFieldContextValue | null>(null);

function usePasswordField(name: string) {
  const context = useContext(PasswordFieldContext);
  if (!context) throw new Error(`${name} must be used within PasswordField`);
  return context;
}

/** Keeps an element mounted for its 150ms exit, then lets it go. */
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

/** Enter and exit for parts that come and go; reduced motion swaps them instantly. */
const PRESENCE_RISE =
  "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-top-1 data-[state=open]:duration-200 data-[state=open]:ease-out-quint data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:duration-150 data-[state=closed]:ease-out motion-reduce:animate-none data-[state=closed]:motion-reduce:hidden";
const PRESENCE_POP =
  "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-96 data-[state=open]:duration-200 data-[state=open]:ease-out-quint data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-96 data-[state=closed]:duration-150 data-[state=closed]:ease-out motion-reduce:animate-none data-[state=closed]:motion-reduce:hidden";

/** Inline and compact put strength and requirements on one status line under the field. */
const STATUS_LINE =
  "[&>[data-slot=password-field-requirements]]:min-w-0 [&>[data-slot=password-field-requirements]]:flex-1 [&>[data-slot=password-field-requirements]]:basis-0 [&>[data-slot=password-field-strength]]:shrink-0 [&>[data-slot=password-field-strength]]:basis-auto";

const passwordFieldVariants = cva(
  "flex min-w-0 flex-wrap text-[13px]/[18px] text-foreground [&>*]:basis-full",
  {
    variants: {
      variant: {
        stacked: "gap-x-3 gap-y-1.5",
        inline: [STATUS_LINE, "gap-x-3 gap-y-1.5"],
        compact: [STATUS_LINE, "gap-x-2.5 gap-y-1"],
      },
    },
  },
);

export function PasswordField({
  variant = "stacked",
  inputId,
  value,
  defaultValue = "",
  onValueChange,
  revealed: revealedProp,
  defaultRevealed = false,
  onRevealedChange,
  required = false,
  invalid = false,
  disabled = false,
  className,
  children,
  ...props
}: PasswordFieldProps) {
  const generatedId = useId();
  const id = inputId ?? generatedId;
  const [internalValue, setInternalValue] = useState(defaultValue);
  const [internalRevealed, setInternalRevealed] = useState(defaultRevealed);
  const [capsLock, setCapsLock] = useState(false);
  const [described, setDescribed] = useState<ReadonlySet<DescribedPart>>(new Set());
  const [rules, setRules] = useState<ReadonlyMap<string, boolean>>(new Map());
  const [score, setScore] = useState<number | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const currentValue = value ?? internalValue;
  const revealed = revealedProp ?? internalRevealed;

  const change = useCallback(
    (next: string) => {
      if (value === undefined) setInternalValue(next);
      onValueChange?.(next);
    },
    [value, onValueChange],
  );
  const setRevealed = useCallback(
    (next: boolean) => {
      if (revealedProp === undefined) setInternalRevealed(next);
      onRevealedChange?.(next);
    },
    [revealedProp, onRevealedChange],
  );
  const describe = useCallback((part: DescribedPart) => {
    setDescribed((current) => new Set(current).add(part));
    return () =>
      setDescribed((current) => {
        const next = new Set(current);
        next.delete(part);
        return next;
      });
  }, []);
  const setRule = useCallback((key: string, met: boolean | null) => {
    setRules((current) => {
      if (met === null) {
        if (!current.has(key)) return current;
        const next = new Map(current);
        next.delete(key);
        return next;
      }
      if (current.get(key) === met) return current;
      return new Map(current).set(key, met);
    });
  }, []);
  const announce = useCallback((message: string) => setAnnouncement(message), []);

  const progress = useMemo(() => {
    const entries = [...rules.entries()];
    return {
      met: entries.filter(([, isMet]) => isMet).length,
      total: entries.length,
      firstUnmet: entries.find(([, isMet]) => !isMet)?.[0],
    };
  }, [rules]);

  const describedBy =
    DESCRIBED_PARTS.filter((part) => described.has(part))
      .map((part) => `${id}-${part}`)
      .join(" ") || undefined;

  const context: PasswordFieldContextValue = {
    id,
    variant,
    value: currentValue,
    change,
    revealed,
    setRevealed,
    required,
    invalid,
    disabled,
    capsLock: capsLock && !disabled,
    setCapsLock,
    inputRef,
    describedBy,
    describe,
    progress,
    setRule,
    score,
    setScore,
    announce,
  };

  return (
    <PasswordFieldContext.Provider value={context}>
      <div
        data-slot="password-field"
        data-variant={variant}
        data-invalid={invalid || undefined}
        data-disabled={disabled || undefined}
        data-complete={(progress.total > 0 && progress.met === progress.total) || undefined}
        className={cn(passwordFieldVariants({ variant }), className)}
        {...props}
      >
        {children}
        <span data-slot="password-field-announcer" role="status" className="sr-only">
          {announcement}
        </span>
      </div>
    </PasswordFieldContext.Provider>
  );
}

export type PasswordFieldLabelProps = ComponentProps<"label"> & {
  /** Appended when the root is `required`. */
  requiredLabel?: ReactNode;
};

export function PasswordFieldLabel({
  requiredLabel = "(required)",
  className,
  children,
  ...props
}: PasswordFieldLabelProps) {
  const context = usePasswordField("PasswordFieldLabel");
  return (
    <Label
      data-slot="password-field-label"
      className={cn(
        "block font-medium leading-[18px] select-auto",
        context.variant === "compact" ? "text-[12.5px]" : "text-[13px]",
        className,
      )}
      {...props}
      htmlFor={context.id}
    >
      {children}
      {context.required && (
        <span className="text-[12px] font-normal text-subtle-foreground"> {requiredLabel}</span>
      )}
    </Label>
  );
}

const controlVariants = cva(
  [
    "relative flex min-w-0 items-center border bg-background text-foreground dark:bg-background",
    "transition-[border-color,box-shadow] duration-120 ease-out motion-reduce:transition-none",
    "hover:not-data-disabled:not-focus-within:border-border-strong",
    "focus-within:border-border-strong focus-within:ring-3 focus-within:ring-primary/24",
    "data-invalid:border-destructive/70 data-invalid:focus-within:border-destructive data-invalid:focus-within:ring-destructive/22",
    "data-disabled:cursor-not-allowed data-disabled:opacity-55",
  ],
  {
    variants: {
      variant: {
        stacked: "rounded-[10px] border-border pr-1",
        inline: "overflow-hidden rounded-[10px] border-border pr-1",
        compact: "rounded-lg border-border pr-1",
      },
    },
  },
);

/** The field frame: wraps the input and the reveal toggle. */
export function PasswordFieldControl({ className, children, ...props }: ComponentProps<"div">) {
  const context = usePasswordField("PasswordFieldControl");
  const showMeter = context.variant === "inline" && context.score !== null;
  const level = strengthLevel(context.score ?? 0, context.value);
  return (
    <div
      data-slot="password-field-control"
      data-invalid={context.invalid || undefined}
      data-disabled={context.disabled || undefined}
      className={cn(controlVariants({ variant: context.variant }), className)}
      {...props}
    >
      {children}
      {showMeter && (
        <span
          aria-hidden="true"
          data-slot="password-field-control-meter"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-0.75 bg-border"
        >
          <span
            className={cn(
              "absolute inset-0 origin-left transition-[scale,background-color] duration-200 ease-out-quint motion-reduce:transition-none",
              STRENGTH_FILL[level.tone],
            )}
            style={{ scale: `${level.filled / 4} 1` }}
          />
        </span>
      )}
    </div>
  );
}

export type PasswordFieldInputProps = Omit<
  ComponentProps<"input">,
  "value" | "defaultValue" | "id" | "type" | "disabled" | "required"
> & { ref?: Ref<HTMLInputElement> };

export function PasswordFieldInput({
  className,
  ref,
  onChange,
  onKeyDown,
  onKeyUp,
  onBlur,
  "aria-describedby": ariaDescribedby,
  ...props
}: PasswordFieldInputProps) {
  const context = usePasswordField("PasswordFieldInput");
  const { inputRef } = context;
  const compact = context.variant === "compact";
  const setRefs = useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [inputRef, ref],
  );
  const readCapsLock = (event: KeyboardEvent<HTMLInputElement>) =>
    context.setCapsLock(event.getModifierState("CapsLock"));
  return (
    <Input
      data-slot="password-field-input"
      autoComplete="new-password"
      autoCapitalize="none"
      autoCorrect="off"
      spellCheck={false}
      className={cn(
        "h-auto min-w-0 flex-1 rounded-[inherit] border-0 bg-transparent text-foreground shadow-none dark:bg-transparent",
        "placeholder:text-subtle-foreground disabled:opacity-100",
        "focus-visible:ring-0 aria-invalid:ring-0 dark:aria-invalid:ring-0",
        compact
          ? "px-2.5 py-1.5 text-[12.5px]/[18px] md:text-[12.5px]/[18px]"
          : "px-3 py-2.25 text-[13px]/[18px] md:text-[13px]/[18px]",
        className,
      )}
      {...props}
      ref={setRefs}
      id={context.id}
      type={context.revealed ? "text" : "password"}
      value={context.value}
      disabled={context.disabled}
      aria-required={context.required || undefined}
      aria-invalid={context.invalid || undefined}
      aria-describedby={
        [ariaDescribedby, context.describedBy].filter(Boolean).join(" ") || undefined
      }
      onChange={(event) => {
        onChange?.(event);
        if (!event.defaultPrevented) context.change(event.target.value);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        readCapsLock(event);
      }}
      onKeyUp={(event) => {
        onKeyUp?.(event);
        readCapsLock(event);
      }}
      onBlur={(event) => {
        onBlur?.(event);
        context.setCapsLock(false);
      }}
    />
  );
}

export type PasswordFieldRevealProps = Omit<
  ComponentProps<typeof Toggle>,
  "pressed" | "defaultPressed" | "onPressedChange"
> & {
  /** Accessible name. It stays the same; `aria-pressed` carries the state. */
  label?: string;
};

export function PasswordFieldReveal({
  label = "Show password",
  className,
  children,
  onMouseDown,
  ...props
}: PasswordFieldRevealProps) {
  const context = usePasswordField("PasswordFieldReveal");
  const selection = useRef<[number, number] | null>(null);
  const compact = context.variant === "compact";
  const { inputRef, revealed } = context;

  // Switching the input type resets the caret in some browsers; put it back.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the type flips.
  useLayoutEffect(() => {
    const input = inputRef.current;
    const saved = selection.current;
    selection.current = null;
    if (input && saved && document.activeElement === input) input.setSelectionRange(...saved);
  }, [revealed, inputRef]);

  return (
    <Toggle
      type="button"
      data-slot="password-field-reveal"
      aria-label={label}
      className={cn(
        "relative shrink-0 rounded-full p-0 text-muted-foreground",
        "transition-[color,background-color,scale] duration-120 ease-out motion-reduce:transition-none",
        "hover:bg-accent hover:text-foreground active:not-disabled:scale-[0.94] motion-reduce:active:scale-100",
        "aria-pressed:bg-transparent aria-pressed:text-foreground aria-pressed:hover:bg-accent",
        "focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-solid focus-visible:outline-ring",
        "disabled:cursor-not-allowed [&_svg]:stroke-[1.75] [&_svg:not([class*='size-'])]:size-auto",
        compact ? "size-6 min-w-6" : "size-7 min-w-7",
        className,
      )}
      {...props}
      disabled={context.disabled || props.disabled}
      pressed={revealed}
      onPressedChange={(next) => {
        const input = inputRef.current;
        if (input && document.activeElement === input)
          selection.current = [input.selectionStart ?? 0, input.selectionEnd ?? 0];
        context.setRevealed(next);
      }}
      onMouseDown={(event) => {
        onMouseDown?.(event);
        // Keep focus and the caret in the input when the toggle is clicked.
        if (document.activeElement === inputRef.current) event.preventDefault();
      }}
    >
      {children ??
        (revealed ? (
          <EyeOff
            key="hide"
            className="size-3.5 animate-in fade-in-0 zoom-in-50 blur-in-[2px] duration-200 ease-out-quint motion-reduce:animate-none"
            aria-hidden="true"
          />
        ) : (
          <Eye
            key="show"
            className="size-3.5 animate-in fade-in-0 zoom-in-50 blur-in-[2px] duration-200 ease-out-quint motion-reduce:animate-none"
            aria-hidden="true"
          />
        ))}
    </Toggle>
  );
}

export type PasswordFieldCapsLockProps = ComponentProps<"p">;

/** Shows while the input has focus and Caps Lock is on. Children replace the message. */
export function PasswordFieldCapsLock({
  className,
  children = "Caps Lock is on",
  ...props
}: PasswordFieldCapsLockProps) {
  const context = usePasswordField("PasswordFieldCapsLock");
  const { present, state } = usePresence(context.capsLock);
  const { describe, announce } = context;
  const messageRef = useRef<HTMLSpanElement>(null);

  useEffect(
    () => (context.capsLock ? describe("caps-lock") : undefined),
    [context.capsLock, describe],
  );
  useEffect(() => {
    if (context.capsLock) announce(messageRef.current?.textContent ?? "");
  }, [context.capsLock, announce]);

  if (!present) return null;
  return (
    <p
      data-slot="password-field-caps-lock"
      data-state={state}
      className={cn(
        "m-0 flex items-center gap-1.5 text-xs/4 text-warning-ink",
        PRESENCE_RISE,
        className,
      )}
      {...props}
      id={`${context.id}-caps-lock`}
    >
      <TriangleAlert className="size-3.5 shrink-0 stroke-[1.75]" aria-hidden="true" />
      <span ref={messageRef}>{children}</span>
    </p>
  );
}

type StrengthTone = "empty" | "danger" | "warning" | "success";
const STRENGTH_FILL: Record<StrengthTone, string> = {
  empty: "bg-transparent",
  danger: "bg-destructive",
  warning: "bg-warning",
  success: "bg-success",
};
const STRENGTH_INK: Record<StrengthTone, string> = {
  empty: "text-subtle-foreground",
  danger: "text-destructive-ink",
  warning: "text-warning-ink",
  success: "text-success-ink",
};

function strengthLevel(score: number, value: string) {
  const clamped = Math.max(0, Math.min(4, Math.round(score)));
  if (!value) return { score: 0, filled: 0, tone: "empty" as const };
  const tone: StrengthTone = clamped <= 1 ? "danger" : clamped === 2 ? "warning" : "success";
  return { score: clamped, filled: Math.max(clamped, 1), tone };
}

export type PasswordFieldStrengthProps = Omit<ComponentProps<"div">, "children"> & {
  /**
   * A 0–4 score from your estimator (for example zxcvbn). Without it, the score is the
   * share of requirements met.
   */
  score?: number;
  /** Words for scores 0–4. */
  labels?: readonly [string, string, string, string, string];
  /** Visible caption and accessible name of the meter. */
  label?: string;
  /** Read by assistive technology while the field is empty. */
  emptyLabel?: string;
};

export function PasswordFieldStrength({
  score: scoreProp,
  labels = PASSWORD_FIELD_STRENGTH_LABELS,
  label = "Strength",
  emptyLabel = "No password yet",
  className,
  ...props
}: PasswordFieldStrengthProps) {
  const context = usePasswordField("PasswordFieldStrength");
  const { describe, setScore, progress, variant, value } = context;
  const derived = progress.total > 0 ? (progress.met / progress.total) * 4 : 0;
  const level = strengthLevel(scoreProp ?? derived, value);
  const word = value ? labels[level.score] : "";

  useEffect(() => describe("strength"), [describe]);
  useEffect(() => {
    setScore(level.score);
  }, [level.score, setScore]);
  useEffect(() => () => setScore(null), [setScore]);

  const meter = {
    role: "meter",
    "aria-label": label,
    "aria-valuemin": 0,
    "aria-valuemax": 4,
    "aria-valuenow": level.score,
    "aria-valuetext": word || emptyLabel,
  } as const;

  const wordNode = (
    <span
      key={word || "empty"}
      aria-hidden="true"
      className={cn(
        "font-medium tabular-nums",
        STRENGTH_INK[level.tone],
        word &&
          "animate-in fade-in-0 slide-in-from-bottom-[3px] duration-200 ease-out-quint motion-reduce:animate-none",
      )}
    >
      {word}
    </span>
  );

  if (variant === "stacked") {
    return (
      <div
        data-slot="password-field-strength"
        data-score={level.score}
        className={cn("grid gap-1.5", className)}
        {...props}
        {...meter}
        id={`${context.id}-strength`}
      >
        <span aria-hidden="true" className="grid grid-cols-4 gap-1">
          {[1, 2, 3, 4].map((segment) => (
            <span key={segment} className="h-1 overflow-hidden rounded-full bg-border">
              <span
                className={cn(
                  "block h-full origin-left rounded-full transition-[scale,background-color] duration-200 ease-out-quint motion-reduce:transition-none",
                  STRENGTH_FILL[level.tone],
                  segment > level.filled && "scale-x-0",
                )}
              />
            </span>
          ))}
        </span>
        <span aria-hidden="true" className="flex min-h-4 items-center justify-between text-xs/4">
          <span className="text-muted-foreground">{label}</span>
          {wordNode}
        </span>
      </div>
    );
  }

  // Inline draws its bar along the field's bottom edge; compact keeps four dots.
  return (
    <div
      data-slot="password-field-strength"
      data-score={level.score}
      className={cn("flex min-h-4 items-center gap-1.5 text-xs/4", className)}
      {...props}
      {...meter}
      id={`${context.id}-strength`}
    >
      {variant === "compact" && (
        <span aria-hidden="true" className="flex gap-0.75">
          {[1, 2, 3, 4].map((segment) => (
            <span
              key={segment}
              className={cn(
                "size-1.5 rounded-full transition-colors duration-200 ease-out-quint motion-reduce:transition-none",
                segment <= level.filled ? STRENGTH_FILL[level.tone] : "bg-border-strong",
              )}
            />
          ))}
        </span>
      )}
      {word ? wordNode : <span className="text-subtle-foreground">{label}</span>}
    </div>
  );
}

export type PasswordFieldRequirementsProps = ComponentProps<"div"> & {
  /** Accessible name of the checklist. */
  label?: string;
  /** Status copy, shown in inline and announced after typing pauses. */
  summary?: (met: number, total: number) => string;
  /** Shown in inline and compact, and announced, once every requirement is met. */
  completeLabel?: string;
  /** Prefixes read before each requirement. */
  metLabel?: string;
  unmetLabel?: string;
  /** How long typing must pause before the summary is announced, in ms. */
  announceDelay?: number;
};

type RequirementsContextValue = {
  firstUnmet: string | undefined;
  metLabel: string;
  unmetLabel: string;
};
const RequirementsContext = createContext<RequirementsContextValue | null>(null);

const defaultSummary = (met: number, total: number) => `${met} of ${total} requirements met`;

export function PasswordFieldRequirements({
  label = "Password requirements",
  summary = defaultSummary,
  completeLabel = "All requirements met",
  metLabel = "Met:",
  unmetLabel = "Not met:",
  announceDelay = 900,
  className,
  children,
  ...props
}: PasswordFieldRequirementsProps) {
  const context = usePasswordField("PasswordFieldRequirements");
  const { describe, announce, progress, variant, value } = context;
  const { met, total, firstUnmet } = progress;
  const complete = total > 0 && met === total;
  const status = complete ? completeLabel : summary(met, total);
  const lastAnnounced = useRef<string | null>(null);
  const { present: completePresent, state: completeState } = usePresence(
    complete && variant !== "stacked",
  );

  useEffect(() => describe("requirements"), [describe]);

  // Announce politely once typing pauses (each keystroke restarts the wait), and only
  // when the status differs from the last one announced.
  // biome-ignore lint/correctness/useExhaustiveDependencies: `value` restarts the wait.
  useEffect(() => {
    if (lastAnnounced.current === null) {
      lastAnnounced.current = status;
      return;
    }
    const timer = window.setTimeout(() => {
      if (lastAnnounced.current === status) return;
      lastAnnounced.current = status;
      announce(status);
    }, announceDelay);
    return () => window.clearTimeout(timer);
  }, [status, value, announceDelay, announce]);

  const requirements = useMemo(
    () => ({ firstUnmet, metLabel, unmetLabel }),
    [firstUnmet, metLabel, unmetLabel],
  );

  return (
    <RequirementsContext.Provider value={requirements}>
      <div
        data-slot="password-field-requirements"
        data-complete={complete || undefined}
        className={cn(
          "@container min-w-0 text-xs/4",
          variant === "inline" && "flex items-center gap-1.5",
          className,
        )}
        {...props}
        id={`${context.id}-requirements`}
      >
        {variant === "inline" && (
          <span
            className={cn("shrink-0 tabular-nums", complete ? "sr-only" : "text-muted-foreground")}
          >
            {summary(met, total)}
          </span>
        )}
        {variant === "stacked" ? (
          <ul aria-label={label} className="m-0 grid list-none gap-1 p-0 @[360px]:grid-cols-2">
            {children}
          </ul>
        ) : (
          // One cell: the next unmet requirement and the complete line swap in place.
          <div
            className={cn(
              "grid min-w-0 flex-1 *:col-start-1 *:row-start-1",
              variant === "compact" ? "justify-items-end" : "justify-items-start",
            )}
          >
            <ul
              aria-label={label}
              className={cn(
                "m-0 grid w-full min-w-0 list-none p-0 *:col-start-1 *:row-start-1",
                variant === "compact" ? "justify-items-end" : "justify-items-start",
              )}
            >
              {children}
            </ul>
            {completePresent && (
              <span
                aria-hidden="true"
                data-state={completeState}
                className={cn("flex items-center gap-1 text-success-ink", PRESENCE_POP)}
              >
                <Check className="size-3.5 shrink-0 stroke-2" aria-hidden="true" />
                {completeLabel}
              </span>
            )}
          </div>
        )}
      </div>
    </RequirementsContext.Provider>
  );
}

export type PasswordFieldRequirementProps = ComponentProps<"li"> & {
  /** Checked against the current value. */
  test?: (value: string) => boolean;
  /** Overrides `test`, for rules checked elsewhere (for example a breach lookup). */
  met?: boolean;
};

export function PasswordFieldRequirement({
  test,
  met: metProp,
  className,
  children,
  ...props
}: PasswordFieldRequirementProps) {
  const context = usePasswordField("PasswordFieldRequirement");
  const requirements = useContext(RequirementsContext);
  if (!requirements)
    throw new Error("PasswordFieldRequirement must be used within PasswordFieldRequirements");
  const key = useId();
  const { setRule, variant, value } = context;
  const met = metProp ?? (test ? test(value) : false);
  // Inline and compact show only the next unmet requirement.
  const shown = variant === "stacked" || requirements.firstUnmet === key;
  const { present, state } = usePresence(shown);

  useEffect(() => {
    setRule(key, met);
  }, [key, met, setRule]);
  useEffect(() => () => setRule(key, null), [key, setRule]);

  const Icon = met ? Check : Circle;
  return (
    <li
      data-slot="password-field-requirement"
      data-met={met || undefined}
      data-state={variant === "stacked" ? undefined : state}
      hidden={!present}
      className={cn(
        "flex min-w-0 max-w-full items-start gap-1.5 transition-colors duration-120 ease-out motion-reduce:transition-none",
        variant === "stacked" && (met ? "text-muted-foreground" : "text-subtle-foreground"),
        variant === "inline" &&
          "items-center rounded-[6px] bg-muted px-1.5 py-0.5 text-[11.5px]/4 text-foreground",
        variant === "compact" && "items-center text-muted-foreground",
        variant !== "stacked" && PRESENCE_POP,
        className,
      )}
      {...props}
    >
      <Icon
        key={met ? "met" : "unmet"}
        className={cn(
          "size-3 shrink-0",
          variant === "stacked" && "mt-0.5",
          met
            ? "stroke-[2.25] text-success-ink animate-in fade-in-0 zoom-in-50 blur-in-[2px] duration-200 ease-out-quint motion-reduce:animate-none"
            : "stroke-[1.75] text-subtle-foreground",
        )}
        aria-hidden="true"
      />
      <span className="sr-only">{met ? requirements.metLabel : requirements.unmetLabel} </span>
      <span className={cn("min-w-0", variant === "stacked" ? "wrap-anywhere" : "truncate")}>
        {children}
      </span>
    </li>
  );
}

export type PasswordFieldDescriptionProps = ComponentProps<"p">;

export function PasswordFieldDescription({ className, ...props }: PasswordFieldDescriptionProps) {
  const context = usePasswordField("PasswordFieldDescription");
  const { describe } = context;
  useEffect(() => describe("description"), [describe]);
  return (
    <p
      data-slot="password-field-description"
      className={cn("m-0 text-xs/4 text-muted-foreground", className)}
      {...props}
      id={`${context.id}-description`}
    />
  );
}

export type PasswordFieldErrorProps = ComponentProps<"p">;

/** Shown while the root is `invalid`, with a short exit when it clears. */
export function PasswordFieldError({ className, children, ...props }: PasswordFieldErrorProps) {
  const context = usePasswordField("PasswordFieldError");
  const { describe, invalid } = context;
  const { present, state } = usePresence(invalid);

  useEffect(() => (invalid ? describe("error") : undefined), [invalid, describe]);

  if (!present) return null;
  return (
    <p
      role={invalid ? "alert" : undefined}
      data-slot="password-field-error"
      data-state={state}
      className={cn("m-0 text-xs/4 text-destructive-ink", PRESENCE_RISE, className)}
      {...props}
      id={`${context.id}-error`}
    >
      {children}
    </p>
  );
}
