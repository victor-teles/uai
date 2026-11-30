"use client";

import { cva } from "class-variance-authority";
import { Check } from "lucide-react";
import {
  type ComponentProps,
  type CSSProperties,
  createContext,
  type Dispatch,
  type ReactNode,
  type RefObject,
  type SetStateAction,
  useCallback,
  useContext,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/uai-utils";

export const CODE_FIELD_VARIANTS = ["cells", "segmented", "compact"] as const;
export type CodeFieldVariant = (typeof CODE_FIELD_VARIANTS)[number];
export type CodeFieldPattern = "digits" | "alphanumeric";

export type CodeFieldProps = Omit<ComponentProps<"div">, "defaultValue" | "onChange"> & {
  variant?: CodeFieldVariant;
  /** Number of characters in the code. */
  length?: number;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Called once the last character is entered, typed, pasted, or autofilled. */
  onComplete?: (value: string) => void;
  /** Digits only (the default), or letters and digits. Letters are uppercased. */
  pattern?: CodeFieldPattern;
  inputId?: string;
  invalid?: boolean;
  /** The code is being checked: the field is read-only, keeps focus, and sets `aria-busy`. */
  busy?: boolean;
  /** The code was accepted: the field is read-only and tinted success. */
  success?: boolean;
  disabled?: boolean;
};

type Selection = readonly [start: number, end: number];
type CodeFieldContext = {
  id: string;
  variant: CodeFieldVariant;
  length: number;
  code: string;
  pattern: CodeFieldPattern;
  invalid: boolean;
  busy: boolean;
  success: boolean;
  disabled: boolean;
  focused: boolean;
  selection: Selection;
  input: RefObject<HTMLInputElement | null>;
  change: (next: string) => void;
  setFocused: (focused: boolean) => void;
  setSelection: Dispatch<SetStateAction<Selection>>;
};
const Context = createContext<CodeFieldContext | null>(null);
function useCodeField(part: string) {
  const context = useContext(Context);
  if (!context) throw new Error(`${part} must be used within CodeField`);
  return context;
}

const toneOf = (context: CodeFieldContext) =>
  context.success ? "success" : context.busy ? "busy" : context.invalid ? "invalid" : "idle";

const sanitize = (text: string, pattern: CodeFieldPattern) =>
  pattern === "digits" ? text.replace(/\D/g, "") : text.replace(/[^0-9a-z]/gi, "").toUpperCase();

const codeFieldVariants = cva("grid w-fit max-w-full min-w-0 text-[13px]/[18px] text-foreground", {
  variants: {
    variant: {
      cells: "gap-2",
      segmented: "gap-2",
      compact: "gap-1.5",
    },
  },
});

const codeFieldControlVariants = cva(
  "relative flex w-fit max-w-full min-w-0 items-center rounded-[14px] outline-offset-4 data-focus-visible:outline-2 data-focus-visible:outline-solid data-focus-visible:outline-ring/45",
  {
    variants: {
      variant: {
        cells: "gap-3",
        segmented: "gap-2",
        compact: "gap-1.5 rounded-[12px]",
      },
    },
  },
);

const codeFieldGroupVariants = cva(
  "flex min-w-0 transition-[border-color,background-color] duration-120 ease-out motion-reduce:transition-none",
  {
    variants: {
      variant: {
        cells: "gap-2",
        segmented: "overflow-hidden rounded-[10px] border border-border bg-background",
        compact: "gap-0.5 rounded-lg border border-border bg-background p-0.5",
      },
      tone: {
        idle: "",
        invalid: "",
        busy: "",
        success: "",
      },
    },
    compoundVariants: [
      {
        variant: ["segmented", "compact"],
        tone: "idle",
        className: "has-[[data-active]]:border-border-strong",
      },
      {
        variant: ["segmented", "compact"],
        tone: "invalid",
        className: "border-destructive/70 bg-destructive/6",
      },
      { variant: ["segmented", "compact"], tone: "busy", className: "border-transparent bg-muted" },
      {
        variant: ["segmented", "compact"],
        tone: "success",
        className: "border-success/45 bg-success/10 duration-200",
      },
    ],
  },
);

const codeFieldCellVariants = cva(
  [
    "relative flex min-w-0 shrink items-center justify-center font-medium text-foreground tabular-nums select-none",
    "transition-[border-color,background-color,color,box-shadow] duration-120 ease-out motion-reduce:transition-none",
  ],
  {
    variants: {
      variant: {
        cells: "h-12 w-11 rounded-[10px] border border-border bg-background text-[20px]/7",
        segmented:
          "h-12 w-11 border-l border-border text-[20px]/7 first:rounded-l-[9px] first:border-l-0 last:rounded-r-[9px]",
        compact: "size-7 rounded-md text-[15px]/5",
      },
      tone: {
        idle: "",
        invalid: "",
        busy: "text-muted-foreground",
        // The success wave steps 35ms per cell through `--i`; only this state carries a delay.
        success: "text-success-ink duration-200 [transition-delay:calc(var(--i)*35ms)]",
      },
      filled: { true: "", false: "" },
      active: { true: "", false: "" },
    },
    compoundVariants: [
      { variant: "cells", tone: "idle", filled: true, className: "border-border-strong" },
      {
        variant: "cells",
        tone: "idle",
        active: true,
        className: "border-primary ring-3 ring-primary/22",
      },
      {
        variant: "cells",
        tone: "invalid",
        className: "border-destructive/70 bg-destructive/6",
      },
      {
        variant: "cells",
        tone: "invalid",
        active: true,
        className: "border-destructive ring-3 ring-destructive/18",
      },
      { variant: "cells", tone: "busy", className: "border-transparent bg-muted" },
      { variant: "cells", tone: "success", className: "border-success/45 bg-success/10" },
      { variant: "segmented", tone: "invalid", className: "border-destructive/30" },
      { variant: "segmented", tone: "busy", className: "border-background" },
      { variant: "segmented", tone: "success", className: "border-success/25" },
      {
        variant: ["segmented", "compact"],
        tone: "idle",
        active: true,
        className: "bg-primary/8 inset-ring-2 inset-ring-primary",
      },
      {
        variant: ["segmented", "compact"],
        tone: "invalid",
        active: true,
        className: "inset-ring-2 inset-ring-destructive",
      },
    ],
  },
);

/** Owns the code, its selection, and the field state shared by every cell. */
export function CodeField({
  variant = "cells",
  length = 6,
  value,
  defaultValue = "",
  onValueChange,
  onComplete,
  pattern = "digits",
  inputId,
  invalid = false,
  busy = false,
  success = false,
  disabled = false,
  className,
  children,
  ...props
}: CodeFieldProps) {
  const generatedId = useId();
  const [internal, setInternal] = useState(defaultValue);
  const [focused, setFocused] = useState(false);
  const [selection, setSelection] = useState<Selection>([0, 0]);
  const input = useRef<HTMLInputElement | null>(null);
  const code = sanitize(value ?? internal, pattern).slice(0, length);
  const state = disabled
    ? "disabled"
    : success
      ? "success"
      : busy
        ? "busy"
        : invalid
          ? "invalid"
          : "idle";

  const change = (next: string) => {
    if (next === code) return;
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
    if (next.length === length) onComplete?.(next);
  };

  return (
    <Context.Provider
      value={{
        id: inputId ?? generatedId,
        variant,
        length,
        code,
        pattern,
        invalid,
        busy,
        success,
        disabled,
        focused,
        selection,
        input,
        change,
        setFocused,
        setSelection,
      }}
    >
      <div
        data-slot="code-field"
        data-variant={variant}
        className={cn(codeFieldVariants({ variant }), className)}
        {...props}
        data-state={state}
      >
        {children}
      </div>
    </Context.Provider>
  );
}

export function CodeFieldLabel({ className, ...props }: ComponentProps<"label">) {
  const context = useCodeField("CodeFieldLabel");
  return (
    <Label
      data-slot="code-field-label"
      className={cn(
        "block font-medium leading-[18px] select-auto",
        context.variant === "compact" ? "text-[12.5px]" : "text-[13px]",
        className,
      )}
      {...props}
      htmlFor={context.id}
    />
  );
}

export type CodeFieldControlProps = Omit<
  ComponentProps<"input">,
  "value" | "defaultValue" | "id" | "type" | "maxLength" | "disabled" | "readOnly" | "children"
> & {
  /** Classes for the visible row of cells; `className` styles the transparent input. */
  containerClassName?: string;
  children: ReactNode;
};

/**
 * One real input spread over the cells, so paste, SMS autofill (`one-time-code`), and
 * screen readers treat the code as a single field. Typing overwrites the active cell and
 * advances, Backspace steps back, and arrows and Home/End move between cells.
 */
export function CodeFieldControl({
  containerClassName,
  className,
  children,
  onChange,
  onPaste,
  onKeyDown,
  onSelect,
  onFocus,
  onBlur,
  onClick,
  ...props
}: CodeFieldControlProps) {
  const context = useCodeField("CodeFieldControl");
  const { id, length, code, pattern, input, variant, setSelection } = context;
  const locked = context.busy || context.success;
  const container = useRef<HTMLDivElement>(null);
  const pointer = useRef(false);
  const selectionRef = useRef<Selection>([0, 0]);
  const pending = useRef<Selection | null>(null);
  const [focusVisible, setFocusVisible] = useState(false);
  const [, rerender] = useState(0);

  /** Keeps one character selected inside the code, so typing overwrites it. */
  const sync = useCallback(() => {
    const node = input.current;
    if (!node || node.ownerDocument.activeElement !== node) return;
    let start = node.selectionStart ?? 0;
    let end = node.selectionEnd ?? start;
    const filled = node.value.length;
    if (start === end) {
      if (start < filled) end = start + 1;
      else if (filled >= length && length > 0) [start, end] = [length - 1, length];
      if (start !== node.selectionStart || end !== node.selectionEnd) {
        node.setSelectionRange(start, end);
      }
    }
    selectionRef.current = [start, end];
    setSelection((current) =>
      current[0] === start && current[1] === end ? current : [start, end],
    );
  }, [input, length, setSelection]);

  // Runs after every render so a caret request lands once React has written the new value.
  useLayoutEffect(() => {
    const node = input.current;
    if (!node || node.ownerDocument.activeElement !== node) return;
    const request = pending.current;
    pending.current = null;
    if (request) node.setSelectionRange(request[0], request[1]);
    sync();
  });

  const update = (next: string, caret: Selection) => {
    pending.current = caret;
    context.change(next);
    rerender((count) => count + 1);
  };

  const moveTo = (node: HTMLInputElement, index: number) => {
    const target = Math.max(0, Math.min(index, node.value.length));
    node.setSelectionRange(target, target);
    sync();
  };

  return (
    <div
      ref={container}
      data-slot="code-field-control"
      data-focus-visible={focusVisible ? "" : undefined}
      className={cn(
        codeFieldControlVariants({ variant }),
        // Replays on each failed attempt: the state passes through busy in between.
        context.invalid && !locked && "animate-shake motion-reduce:animate-none",
        context.disabled && "cursor-not-allowed opacity-55",
        containerClassName,
      )}
      onPointerDownCapture={() => {
        pointer.current = true;
      }}
    >
      {children}
      <Input
        ref={input}
        data-slot="code-field-input"
        className={cn(
          "absolute inset-0 z-10 m-0 h-full w-full min-w-0 cursor-text rounded-none border-0 bg-transparent p-0 text-base text-transparent caret-transparent shadow-none transition-none outline-none md:text-base dark:bg-transparent",
          "selection:bg-transparent selection:text-transparent focus-visible:border-0 focus-visible:ring-0 aria-invalid:ring-0 disabled:cursor-not-allowed",
          className,
        )}
        type="text"
        autoComplete="one-time-code"
        inputMode={pattern === "digits" ? "numeric" : "text"}
        pattern={pattern === "digits" ? "[0-9]*" : "[0-9A-Za-z]*"}
        autoCapitalize={pattern === "digits" ? "off" : "characters"}
        autoCorrect="off"
        spellCheck={false}
        {...props}
        id={id}
        value={code}
        maxLength={length}
        minLength={length}
        disabled={context.disabled}
        readOnly={locked}
        aria-invalid={(context.invalid && !locked) || undefined}
        aria-busy={context.busy || undefined}
        aria-describedby={`${id}-description ${id}-error ${id}-status`}
        onFocus={(event) => {
          onFocus?.(event);
          const node = event.currentTarget;
          const keyboard = !pointer.current;
          setFocusVisible(keyboard);
          pointer.current = false;
          context.setFocused(true);
          moveTo(node, node.value.length);
          // Tab focus selects the whole value once focus settles; start at the first empty cell.
          if (keyboard) {
            window.setTimeout(() => {
              const all = node.selectionStart === 0 && node.selectionEnd === node.value.length;
              if (node.ownerDocument.activeElement === node && all && node.value.length > 1) {
                moveTo(node, node.value.length);
              }
            }, 0);
          }
        }}
        onBlur={(event) => {
          onBlur?.(event);
          setFocusVisible(false);
          context.setFocused(false);
        }}
        onSelect={(event) => {
          onSelect?.(event);
          sync();
        }}
        onClick={(event) => {
          onClick?.(event);
          if (event.defaultPrevented) return;
          // The input's text is invisible, so place the caret by the cell under the pointer.
          const cells = [
            ...(container.current?.querySelectorAll<HTMLElement>("[data-slot=code-field-cell]") ??
              []),
          ];
          let nearest: { index: number; distance: number } | undefined;
          for (const cell of cells) {
            const box = cell.getBoundingClientRect();
            const distance = Math.abs(event.clientX - (box.left + box.width / 2));
            if (!nearest || distance < nearest.distance) {
              nearest = { index: Number(cell.dataset.index), distance };
            }
          }
          if (nearest) moveTo(event.currentTarget, nearest.index);
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.defaultPrevented) return;
          const node = event.currentTarget;
          selectionRef.current = [node.selectionStart ?? 0, node.selectionEnd ?? 0];
          if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
          const [start] = selectionRef.current;
          const target =
            event.key === "ArrowLeft"
              ? start - 1
              : event.key === "ArrowRight"
                ? start + 1
                : event.key === "Home"
                  ? 0
                  : event.key === "End"
                    ? code.length
                    : undefined;
          if (target === undefined) return;
          event.preventDefault();
          moveTo(node, target);
        }}
        onPaste={(event) => {
          onPaste?.(event);
          if (event.defaultPrevented) return;
          event.preventDefault();
          if (locked) return;
          const chars = sanitize(event.clipboardData.getData("text"), pattern);
          if (!chars) return;
          if (chars.length >= length) {
            update(chars.slice(0, length), [length, length]);
            return;
          }
          const [start, end] = selectionRef.current;
          const next = (
            code.slice(0, start) +
            chars +
            code.slice(Math.max(end, start + chars.length))
          ).slice(0, length);
          const caret = Math.min(start + chars.length, length);
          update(next, [caret, caret]);
        }}
        onChange={(event) => {
          onChange?.(event);
          if (event.defaultPrevented || locked) return;
          const node = event.currentTarget;
          const raw = node.value;
          const after = node.selectionEnd ?? raw.length;
          const [before, beforeEnd] = selectionRef.current;
          const inserted = raw.slice(Math.min(before, after), after);
          const chars = sanitize(inserted, pattern);
          // A rejected character (a letter in a digits field) leaves the code as it was.
          if (inserted && !chars) {
            update(code, [before, beforeEnd]);
            return;
          }
          // Autofill can land a whole code next to old characters; the new code wins.
          if (chars.length >= length) {
            update(chars.slice(0, length), [length, length]);
            return;
          }
          const caret = Math.min(sanitize(raw.slice(0, after), pattern).length, length);
          update(sanitize(raw, pattern).slice(0, length), [caret, caret]);
        }}
      />
    </div>
  );
}

/** A visual run of cells. Segmented and compact join a group into one strip. */
export function CodeFieldGroup({ className, ...props }: ComponentProps<"div">) {
  const context = useCodeField("CodeFieldGroup");
  const tone = toneOf(context);
  return (
    <div
      aria-hidden="true"
      data-slot="code-field-group"
      className={cn(codeFieldGroupVariants({ variant: context.variant, tone }), className)}
      {...props}
    />
  );
}

export type CodeFieldCellProps = Omit<ComponentProps<"div">, "children"> & {
  /** Position of the character this cell shows, from 0. */
  index: number;
};

/** Shows one character, the caret when it is the next cell to fill, or an empty slot. */
export function CodeFieldCell({ index, className, style, ...props }: CodeFieldCellProps) {
  const context = useCodeField("CodeFieldCell");
  const char = context.code[index] ?? "";
  const [start, end] = context.selection;
  const editable = !context.disabled && !context.busy && !context.success;
  const active =
    context.focused &&
    editable &&
    (start === end ? index === start : index >= start && index < end);
  const caret = active && !char;
  const tone = toneOf(context);
  return (
    <div
      data-slot="code-field-cell"
      data-index={index}
      data-filled={char ? "" : undefined}
      data-active={active ? "" : undefined}
      className={cn(
        codeFieldCellVariants({
          variant: context.variant,
          tone,
          filled: Boolean(char),
          active,
        }),
        className,
      )}
      {...props}
      // The success wave caps at the sixth cell (rubric S1).
      style={{ "--i": Math.min(index, 5), ...style } as CSSProperties}
    >
      {char ? (
        <span
          key={char}
          className="animate-in fade-in-0 zoom-in-96 duration-150 ease-out-quint motion-reduce:animate-none"
        >
          {char}
        </span>
      ) : caret ? (
        <span
          className={cn(
            "w-px rounded-full bg-foreground motion-safe:animate-pulse",
            context.variant === "compact" ? "h-4" : "h-5",
          )}
        />
      ) : context.variant === "compact" ? (
        <span className="size-1 rounded-full bg-border-strong" />
      ) : null}
    </div>
  );
}

/** A short rule between groups, such as the middle of a 3–3 code. */
export function CodeFieldSeparator({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      aria-hidden="true"
      data-slot="code-field-separator"
      className={cn("h-0.5 w-2.5 shrink-0 rounded-full bg-border-strong", className)}
      {...props}
    />
  );
}

export function CodeFieldDescription({ className, ...props }: ComponentProps<"p">) {
  const context = useCodeField("CodeFieldDescription");
  return (
    <p
      data-slot="code-field-description"
      className={cn("m-0 text-xs/4 text-pretty text-muted-foreground", className)}
      {...props}
      id={`${context.id}-description`}
    />
  );
}

/** Shown only while the field is invalid, and announced when it appears. */
export function CodeFieldError({ className, ...props }: ComponentProps<"p">) {
  const context = useCodeField("CodeFieldError");
  if (!context.invalid || context.busy || context.success) return null;
  return (
    <p
      role="alert"
      data-slot="code-field-error"
      className={cn(
        "m-0 text-xs/4 text-destructive-ink animate-in fade-in-0 slide-in-from-top-1 duration-200 ease-out-quint motion-reduce:animate-none",
        className,
      )}
      {...props}
      id={`${context.id}-error`}
    />
  );
}

/**
 * A polite live region for checking and success copy. It stays mounted so the change is
 * announced; render its text only while it applies. The text shimmers while busy and gains
 * a check once the code is accepted.
 */
export function CodeFieldStatus({ className, children, ...props }: ComponentProps<"p">) {
  const context = useCodeField("CodeFieldStatus");
  const hasContent = children !== undefined && children !== null && children !== false;
  return (
    <p
      role="status"
      aria-live="polite"
      data-slot="code-field-status"
      className={cn(
        "m-0 flex items-center gap-1.5 text-xs/4 text-muted-foreground empty:sr-only",
        context.success && "text-success-ink",
        className,
      )}
      {...props}
      id={`${context.id}-status`}
    >
      {hasContent && context.success && (
        <Check
          aria-hidden="true"
          strokeWidth={2.2}
          className="size-3.5 shrink-0 animate-in fade-in-0 zoom-in-50 duration-200 ease-out-quint motion-reduce:animate-none"
        />
      )}
      {hasContent &&
        (context.busy && !context.success ? (
          <span className="shimmer-text motion-reduce:text-muted-foreground">{children}</span>
        ) : (
          children
        ))}
    </p>
  );
}
