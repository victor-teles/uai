"use client";

import { cva } from "class-variance-authority";
import {
  type ComponentProps,
  createContext,
  type KeyboardEvent,
  type RefCallback,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";

import { Badge } from "@/components/ui/badge";
import { toggleVariants } from "@/components/ui/toggle";
import { cn } from "@/lib/uai-utils";

export const PAYMENT_METHOD_PICKER_VARIANTS = ["cards", "list", "tabs"] as const;

export type PaymentMethodPickerVariant = (typeof PAYMENT_METHOD_PICKER_VARIANTS)[number];

export function formatBrl(value: number) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
}

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** How long a closing panel keeps its content mounted: the `grid-template-rows` collapse. */
const PANEL_EXIT_MS = 300;

/** What the polite status says once a method is chosen. */
export type PaymentMethodSelection = { value: string; label: string; total?: string };

function defaultSelectionMessage({ label, total }: PaymentMethodSelection) {
  return total ? `${label} selecionado. Total ${total}.` : `${label} selecionado.`;
}

/** Turns any value into a fragment that is safe inside an `id`. */
function idPart(value: string) {
  return value.replace(/[^\w-]/g, "_");
}

/* -------------------------------------------------------------------------------------------------
 * Root
 * -----------------------------------------------------------------------------------------------*/

type PaymentMethodPickerContextValue = {
  variant: PaymentMethodPickerVariant;
  value: string | undefined;
  tabStop: string | undefined;
  select: (value: string) => void;
  optionId: (value: string) => string;
  panelId: (value: string) => string;
  listRef: { current: HTMLDivElement | null };
  panels: ReadonlySet<string>;
  registerPanel: (value: string) => () => void;
  slots: Readonly<Record<string, HTMLElement>>;
  registerSlot: (value: string, node: HTMLElement | null) => void;
};

const PaymentMethodPickerContext = createContext<PaymentMethodPickerContextValue | null>(null);

function usePaymentMethodPicker(part: string) {
  const context = useContext(PaymentMethodPickerContext);
  if (!context) throw new Error(`${part} must be used within PaymentMethodPicker`);
  return context;
}

const pickerVariants = cva(
  "group/payment-method @container/payment-method grid w-full min-w-0 text-[13px]/[18px] text-card-foreground",
  {
    variants: {
      variant: {
        cards: "",
        list: "",
        tabs: "overflow-hidden rounded-[14px] border border-border bg-card",
      },
    },
  },
);

export type PaymentMethodPickerProps = Omit<ComponentProps<"div">, "defaultValue" | "onChange"> & {
  variant?: PaymentMethodPickerVariant;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Submits the chosen method with the consumer's form. */
  name?: string;
  /** The polite announcement after a change. Defaults to "Pix selecionado. Total R$ 436,91." */
  selectionMessage?: (selection: PaymentMethodSelection) => string;
};

/**
 * One choice among payment methods. The root owns the selection, the roving tab stop, the panel
 * wiring, and a polite status that names the chosen method and its total.
 */
export function PaymentMethodPicker({
  variant = "cards",
  value,
  defaultValue,
  onValueChange,
  name,
  selectionMessage = defaultSelectionMessage,
  children,
  className,
  ...props
}: PaymentMethodPickerProps) {
  const baseId = useId();
  const [internalValue, setInternalValue] = useState(defaultValue);
  const current = value ?? internalValue;
  const listRef = useRef<HTMLDivElement | null>(null);
  const [tabStop, setTabStop] = useState<string | undefined>(current);
  const [panels, setPanels] = useState<ReadonlySet<string>>(() => new Set());
  const [slots, setSlots] = useState<Readonly<Record<string, HTMLElement>>>({});
  const [message, setMessage] = useState("");
  const announced = useRef(current);
  const messageRef = useRef(selectionMessage);
  messageRef.current = selectionMessage;

  const optionId = useCallback((method: string) => `${baseId}-option-${idPart(method)}`, [baseId]);
  const panelId = useCallback((method: string) => `${baseId}-panel-${idPart(method)}`, [baseId]);

  const select = (next: string) => {
    if (next === current) return;
    if (value === undefined) setInternalValue(next);
    onValueChange?.(next);
  };

  const registerPanel = useCallback((method: string) => {
    setPanels((previous) => new Set(previous).add(method));
    return () =>
      setPanels((previous) => {
        const next = new Set(previous);
        next.delete(method);
        return next;
      });
  }, []);

  const registerSlot = useCallback((method: string, node: HTMLElement | null) => {
    setSlots((previous) => {
      if (node ? previous[method] === node : !(method in previous)) return previous;
      const next = { ...previous };
      if (node) next[method] = node;
      else delete next[method];
      return next;
    });
  }, []);

  // The tab stop is the checked option, or the first enabled one when nothing is checked.
  useIsomorphicLayoutEffect(() => {
    const options = enabledOptions(listRef.current);
    const checked = options.find((option) => option.dataset.value === current);
    setTabStop((checked ?? options[0])?.dataset.value);
  });

  // Announce only changes, never the initial selection.
  useEffect(() => {
    if (current === announced.current) return;
    announced.current = current;
    if (current === undefined) return;
    const id = optionId(current);
    const label = document.getElementById(`${id}-label`)?.textContent?.trim();
    if (!label) return;
    const total = document.getElementById(`${id}-amount`)?.textContent?.trim() || undefined;
    setMessage(messageRef.current({ value: current, label, total }));
  }, [current, optionId]);

  return (
    <PaymentMethodPickerContext.Provider
      value={{
        variant,
        value: current,
        tabStop,
        select,
        optionId,
        panelId,
        listRef,
        panels,
        registerPanel,
        slots,
        registerSlot,
      }}
    >
      <div
        data-slot="payment-method-picker"
        data-variant={variant}
        className={cn(pickerVariants({ variant }), className)}
        {...props}
      >
        {children}
        {name ? <input type="hidden" name={name} value={current ?? ""} /> : null}
        <span role="status" aria-live="polite" aria-atomic="true" className="sr-only">
          {message}
        </span>
      </div>
    </PaymentMethodPickerContext.Provider>
  );
}

function enabledOptions(list: HTMLElement | null) {
  if (!list) return [];
  return Array.from(
    list.querySelectorAll<HTMLButtonElement>('[data-slot="payment-method-option"]'),
  ).filter(
    (option) =>
      option.closest('[role="radiogroup"]') === list &&
      option.getAttribute("aria-disabled") !== "true",
  );
}

/* -------------------------------------------------------------------------------------------------
 * List
 * -----------------------------------------------------------------------------------------------*/

const listVariants = cva("relative isolate grid min-w-0", {
  variants: {
    variant: {
      // One row of equal tiles from 440px, a stack below it, so no tile is ever left alone.
      cards:
        "gap-2 @min-[440px]/payment-method:grid-flow-col @min-[440px]/payment-method:auto-cols-fr",
      list: "overflow-hidden rounded-[14px] border border-border bg-card *:not-first:border-t *:not-first:border-border",
      tabs: "m-1.5 grid-flow-col auto-cols-fr gap-1 rounded-[11px] bg-muted p-1",
    },
  },
});

export type PaymentMethodListProps = Omit<ComponentProps<"div">, "dir"> & {
  /** The radio group's accessible name. */
  label?: string;
};

/** The radio group of methods. Arrow keys, Home, and End move focus and selection together. */
export function PaymentMethodList({
  label = "Forma de pagamento",
  className,
  children,
  ...props
}: PaymentMethodListProps) {
  const context = usePaymentMethodPicker("PaymentMethodList");
  const { listRef, value } = context;
  const [thumb, setThumb] = useState<{ x: number; width: number }>();
  const tabs = context.variant === "tabs";

  useIsomorphicLayoutEffect(() => {
    const list = listRef.current;
    if (!tabs || !list) return setThumb(undefined);
    const measure = () => {
      const checked = list.querySelector<HTMLElement>(
        '[data-slot="payment-method-option"][aria-checked="true"]',
      );
      if (!checked || checked.offsetWidth === 0) return setThumb(undefined);
      setThumb({ x: checked.offsetLeft, width: checked.offsetWidth });
    };
    measure();
    if (typeof ResizeObserver !== "function") return;
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => observer.disconnect();
  }, [tabs, value, listRef]);

  return (
    <div
      role="radiogroup"
      aria-label={props["aria-labelledby"] ? undefined : label}
      data-slot="payment-method-list"
      className={cn(
        "group/payment-method-list",
        listVariants({ variant: context.variant }),
        className,
      )}
      {...props}
      ref={listRef}
      data-ready={thumb ? "" : undefined}
    >
      {tabs ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-1 left-0 -z-1 rounded-[8px] bg-card opacity-0 shadow-[0_0_0_1px_var(--border),0_1px_2px_oklch(0_0_0/0.06)] [transition:translate_240ms_cubic-bezier(0.23,1,0.32,1),opacity_120ms_ease-out] group-data-ready/payment-method-list:opacity-100 motion-reduce:transition-none dark:bg-foreground/12 dark:shadow-none"
          style={{ width: thumb?.width ?? 0, translate: thumb ? `${thumb.x}px 0` : undefined }}
        />
      ) : null}
      {children}
    </div>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Option
 * -----------------------------------------------------------------------------------------------*/

type OptionPart = "description" | "badge" | "total" | "reason";
const OPTION_PARTS: readonly OptionPart[] = ["description", "badge", "total", "reason"];

type PaymentMethodOptionContextValue = {
  id: string;
  disabled: boolean;
  checked: boolean;
  register: (part: OptionPart) => () => void;
};

const PaymentMethodOptionContext = createContext<PaymentMethodOptionContextValue | null>(null);

function usePaymentMethodOption(part: string) {
  const context = useContext(PaymentMethodOptionContext);
  if (!context) throw new Error(`${part} must be used within PaymentMethodOption`);
  return context;
}

function useOptionPart(part: OptionPart, name: string) {
  const option = usePaymentMethodOption(name);
  const { register } = option;
  useIsomorphicLayoutEffect(() => register(part), [register, part]);
  return option;
}

const rowLayout =
  "grid-cols-[auto_auto_minmax(0,max-content)_minmax(0,1fr)_auto] items-center gap-x-2.5 gap-y-0 [grid-template-areas:'dot_icon_label_badge_total'_'dot_icon_desc_desc_total'_'dot_icon_reason_reason_total']";

const optionVariants = cva(
  "group/payment-method-option relative grid min-w-0 cursor-pointer text-left outline-none focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-solid aria-disabled:cursor-not-allowed",
  {
    variants: {
      variant: {
        cards: cn(
          rowLayout,
          "rounded-xl bg-card px-3.5 py-3 shadow-[inset_0_0_0_1px_var(--border)] [transition:box-shadow_120ms_ease-out,scale_140ms_cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-offset-2 not-aria-disabled:hover:shadow-[inset_0_0_0_1px_var(--border-strong)] aria-checked:shadow-[inset_0_0_0_1px_var(--foreground)] not-aria-disabled:aria-checked:hover:shadow-[inset_0_0_0_1px_var(--foreground)] not-aria-disabled:active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100",
          "@min-[440px]/payment-method:grid-cols-[minmax(0,1fr)_auto] @min-[440px]/payment-method:grid-rows-[auto_auto_auto_auto_auto_1fr] @min-[440px]/payment-method:items-start @min-[440px]/payment-method:gap-x-2 @min-[440px]/payment-method:p-3.5 @min-[440px]/payment-method:[grid-template-areas:'icon_dot'_'label_label'_'desc_desc'_'badge_badge'_'reason_reason'_'total_total']",
        ),
        list: cn(
          rowLayout,
          "w-full px-3.5 py-3 transition-[background-color] duration-120 ease-out focus-visible:-outline-offset-2 not-aria-disabled:hover:bg-accent/60 motion-reduce:transition-none",
        ),
        // The thumb paints the checked tab once measured; until then the tab paints itself.
        tabs: "h-auto min-h-11 w-auto min-w-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,auto)_minmax(0,1fr)] content-center justify-items-center gap-x-0 gap-y-0.5 rounded-[8px] border-0 bg-transparent px-2 py-1.5 text-center text-[12.5px] whitespace-normal text-subtle-foreground [grid-template-areas:'._icon_label_.'_'total_total_total_total'_'reason_reason_reason_reason'] [transition:color_120ms_ease-out,scale_140ms_cubic-bezier(0.23,1,0.32,1)] hover:bg-transparent hover:text-foreground focus-visible:ring-0 focus-visible:outline-offset-1 aria-checked:text-foreground not-aria-disabled:active:scale-[0.97] aria-disabled:hover:text-subtle-foreground data-[state=on]:bg-card data-[state=on]:text-foreground group-data-ready/payment-method-list:data-[state=on]:bg-transparent motion-reduce:transition-none motion-reduce:active:scale-100 dark:data-[state=on]:bg-foreground/12 dark:group-data-ready/payment-method-list:data-[state=on]:bg-transparent",
      },
    },
  },
);

export type PaymentMethodOptionProps = Omit<ComponentProps<"button">, "value" | "disabled"> & {
  value: string;
  /** Keeps the method visible but unselectable. Pair it with PaymentMethodReason. */
  disabled?: boolean;
};

/** One method. A `role="radio"` button whose name is its label and whose details describe it. */
export function PaymentMethodOption({
  value,
  disabled = false,
  onClick,
  onKeyDown,
  className,
  children,
  ...props
}: PaymentMethodOptionProps) {
  const context = usePaymentMethodPicker("PaymentMethodOption");
  const { registerSlot, variant } = context;
  const id = context.optionId(value);
  const checked = context.value === value;
  const [parts, setParts] = useState<ReadonlySet<OptionPart>>(() => new Set());

  const register = useCallback((part: OptionPart) => {
    setParts((previous) => new Set(previous).add(part));
    return () =>
      setParts((previous) => {
        const next = new Set(previous);
        next.delete(part);
        return next;
      });
  }, []);

  const slotRef = useCallback<RefCallback<HTMLDivElement>>(
    (node) => {
      if (!node) return;
      registerSlot(value, node);
      return () => registerSlot(value, null);
    },
    [registerSlot, value],
  );

  const describedBy = OPTION_PARTS.filter((part) => parts.has(part))
    .map((part) => `${id}-${part}`)
    .join(" ");

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const options = enabledOptions(context.listRef.current);
    if (options.length === 0) return;
    const index = options.indexOf(event.currentTarget);
    const last = options.length - 1;
    const forward = index === -1 ? 0 : index === last ? 0 : index + 1;
    const backward = index <= 0 ? last : index - 1;
    const targets: Record<string, number> = {
      ArrowRight: forward,
      ArrowDown: forward,
      ArrowLeft: backward,
      ArrowUp: backward,
      Home: 0,
      End: last,
    };
    const target = targets[event.key];
    if (target === undefined) return;
    event.preventDefault();
    const next = options[target];
    next?.focus();
    if (next?.dataset.value) context.select(next.dataset.value);
  };

  const tabStop = context.tabStop === undefined ? !disabled : context.tabStop === value;

  const option = (
    // biome-ignore lint/a11y/useSemanticElements: a method button in a radio group; ToggleGroupItem renders the same role="radio" button.
    <button
      type="button"
      role="radio"
      data-slot="payment-method-option"
      data-state={checked ? "on" : "off"}
      className={cn(variant === "tabs" && toggleVariants(), optionVariants({ variant }), className)}
      {...props}
      id={id}
      data-value={value}
      aria-checked={checked}
      aria-disabled={disabled || undefined}
      aria-labelledby={`${id}-label`}
      aria-describedby={describedBy || undefined}
      aria-controls={context.panels.has(value) ? context.panelId(value) : undefined}
      tabIndex={tabStop ? 0 : -1}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented && !disabled) context.select(value);
      }}
      onKeyDown={handleKeyDown}
    >
      {variant === "tabs" ? null : (
        <span
          aria-hidden="true"
          className="grid size-4 place-items-center rounded-full shadow-[inset_0_0_0_1.5px_var(--subtle-foreground)] [grid-area:dot] [transition:background-color_140ms_cubic-bezier(0.23,1,0.32,1),box-shadow_140ms_cubic-bezier(0.23,1,0.32,1)] group-aria-checked/payment-method-option:bg-foreground group-aria-checked/payment-method-option:shadow-none group-aria-disabled/payment-method-option:opacity-55 motion-reduce:transition-none"
        >
          <span className="size-1.5 scale-50 rounded-full bg-background opacity-0 [transition:scale_200ms_cubic-bezier(0.23,1,0.32,1),opacity_200ms_cubic-bezier(0.23,1,0.32,1)] group-aria-checked/payment-method-option:scale-100 group-aria-checked/payment-method-option:opacity-100 motion-reduce:transition-none" />
        </span>
      )}
      {children}
    </button>
  );

  return (
    <PaymentMethodOptionContext.Provider value={{ id, disabled, checked, register }}>
      {variant === "list" ? (
        <div data-state={checked ? "on" : "off"} className="grid min-w-0">
          {option}
          {/* The list variant opens this method's panel here, under its own row. */}
          <div ref={slotRef} className="grid min-w-0" />
        </div>
      ) : (
        option
      )}
    </PaymentMethodOptionContext.Provider>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Option content
 * -----------------------------------------------------------------------------------------------*/

export type PaymentMethodIconProps = ComponentProps<"span">;

/** The method's mark, such as a lucide icon. Decorative: the label names the method. */
export function PaymentMethodIcon({ className, ...props }: PaymentMethodIconProps) {
  const { variant } = usePaymentMethodPicker("PaymentMethodIcon");
  return (
    <span
      aria-hidden="true"
      data-slot="payment-method-icon"
      className={cn(
        "text-muted-foreground transition-[color] duration-120 ease-out group-aria-checked/payment-method-option:text-foreground group-aria-disabled/payment-method-option:opacity-55 motion-reduce:transition-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        variant === "tabs"
          ? "mr-1.5 hidden self-center [grid-area:icon] @min-[400px]/payment-method:inline-grid"
          : "grid size-8 place-items-center rounded-[10px] bg-muted [grid-area:icon]",
        variant === "cards" && "@min-[440px]/payment-method:mb-3",
        className,
      )}
      {...props}
    />
  );
}

export type PaymentMethodLabelProps = ComponentProps<"span">;

/** The method's name, such as "Pix". It is the radio's accessible name. */
export function PaymentMethodLabel({ className, ...props }: PaymentMethodLabelProps) {
  const { variant } = usePaymentMethodPicker("PaymentMethodLabel");
  const option = usePaymentMethodOption("PaymentMethodLabel");
  return (
    <span
      data-slot="payment-method-label"
      className={cn(
        "min-w-0 font-medium [grid-area:label] group-aria-disabled/payment-method-option:text-muted-foreground",
        variant === "tabs"
          ? "text-[12.5px] leading-4 text-balance"
          : "truncate text-[13px]/[18px] text-foreground",
        variant === "cards" && "@min-[440px]/payment-method:whitespace-normal",
        className,
      )}
      {...props}
      id={`${option.id}-label`}
    />
  );
}

export type PaymentMethodDescriptionProps = ComponentProps<"span">;

/** A short line under the label, such as "Aprovação na hora" or "Em até 10x sem juros". */
export function PaymentMethodDescription({ className, ...props }: PaymentMethodDescriptionProps) {
  const { variant } = usePaymentMethodPicker("PaymentMethodDescription");
  const option = useOptionPart("description", "PaymentMethodDescription");
  return (
    <span
      data-slot="payment-method-description"
      className={cn(
        "mt-0.5 min-w-0 text-[12px] leading-4 text-muted-foreground [grid-area:desc]",
        variant === "tabs" && "hidden",
        className,
      )}
      {...props}
      id={`${option.id}-description`}
    />
  );
}

export type PaymentMethodBadgeProps = ComponentProps<typeof Badge>;

/** The method's incentive, such as "5% de desconto". Success-tinted, and stated in words. */
export function PaymentMethodBadge({ className, ...props }: PaymentMethodBadgeProps) {
  const { variant } = usePaymentMethodPicker("PaymentMethodBadge");
  const option = useOptionPart("badge", "PaymentMethodBadge");
  return (
    <Badge
      variant="secondary"
      data-slot="payment-method-badge"
      className={cn(
        "h-5 min-w-0 justify-self-start rounded-full border-0 bg-success/14 px-2 py-0 text-[11.5px] leading-4 font-medium text-success-ink [grid-area:badge]",
        variant === "tabs" && "hidden",
        variant === "cards" && "@min-[440px]/payment-method:mt-2",
        className,
      )}
      {...props}
      id={`${option.id}-badge`}
    />
  );
}

export type PaymentMethodTotalProps = Omit<ComponentProps<"span">, "children"> & {
  /** What the person pays with this method, in reais. */
  value: number;
  /** The price before this method's discount, shown struck through. */
  compareAt?: number;
  /** Read before the struck price. */
  compareAtLabel?: string;
};

/** The total with this method, formatted in BRL, and the struck price when it has a discount. */
export function PaymentMethodTotal({
  value,
  compareAt,
  compareAtLabel = "Antes",
  className,
  ...props
}: PaymentMethodTotalProps) {
  const { variant } = usePaymentMethodPicker("PaymentMethodTotal");
  const option = useOptionPart("total", "PaymentMethodTotal");
  return (
    <span
      data-slot="payment-method-total"
      className={cn(
        "flex min-w-0 tabular-nums [grid-area:total]",
        variant === "tabs"
          ? "justify-center text-[11.5px] leading-4 text-muted-foreground group-aria-checked/payment-method-option:text-foreground group-aria-disabled/payment-method-option:hidden"
          : "flex-col items-end justify-self-end text-right",
        variant === "cards" &&
          "@min-[440px]/payment-method:mt-3 @min-[440px]/payment-method:flex-col-reverse @min-[440px]/payment-method:items-start @min-[440px]/payment-method:self-end @min-[440px]/payment-method:justify-self-start @min-[440px]/payment-method:text-left",
        className,
      )}
      {...props}
      id={`${option.id}-total`}
    >
      <span
        id={`${option.id}-amount`}
        className={cn(
          variant !== "tabs" &&
            "text-[13px]/[18px] font-medium text-foreground group-aria-disabled/payment-method-option:text-muted-foreground",
        )}
      >
        {formatBrl(value)}
      </span>
      {compareAt !== undefined && compareAt > value ? (
        <s
          className={cn(
            "text-[11.5px] leading-4 text-subtle-foreground no-underline",
            variant === "tabs" && "hidden",
          )}
        >
          <span className="sr-only">{compareAtLabel} </span>
          <span className="line-through">{formatBrl(compareAt)}</span>
        </s>
      ) : null}
    </span>
  );
}

export type PaymentMethodReasonProps = ComponentProps<"span">;

/**
 * Why a method is unavailable, such as "Indisponível acima de R$ 3.000". It renders only on a
 * disabled option, so it can stay in place while availability changes, and it is read as part of
 * the option's description.
 */
export function PaymentMethodReason({ className, ...props }: PaymentMethodReasonProps) {
  const { variant } = usePaymentMethodPicker("PaymentMethodReason");
  const option = usePaymentMethodOption("PaymentMethodReason");
  if (!option.disabled) return null;
  return <Reason variant={variant} className={className} {...props} />;
}

function Reason({
  variant,
  className,
  ...props
}: PaymentMethodReasonProps & { variant: PaymentMethodPickerVariant }) {
  const option = useOptionPart("reason", "PaymentMethodReason");
  return (
    <span
      data-slot="payment-method-reason"
      className={cn(
        "min-w-0 text-muted-foreground [grid-area:reason]",
        variant === "tabs" ? "text-[11px] leading-4" : "mt-0.5 text-[12px] leading-4",
        variant === "cards" && "@min-[440px]/payment-method:mt-1.5",
        className,
      )}
      {...props}
      id={`${option.id}-reason`}
    />
  );
}

/* -------------------------------------------------------------------------------------------------
 * Panel
 * -----------------------------------------------------------------------------------------------*/

const panelInnerVariants = cva(
  "grid min-w-0 transition-[opacity,translate] ease-out-quint motion-reduce:translate-y-0 motion-reduce:transition-opacity",
  {
    variants: {
      variant: {
        cards: "pt-3",
        list: "px-3.5 pb-3.5",
        tabs: "px-4 pt-2 pb-4",
      },
    },
  },
);

export type PaymentMethodPanelProps = ComponentProps<"div"> & { value: string };

/**
 * The content for one method, such as Pix Payment, Installment Picker, or Boleto Payment. Every
 * panel stays mounted so its option can point at it; only the chosen method renders its children.
 * Switching opens the new panel and collapses the old one with `grid-template-rows`, so the height
 * follows the content. In the list variant the panel opens under its own row.
 */
export function PaymentMethodPanel({
  value,
  className,
  children,
  ...props
}: PaymentMethodPanelProps) {
  const context = usePaymentMethodPicker("PaymentMethodPanel");
  const { registerPanel, variant } = context;
  const open = context.value === value;
  const [mounted, setMounted] = useState(open);

  useIsomorphicLayoutEffect(() => registerPanel(value), [registerPanel, value]);

  useEffect(() => {
    if (open) return setMounted(true);
    const timer = window.setTimeout(() => setMounted(false), PANEL_EXIT_MS);
    return () => window.clearTimeout(timer);
  }, [open]);

  const panel = (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset can't animate grid-template-rows reliably, and this group holds no form legend.
    <div
      role="group"
      data-slot="payment-method-panel"
      data-state={open ? "open" : "closed"}
      aria-hidden={!open || undefined}
      inert={!open}
      className={cn(
        "grid min-w-0 [transition:grid-template-rows_300ms_cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
        open ? "grid-rows-[1fr]" : "pointer-events-none grid-rows-[0fr]",
        className,
      )}
      {...props}
      id={context.panelId(value)}
      aria-labelledby={`${context.optionId(value)}-label`}
    >
      <div className="min-h-0 min-w-0 overflow-hidden">
        <div
          className={cn(
            panelInnerVariants({ variant }),
            open
              ? "translate-y-0 opacity-100 duration-200"
              : "translate-y-1 opacity-0 duration-150",
          )}
        >
          {open || mounted ? children : null}
        </div>
      </div>
    </div>
  );

  if (variant !== "list") return panel;
  const slot = context.slots[value];
  return slot ? createPortal(panel, slot) : null;
}
