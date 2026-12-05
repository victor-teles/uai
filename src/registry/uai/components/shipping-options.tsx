"use client";

import { cva } from "class-variance-authority";
import { ChevronDown, CircleAlert, MapPinOff, RotateCw, Truck } from "lucide-react";
import {
  type ComponentProps,
  createContext,
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  CepField,
  CepFieldControl,
  CepFieldInput,
  CepFieldLabel,
  CepFieldLookup,
  type CepFieldProps,
  type CepFieldStatus,
} from "@/components/ui/uai/cep-field";
import { cn } from "@/lib/uai-utils";

export const SHIPPING_OPTIONS_VARIANTS = ["list", "cards", "compact"] as const;
export const SHIPPING_OPTIONS_STATUSES = [
  "idle",
  "quoting",
  "quoted",
  "out-of-coverage",
  "error",
] as const;

export type ShippingOptionsVariant = (typeof SHIPPING_OPTIONS_VARIANTS)[number];
export type ShippingOptionsStatus = (typeof SHIPPING_OPTIONS_STATUSES)[number];

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** How long a closing region stays mounted: the `grid-template-rows` collapse. */
const REVEAL_MS = 300;

function formatBrl(value: number) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
}

/** Turns any value into a fragment that is safe inside an `id`. */
function idPart(value: string) {
  return value.replace(/[^\w-]/g, "_");
}

/** What the polite status says once a quote arrives. */
export type ShippingOptionsQuote = { available: number; unavailable: number };

/** What the polite status says once an option is chosen. */
export type ShippingOptionsSelection = {
  value: string;
  label: string;
  price?: string;
  estimate?: string;
};

function defaultQuoteMessage({ available, unavailable }: ShippingOptionsQuote) {
  const options = available === 1 ? "1 opção de entrega" : `${available} opções de entrega`;
  if (!unavailable) return `${options}.`;
  return `${options}. ${unavailable} ${unavailable === 1 ? "indisponível" : "indisponíveis"}.`;
}

function defaultSelectionMessage({ label, price, estimate }: ShippingOptionsSelection) {
  return `Entrega escolhida: ${[label, price, estimate].filter(Boolean).join(", ")}.`;
}

/* -------------------------------------------------------------------------------------------------
 * Root
 * -----------------------------------------------------------------------------------------------*/

type ShippingOptionsContextValue = {
  variant: ShippingOptionsVariant;
  status: ShippingOptionsStatus;
  value: string | undefined;
  tabStop: string | undefined;
  /** Compact only: everything but the chosen option is folded away. */
  collapsed: boolean;
  /** Compact only: a chosen option exists, so the list can fold. */
  foldable: boolean;
  expanded: boolean;
  setExpanded: (expanded: boolean) => void;
  select: (value: string) => void;
  optionId: (value: string) => string;
  listId: string;
  stateId: (state: "empty" | "error") => string;
  listRef: { current: HTMLDivElement | null };
  cepRef: { current: HTMLDivElement | null };
  focusCep: () => void;
};

const ShippingOptionsContext = createContext<ShippingOptionsContextValue | null>(null);

function useShippingOptions(part: string) {
  const context = useContext(ShippingOptionsContext);
  if (!context) throw new Error(`${part} must be used within ShippingOptions`);
  return context;
}

const shippingOptionsVariants = cva(
  "group/shipping-options @container/shipping-options grid w-full min-w-0 text-[13px]/[18px] text-card-foreground",
  { variants: { variant: { list: "", cards: "", compact: "" } } },
);

export type ShippingOptionsProps = Omit<ComponentProps<"div">, "defaultValue" | "onChange"> & {
  variant?: ShippingOptionsVariant;
  /** Quote state owned by the application that calls the carriers. */
  status?: ShippingOptionsStatus;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Submits the chosen option with the consumer's form. */
  name?: string;
  /** Announced while the quote runs. */
  quotingMessage?: string;
  /** Announced when a quote arrives. Defaults to "3 opções de entrega. 1 indisponível." */
  quoteMessage?: (quote: ShippingOptionsQuote) => string;
  /** Announced after a choice. Defaults to "Entrega escolhida: Padrão, R$ 24,90, 3 a 5 dias úteis." */
  selectionMessage?: (selection: ShippingOptionsSelection) => string;
};

/**
 * Quotes delivery for a CEP and holds one choice among the options. The root owns the selection,
 * the roving tab stop, the compact fold, and a polite status that announces the quote and the
 * choice. The application owns the quote: it passes `status` and composes the options it got back.
 */
export function ShippingOptions({
  variant = "list",
  status = "idle",
  value,
  defaultValue,
  onValueChange,
  name,
  quotingMessage = "Calculando frete…",
  quoteMessage = defaultQuoteMessage,
  selectionMessage = defaultSelectionMessage,
  children,
  className,
  ...props
}: ShippingOptionsProps) {
  const baseId = useId();
  const [internalValue, setInternalValue] = useState(defaultValue);
  const current = value ?? internalValue;
  const listRef = useRef<HTMLDivElement | null>(null);
  const cepRef = useRef<HTMLDivElement | null>(null);
  const [tabStop, setTabStop] = useState<string | undefined>(current);
  const [chosenShown, setChosenShown] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [message, setMessage] = useState("");
  const announcedValue = useRef(current);
  const announcedStatus = useRef(status);
  const messages = useRef({ quotingMessage, quoteMessage, selectionMessage });
  messages.current = { quotingMessage, quoteMessage, selectionMessage };

  const optionId = useCallback((option: string) => `${baseId}-option-${idPart(option)}`, [baseId]);
  const stateId = useCallback((state: string) => `${baseId}-${state}`, [baseId]);

  const select = (next: string) => {
    if (next === current) return;
    if (value === undefined) setInternalValue(next);
    onValueChange?.(next);
  };

  // The tab stop is the checked option, or the first enabled one when nothing is checked.
  useIsomorphicLayoutEffect(() => {
    const options = enabledOptions(listRef.current);
    const checked = options.find((option) => option.dataset.value === current);
    setTabStop((checked ?? options[0])?.dataset.value);
    setChosenShown(Boolean(checked));
  });

  // A new quote always starts folded.
  // biome-ignore lint/correctness/useExhaustiveDependencies: the fold resets on every status change.
  useEffect(() => setExpanded(false), [status]);

  // Announce the quote result, never the initial status.
  useEffect(() => {
    if (status === announcedStatus.current) return;
    announcedStatus.current = status;
    if (status === "quoting") return setMessage(messages.current.quotingMessage);
    if (status === "quoted") {
      const all = listOptions(listRef.current);
      const available = enabledOptions(listRef.current).length;
      return setMessage(
        messages.current.quoteMessage({ available, unavailable: all.length - available }),
      );
    }
    if (status === "out-of-coverage" || status === "error") {
      const body = document.getElementById(stateId(status === "error" ? "error" : "empty"));
      return setMessage(sentences(body));
    }
    setMessage("");
  }, [status, stateId]);

  // Announce changes of choice, never the initial one or one carried into a new quote.
  useEffect(() => {
    if (current === announcedValue.current) return;
    announcedValue.current = current;
    if (current === undefined) return;
    const id = optionId(current);
    const text = (part: string) =>
      document.getElementById(`${id}-${part}`)?.textContent?.trim() || undefined;
    const label = text("label");
    if (!label) return;
    setMessage(
      messages.current.selectionMessage({
        value: current,
        label,
        price: text("amount"),
        estimate: text("estimate"),
      }),
    );
  }, [current, optionId]);

  const foldable = variant === "compact" && status === "quoted" && chosenShown;

  return (
    <ShippingOptionsContext.Provider
      value={{
        variant,
        status,
        value: current,
        tabStop,
        collapsed: foldable && !expanded,
        foldable,
        expanded,
        setExpanded,
        select,
        optionId,
        listId: `${baseId}-list`,
        stateId,
        listRef,
        cepRef,
        focusCep: () => cepRef.current?.querySelector("input")?.focus(),
      }}
    >
      <div
        data-slot="shipping-options"
        data-variant={variant}
        data-status={status}
        className={cn(shippingOptionsVariants({ variant }), className)}
        {...props}
      >
        {children}
        {name ? (
          <input
            type="hidden"
            data-slot="shipping-options-value"
            name={name}
            // Only a choice from the current quote is submitted: never one carried over from a
            // previous CEP while a new quote is pending, failed, or out of coverage.
            value={status === "quoted" && chosenShown ? (current ?? "") : ""}
          />
        ) : null}
        <span
          role="status"
          aria-live="polite"
          aria-atomic="true"
          data-slot="shipping-options-status"
          className="sr-only"
        >
          {message}
        </span>
      </div>
    </ShippingOptionsContext.Provider>
  );
}

function listOptions(list: HTMLElement | null) {
  if (!list) return [];
  return Array.from(
    list.querySelectorAll<HTMLButtonElement>('[data-slot="shipping-option"]'),
  ).filter((option) => option.closest('[role="radiogroup"]') === list);
}

/** A state's text as sentences: "Title. Detail." Buttons such as Retry are left out. */
function sentences(element: HTMLElement | null) {
  if (!element) return "";
  return Array.from(element.childNodes)
    .filter((node) => !(node instanceof Element && node.closest("button, [role='button']")))
    .map((node) => node.textContent?.trim() ?? "")
    .filter(Boolean)
    .map((part) => (/[.!?…]$/.test(part) ? part : `${part}.`))
    .join(" ");
}

function enabledOptions(list: HTMLElement | null) {
  return listOptions(list).filter((option) => option.getAttribute("aria-disabled") !== "true");
}

/* -------------------------------------------------------------------------------------------------
 * Reveal: regions that enter and leave with the quote
 * -----------------------------------------------------------------------------------------------*/

/**
 * Opens with `grid-template-rows` (from `@starting-style` on first paint), and on close keeps the
 * content mounted through the collapse. Clips only while it moves, so focus rings stay visible.
 */
function Reveal({
  open,
  busy,
  className,
  children,
}: {
  open: boolean;
  busy?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const [present, setPresent] = useState(open);
  const [settled, setSettled] = useState(open);

  useEffect(() => {
    if (open) {
      setPresent(true);
      const timer = window.setTimeout(() => setSettled(true), REVEAL_MS);
      return () => window.clearTimeout(timer);
    }
    setSettled(false);
    const timer = window.setTimeout(() => setPresent(false), REVEAL_MS);
    return () => window.clearTimeout(timer);
  }, [open]);

  if (!open && !present) return null;
  return (
    <div
      data-state={open ? "open" : "closed"}
      aria-busy={busy || undefined}
      aria-hidden={!open || undefined}
      inert={!open}
      className={cn(
        "grid min-w-0 grid-rows-[1fr] opacity-100 [transition:grid-template-rows_300ms_cubic-bezier(0.23,1,0.32,1),opacity_200ms_cubic-bezier(0.23,1,0.32,1)] starting:grid-rows-[0fr] starting:opacity-0 data-[state=closed]:grid-rows-[0fr] data-[state=closed]:opacity-0 data-[state=closed]:[transition:grid-template-rows_300ms_cubic-bezier(0.23,1,0.32,1),opacity_150ms_ease-out] motion-reduce:transition-none data-[state=closed]:motion-reduce:transition-none",
      )}
    >
      <div
        className={cn("min-h-0 min-w-0", open && settled ? "overflow-visible" : "overflow-hidden")}
      >
        <div className={cn("min-w-0", className)}>{children}</div>
      </div>
    </div>
  );
}

/** The space between the CEP and whatever the quote shows. It collapses with its region. */
function regionGap(variant: ShippingOptionsVariant) {
  return variant === "compact" ? "pt-2.5" : "pt-3";
}

/* -------------------------------------------------------------------------------------------------
 * CEP
 * -----------------------------------------------------------------------------------------------*/

const CEP_STATUS: Record<ShippingOptionsStatus, CepFieldStatus> = {
  idle: "idle",
  quoting: "loading",
  quoted: "found",
  "out-of-coverage": "idle",
  error: "idle",
};

export type ShippingOptionsCepProps = CepFieldProps;

/**
 * The CEP to quote, as a CEP Field. It follows the root: Compact uses the compact field, the
 * lookup spins while quoting, and a quoted CEP gets the success border. Pass `onLookup` to quote;
 * children replace the default label, input, and "Calcular" button.
 */
export function ShippingOptionsCep({
  variant,
  status,
  children,
  className,
  ...props
}: ShippingOptionsCepProps) {
  const context = useShippingOptions("ShippingOptionsCep");
  return (
    <div ref={context.cepRef} data-slot="shipping-options-cep" className="min-w-0">
      <CepField
        variant={variant ?? (context.variant === "compact" ? "compact" : "rounded")}
        status={status ?? CEP_STATUS[context.status]}
        className={className}
        {...props}
      >
        {children ?? (
          <>
            <CepFieldLabel>CEP de entrega</CepFieldLabel>
            <CepFieldControl>
              <CepFieldInput />
              <CepFieldLookup>Calcular</CepFieldLookup>
            </CepFieldControl>
          </>
        )}
      </CepField>
    </div>
  );
}

/* -------------------------------------------------------------------------------------------------
 * List
 * -----------------------------------------------------------------------------------------------*/

const listVariants = cva("group/shipping-list relative grid min-w-0", {
  variants: {
    variant: {
      list: "overflow-hidden rounded-[14px] border border-border bg-card [&>*:not(:first-child)_[data-row]]:border-t [&>*:not(:first-child)_[data-row]]:border-border",
      // Two tiles per row from 360px, a stack below it.
      cards: "gap-2 @min-[360px]/shipping-options:grid-cols-2",
      compact:
        "overflow-hidden rounded-[12px] border border-border bg-card [&>*:not(:first-child)_[data-row]]:border-t [&>*:not(:first-child)_[data-row]]:border-border data-collapsed:[&_[data-row]]:border-t-transparent",
    },
  },
});

/** Each option fades up 4px as the quote lands: 40ms apart, the sixth and later together. */
const staggerClass =
  "[&>:nth-child(2)]:[animation-delay:40ms] [&>:nth-child(3)]:[animation-delay:80ms] [&>:nth-child(4)]:[animation-delay:120ms] [&>:nth-child(5)]:[animation-delay:160ms] [&>:nth-child(n+6)]:[animation-delay:200ms]";

export type ShippingOptionsListProps = Omit<ComponentProps<"div">, "dir"> & {
  /** The radio group's accessible name. */
  label?: string;
  /** Skeleton rows while quoting. Compact shows one, the row it will fold to. */
  skeletonRows?: number;
};

/**
 * The radio group of quoted options. It opens while quoting with skeleton rows at the loaded
 * geometry, then shows the options. Arrow keys, Home, and End move focus and selection together
 * and skip unavailable options.
 */
export function ShippingOptionsList({
  label = "Opções de entrega",
  skeletonRows = 3,
  className,
  children,
  ...props
}: ShippingOptionsListProps) {
  const context = useShippingOptions("ShippingOptionsList");
  const { variant, status } = context;
  const quoting = status === "quoting";
  const rows = variant === "compact" ? 1 : skeletonRows;

  return (
    // aria-busy sits on this region, not the root: a busy ancestor would hold back the
    // root's status announcement ("Calculando frete…").
    <Reveal open={quoting || status === "quoted"} busy={quoting} className={regionGap(variant)}>
      {quoting ? (
        <div
          aria-hidden="true"
          data-slot="shipping-options-skeleton"
          className={cn(listVariants({ variant }), className)}
        >
          {Array.from({ length: rows }, (_, row) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: placeholder rows have no identity.
            <SkeletonOption key={row} row={row} variant={variant} />
          ))}
        </div>
      ) : (
        <div
          role="radiogroup"
          aria-label={props["aria-labelledby"] ? undefined : label}
          data-slot="shipping-options-list"
          data-collapsed={context.collapsed ? "" : undefined}
          className={cn(listVariants({ variant }), staggerClass, className)}
          {...props}
          ref={context.listRef}
          id={context.listId}
        >
          {children}
        </div>
      )}
    </Reveal>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Option
 * -----------------------------------------------------------------------------------------------*/

type OptionPart = "price" | "estimate" | "description" | "reason";
const OPTION_PARTS: readonly OptionPart[] = ["price", "estimate", "description", "reason"];

type ShippingOptionContextValue = {
  id: string;
  disabled: boolean;
  register: (part: OptionPart) => () => void;
};

const ShippingOptionContext = createContext<ShippingOptionContextValue | null>(null);

function useShippingOption(part: string) {
  const context = useContext(ShippingOptionContext);
  if (!context) throw new Error(`${part} must be used within ShippingOption`);
  return context;
}

function useOptionPart(part: OptionPart, name: string) {
  const option = useShippingOption(name);
  const { register } = option;
  useIsomorphicLayoutEffect(() => register(part), [register, part]);
  return option;
}

/** Geometry shared by an option and its skeleton, so loading keeps the loaded layout. */
const optionLayout = cva("relative grid w-full min-w-0 items-start text-left", {
  variants: {
    variant: {
      list: "grid-cols-[auto_auto_minmax(0,1fr)_auto] gap-x-3 px-3.5 py-3 [grid-template-areas:'dot_icon_label_price'_'dot_icon_estimate_price'_'dot_icon_desc_desc'_'dot_icon_reason_reason']",
      cards:
        "h-full grid-cols-[minmax(0,1fr)_auto] grid-rows-[auto_auto_auto_auto_auto_1fr] gap-x-2 rounded-xl bg-card p-3.5 shadow-[inset_0_0_0_1px_var(--border)] [grid-template-areas:'icon_dot'_'label_label'_'estimate_estimate'_'desc_desc'_'reason_reason'_'price_price']",
      compact:
        "grid-cols-[auto_minmax(0,1fr)_auto] gap-x-2.5 px-3 py-2.5 [grid-template-areas:'dot_label_price'_'dot_estimate_price'_'dot_reason_reason']",
    },
  },
});

const optionInteraction = cva(
  "group/shipping-option cursor-pointer outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid aria-disabled:cursor-not-allowed",
  {
    variants: {
      variant: {
        list: "transition-[background-color] duration-120 ease-out not-aria-disabled:hover:bg-accent/60 motion-reduce:transition-none",
        cards:
          "[transition:box-shadow_120ms_ease-out,scale_140ms_cubic-bezier(0.23,1,0.32,1)] not-aria-disabled:hover:shadow-[inset_0_0_0_1px_var(--border-strong)] aria-checked:shadow-[inset_0_0_0_1.5px_var(--foreground)] not-aria-disabled:aria-checked:hover:shadow-[inset_0_0_0_1.5px_var(--foreground)] not-aria-disabled:active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100",
        compact:
          "transition-[background-color] duration-120 ease-out not-aria-disabled:hover:bg-accent/60 motion-reduce:transition-none",
      },
    },
  },
);

const dotClass =
  "grid size-4 place-items-center rounded-full shadow-[inset_0_0_0_1.5px_var(--subtle-foreground)] [grid-area:dot]";

export type ShippingOptionProps = Omit<ComponentProps<"button">, "value" | "disabled"> & {
  value: string;
  /** Keeps the option visible but unselectable. Pair it with ShippingOptionReason. */
  disabled?: boolean;
};

/** One way to receive the order. A `role="radio"` button named by its label. */
export function ShippingOption({
  value,
  disabled = false,
  onClick,
  onKeyDown,
  className,
  children,
  ...props
}: ShippingOptionProps) {
  const context = useShippingOptions("ShippingOption");
  const { variant } = context;
  const id = context.optionId(value);
  const checked = context.value === value;
  const folded = context.collapsed && !checked;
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

  const describedBy = OPTION_PARTS.filter((part) => parts.has(part))
    .map((part) => `${id}-${part}`)
    .join(" ");

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    if (event.key === "Escape" && context.foldable && context.expanded) {
      event.preventDefault();
      flushSync(() => context.setExpanded(false));
      enabledOptions(context.listRef.current)
        .find((option) => option.dataset.value === context.value)
        ?.focus();
      return;
    }
    const keys = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    // Folded options are inert, so unfold before moving.
    if (context.collapsed) flushSync(() => context.setExpanded(true));
    const options = enabledOptions(context.listRef.current);
    if (options.length === 0) return;
    const index = options.indexOf(event.currentTarget);
    const last = options.length - 1;
    const forward = index === -1 || index === last ? 0 : index + 1;
    const backward = index <= 0 ? last : index - 1;
    const target = {
      ArrowRight: forward,
      ArrowDown: forward,
      ArrowLeft: backward,
      ArrowUp: backward,
      Home: 0,
      End: last,
    }[event.key];
    const next = target === undefined ? undefined : options[target];
    next?.focus();
    if (next?.dataset.value) context.select(next.dataset.value);
  };

  const tabStop = context.tabStop === undefined ? !disabled : context.tabStop === value;

  return (
    <ShippingOptionContext.Provider value={{ id, disabled, register }}>
      <div
        data-state={folded ? "folded" : "shown"}
        aria-hidden={folded || undefined}
        inert={folded}
        className={cn(
          "grid min-w-0 animate-in grid-rows-[1fr] opacity-100 duration-240 ease-out-quint fade-in-0 slide-in-from-bottom-1 fill-mode-backwards motion-reduce:animate-none",
          variant === "compact" &&
            "[transition:grid-template-rows_300ms_cubic-bezier(0.23,1,0.32,1),opacity_200ms_cubic-bezier(0.23,1,0.32,1)] data-[state=folded]:grid-rows-[0fr] data-[state=folded]:opacity-0 data-[state=folded]:[transition:grid-template-rows_300ms_cubic-bezier(0.23,1,0.32,1),opacity_150ms_ease-out] motion-reduce:transition-none data-[state=folded]:motion-reduce:transition-none",
        )}
      >
        <div className={cn("min-h-0 min-w-0", variant === "compact" && "overflow-hidden")}>
          {/* biome-ignore lint/a11y/useSemanticElements: an option button in a radio group; ToggleGroupItem renders the same role="radio" button. */}
          <button
            type="button"
            role="radio"
            data-slot="shipping-option"
            data-row=""
            data-state={checked ? "on" : "off"}
            className={cn(optionLayout({ variant }), optionInteraction({ variant }), className)}
            {...props}
            id={id}
            data-value={value}
            aria-checked={checked}
            aria-disabled={disabled || undefined}
            aria-labelledby={`${id}-label`}
            aria-describedby={describedBy || undefined}
            tabIndex={tabStop && !folded ? 0 : -1}
            onClick={(event) => {
              onClick?.(event);
              if (event.defaultPrevented || disabled) return;
              if (context.collapsed) return context.setExpanded(true);
              context.select(value);
              // Compact folds back to the choice once it is made.
              if (context.variant === "compact") context.setExpanded(false);
            }}
            onKeyDown={handleKeyDown}
          >
            <span
              aria-hidden="true"
              className={cn(
                dotClass,
                "[transition:background-color_140ms_cubic-bezier(0.23,1,0.32,1),box-shadow_140ms_cubic-bezier(0.23,1,0.32,1)] group-aria-checked/shipping-option:bg-foreground group-aria-checked/shipping-option:shadow-none group-aria-disabled/shipping-option:opacity-55 motion-reduce:transition-none",
                variant === "cards" ? "mt-2 justify-self-end" : "self-center",
              )}
            >
              <span className="size-1.5 scale-50 rounded-full bg-background opacity-0 [transition:scale_200ms_cubic-bezier(0.23,1,0.32,1),opacity_200ms_cubic-bezier(0.23,1,0.32,1)] group-aria-checked/shipping-option:scale-100 group-aria-checked/shipping-option:opacity-100 motion-reduce:transition-none" />
            </span>
            {children}
          </button>
        </div>
      </div>
    </ShippingOptionContext.Provider>
  );
}

const skeletonClass =
  "block animate-none rounded-full bg-muted bg-[linear-gradient(90deg,var(--muted)_0%,color-mix(in_oklab,var(--muted)_55%,var(--card))_50%,var(--muted)_100%)] bg-size-[200%_100%] motion-safe:animate-skeleton-shimmer";
const skeletonWidths = [
  ["w-[44%]", "w-[60%]", "w-[38%]"],
  ["w-[34%]", "w-[52%]", "w-[46%]"],
  ["w-[50%]", "w-[44%]", "w-[30%]"],
] as const;

/** A placeholder option at the loaded geometry: same areas, line heights, and tile. */
function SkeletonOption({ row, variant }: { row: number; variant: ShippingOptionsVariant }) {
  const [label, estimate, description] = skeletonWidths[row % skeletonWidths.length] ?? [];
  const line = (className: string, bar: string, height = "h-2") => (
    <span className={cn("flex min-w-0 items-center", className)}>
      <Skeleton className={cn(skeletonClass, height, bar)} />
    </span>
  );
  return (
    <div className="grid min-w-0">
      <div data-row="" className={optionLayout({ variant })}>
        <Skeleton
          className={cn(
            skeletonClass,
            "size-4 [grid-area:dot]",
            variant === "cards" ? "mt-2 justify-self-end" : "self-center",
          )}
        />
        {variant === "compact" ? null : (
          <Skeleton
            className={cn(
              skeletonClass,
              "size-8 rounded-[10px] [grid-area:icon]",
              variant === "cards" ? "mb-3" : "self-center",
            )}
          />
        )}
        {line("h-[18px] [grid-area:label]", label ?? "w-[44%]", "h-2.5")}
        {line("mt-0.5 h-4 [grid-area:estimate]", estimate ?? "w-[60%]")}
        {variant === "compact"
          ? null
          : line("mt-0.5 h-4 [grid-area:desc]", description ?? "w-[38%]")}
        {line(
          cn("h-[18px] [grid-area:price]", variant === "cards" ? "mt-3 self-end" : "justify-end"),
          "w-14",
          "h-2.5",
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Option content
 * -----------------------------------------------------------------------------------------------*/

export type ShippingOptionIconProps = ComponentProps<"span">;

/** The option's mark, such as a truck or a store. Decorative: the label names the option. */
export function ShippingOptionIcon({ className, ...props }: ShippingOptionIconProps) {
  const { variant } = useShippingOptions("ShippingOptionIcon");
  useShippingOption("ShippingOptionIcon");
  return (
    <span
      aria-hidden="true"
      data-slot="shipping-option-icon"
      className={cn(
        "grid size-8 place-items-center rounded-[10px] bg-muted text-muted-foreground transition-[color] duration-120 ease-out [grid-area:icon] group-aria-checked/shipping-option:text-foreground group-aria-disabled/shipping-option:opacity-55 motion-reduce:transition-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        variant === "list" && "self-center",
        variant === "cards" && "mb-3",
        variant === "compact" && "hidden",
        className,
      )}
      {...props}
    />
  );
}

export type ShippingOptionLabelProps = ComponentProps<"span">;

/** The option's name, such as "Padrão" or "Retirar na loja". It is the radio's accessible name. */
export function ShippingOptionLabel({ className, ...props }: ShippingOptionLabelProps) {
  const { variant } = useShippingOptions("ShippingOptionLabel");
  const option = useShippingOption("ShippingOptionLabel");
  return (
    <span
      data-slot="shipping-option-label"
      className={cn(
        "min-w-0 font-medium text-foreground [grid-area:label] group-aria-disabled/shipping-option:text-muted-foreground",
        variant === "compact" ? "truncate text-[12.5px]/[18px]" : "text-[13px]/[18px]",
        className,
      )}
      {...props}
      id={`${option.id}-label`}
    />
  );
}

export type ShippingOptionEstimateProps = ComponentProps<"span">;

/** When it arrives, such as "3 a 5 dias úteis" or "Pronto em 2 horas". */
export function ShippingOptionEstimate({ className, ...props }: ShippingOptionEstimateProps) {
  const { variant } = useShippingOptions("ShippingOptionEstimate");
  const option = useOptionPart("estimate", "ShippingOptionEstimate");
  return (
    <span
      data-slot="shipping-option-estimate"
      className={cn(
        "mt-0.5 min-w-0 text-muted-foreground [grid-area:estimate]",
        variant === "compact" ? "truncate text-[11.5px] leading-4" : "text-[12px] leading-4",
        className,
      )}
      {...props}
      id={`${option.id}-estimate`}
    />
  );
}

export type ShippingOptionDescriptionProps = ComponentProps<"span">;

/**
 * Who delivers or where to pick up, such as "Transportadora Serrana". Compact folds it into the
 * option's description for screen readers only.
 */
export function ShippingOptionDescription({ className, ...props }: ShippingOptionDescriptionProps) {
  const { variant } = useShippingOptions("ShippingOptionDescription");
  const option = useOptionPart("description", "ShippingOptionDescription");
  return (
    <span
      data-slot="shipping-option-description"
      className={cn(
        "mt-0.5 min-w-0 text-[12px] leading-4 text-subtle-foreground [grid-area:desc]",
        variant === "compact" && "sr-only",
        className,
      )}
      {...props}
      id={`${option.id}-description`}
    />
  );
}

export type ShippingOptionPriceProps = Omit<ComponentProps<"span">, "children"> & {
  /** What delivery costs, in reais. Zero reads as `freeLabel`. */
  value: number;
  /** The price before a promotion, shown struck through. */
  compareAt?: number;
  /** Read before the struck price. */
  compareAtLabel?: string;
  freeLabel?: string;
};

/** The delivery price in BRL. Free shows "Grátis" in success ink, with the struck price if any. */
export function ShippingOptionPrice({
  value,
  compareAt,
  compareAtLabel = "Antes",
  freeLabel = "Grátis",
  className,
  ...props
}: ShippingOptionPriceProps) {
  const { variant } = useShippingOptions("ShippingOptionPrice");
  const option = useOptionPart("price", "ShippingOptionPrice");
  const free = value <= 0;
  return (
    <span
      data-slot="shipping-option-price"
      data-free={free ? "" : undefined}
      className={cn(
        "flex min-w-0 tabular-nums [grid-area:price]",
        variant === "cards"
          ? "mt-3 flex-row-reverse flex-wrap items-baseline justify-end gap-x-1.5 self-end"
          : "flex-col items-end text-right",
        className,
      )}
      {...props}
      id={`${option.id}-price`}
    >
      <span
        id={`${option.id}-amount`}
        className={cn(
          "font-medium group-aria-disabled/shipping-option:text-muted-foreground",
          variant === "compact" ? "text-[12.5px]/[18px]" : "text-[13px]/[18px]",
          free ? "text-success-ink" : "text-foreground",
        )}
      >
        {free ? freeLabel : formatBrl(value)}
      </span>
      {compareAt !== undefined && compareAt > value ? (
        <s className="text-[11.5px] leading-4 text-subtle-foreground no-underline">
          <span className="sr-only">{compareAtLabel} </span>
          <span className="line-through">{formatBrl(compareAt)}</span>
        </s>
      ) : null}
    </span>
  );
}

export type ShippingOptionReasonProps = ComponentProps<"span">;

/**
 * Why an option is unavailable, such as "Só para a Grande BH". It renders only on a disabled
 * option, so it can stay in place while availability changes, and it is read with the option.
 */
export function ShippingOptionReason({ className, ...props }: ShippingOptionReasonProps) {
  const option = useShippingOption("ShippingOptionReason");
  if (!option.disabled) return null;
  return <Reason className={className} {...props} />;
}

function Reason({ className, ...props }: ShippingOptionReasonProps) {
  const option = useOptionPart("reason", "ShippingOptionReason");
  return (
    <span
      data-slot="shipping-option-reason"
      className={cn(
        "mt-1 min-w-0 text-[12px] leading-4 text-muted-foreground [grid-area:reason]",
        className,
      )}
      {...props}
      id={`${option.id}-reason`}
    />
  );
}

/* -------------------------------------------------------------------------------------------------
 * Compact fold
 * -----------------------------------------------------------------------------------------------*/

export type ShippingOptionsToggleProps = Omit<ComponentProps<typeof Button>, "children"> & {
  /** Shown while only the choice is visible. */
  expandLabel?: ReactNode;
  /** Shown while every option is visible. */
  collapseLabel?: ReactNode;
};

/**
 * Compact only: unfolds the other options under the choice and folds them back. It renders once a
 * chosen option is on screen, and both labels share one cell so the pill keeps its width.
 */
export function ShippingOptionsToggle({
  expandLabel = "Alterar entrega",
  collapseLabel = "Recolher",
  className,
  onClick,
  ...props
}: ShippingOptionsToggleProps) {
  const context = useShippingOptions("ShippingOptionsToggle");
  const { expanded } = context;
  return (
    <Reveal open={context.foldable} className="flex justify-end px-1 pt-1.5 pb-1">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        data-slot="shipping-options-toggle"
        className={cn(
          "h-7 gap-1 rounded-full px-2.5 text-[12px] font-medium text-muted-foreground transition-[scale,background-color,color] duration-140 ease-out-quint hover:bg-accent hover:text-foreground focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid active:scale-[0.97] has-[>svg]:px-2.5 motion-reduce:transition-none motion-reduce:active:scale-100 dark:hover:bg-accent",
          className,
        )}
        {...props}
        aria-expanded={expanded}
        aria-controls={context.listId}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) context.setExpanded(!expanded);
        }}
      >
        <span className="grid">
          <span
            aria-hidden={expanded || undefined}
            className={cn("[grid-area:1/1]", expanded && "invisible")}
          >
            {expandLabel}
          </span>
          <span
            aria-hidden={!expanded || undefined}
            className={cn("[grid-area:1/1]", !expanded && "invisible")}
          >
            {collapseLabel}
          </span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "size-3.5 transition-[rotate] duration-180 ease-out-quint motion-reduce:transition-none",
            expanded && "rotate-180",
          )}
        />
      </Button>
    </Reveal>
  );
}

/* -------------------------------------------------------------------------------------------------
 * States
 * -----------------------------------------------------------------------------------------------*/

const stateVariants = cva("grid grid-cols-[auto_minmax(0,1fr)] items-start text-muted-foreground", {
  variants: {
    variant: {
      list: "gap-x-3 rounded-[14px] border border-border bg-card p-3.5 text-[12.5px]/[18px]",
      cards: "gap-x-3 rounded-[14px] border border-border bg-card p-3.5 text-[12.5px]/[18px]",
      compact: "gap-x-2.5 rounded-[12px] border border-border bg-card p-3 text-[12px]/[18px]",
    },
  },
});

const stateIconClass =
  "grid size-8 place-items-center rounded-[10px] [&_svg]:size-4 [&_svg]:shrink-0";

/** The first child is the title, in ink; the rest read as muted detail. */
const stateBodyClass =
  "grid min-w-0 gap-0.5 self-center [&>:first-child]:font-medium [&>:first-child]:text-foreground";

export type ShippingOptionsHintProps = ComponentProps<"div">;

/** Before any CEP: says what the quote will show, such as "Informe o CEP para ver prazo e valor." */
export function ShippingOptionsHint({ className, children, ...props }: ShippingOptionsHintProps) {
  const { variant, status } = useShippingOptions("ShippingOptionsHint");
  return (
    <Reveal open={status === "idle"} className={regionGap(variant)}>
      <div
        data-slot="shipping-options-hint"
        className={cn(
          "flex items-start gap-2 rounded-[12px] bg-muted text-muted-foreground",
          variant === "compact"
            ? "rounded-[10px] px-3 py-2.5 text-[12px]/[16px]"
            : "px-3.5 py-3 text-[12.5px]/[18px]",
          className,
        )}
        {...props}
      >
        <Truck
          aria-hidden="true"
          strokeWidth={1.75}
          className={cn("shrink-0", variant === "compact" ? "size-3.5" : "mt-px size-4")}
        />
        <div className="min-w-0">{children}</div>
      </div>
    </Reveal>
  );
}

export type ShippingOptionsEmptyProps = ComponentProps<"div">;

/**
 * The CEP is outside delivery coverage. Pass a title and one next step as children, such as
 * "Ainda não entregamos em Rio Branco – AC". It is announced when it appears.
 */
export function ShippingOptionsEmpty({ className, children, ...props }: ShippingOptionsEmptyProps) {
  const { variant, status, stateId } = useShippingOptions("ShippingOptionsEmpty");
  return (
    <Reveal open={status === "out-of-coverage"} className={regionGap(variant)}>
      <div
        data-slot="shipping-options-empty"
        className={cn(stateVariants({ variant }), className)}
        {...props}
      >
        <span aria-hidden="true" className={cn(stateIconClass, "bg-muted text-muted-foreground")}>
          <MapPinOff strokeWidth={1.75} />
        </span>
        <div id={stateId("empty")} className={stateBodyClass}>
          {children}
        </div>
      </div>
    </Reveal>
  );
}

export type ShippingOptionsErrorProps = ComponentProps<"div">;

/**
 * The quote failed. Say what happened and compose ShippingOptionsRetry; the CEP stays filled in.
 * It is announced when it appears.
 */
export function ShippingOptionsError({ className, children, ...props }: ShippingOptionsErrorProps) {
  const { variant, status, stateId } = useShippingOptions("ShippingOptionsError");
  return (
    <Reveal open={status === "error"} className={regionGap(variant)}>
      <div
        data-slot="shipping-options-error"
        className={cn(stateVariants({ variant }), className)}
        {...props}
      >
        <span
          aria-hidden="true"
          className={cn(stateIconClass, "bg-destructive/10 text-destructive-ink")}
        >
          <CircleAlert strokeWidth={1.75} />
        </span>
        <div id={stateId("error")} className={stateBodyClass}>
          {children}
        </div>
      </div>
    </Reveal>
  );
}

export type ShippingOptionsRetryProps = ComponentProps<typeof Button>;

/**
 * Asks for the quote again. Pass `onClick` to quote; focus moves to the CEP, since this button
 * leaves with the error.
 */
export function ShippingOptionsRetry({
  children = "Tentar de novo",
  className,
  onClick,
  ...props
}: ShippingOptionsRetryProps) {
  const context = useShippingOptions("ShippingOptionsRetry");
  return (
    <Button
      type="button"
      variant="secondary"
      data-slot="shipping-options-retry"
      className={cn(
        "mt-2 h-7 justify-self-start gap-1.5 rounded-full bg-secondary px-3 text-[12px] font-medium text-secondary-foreground transition-[scale,background-color,color] duration-140 ease-out-quint hover:bg-[color-mix(in_oklab,var(--secondary)_85%,var(--foreground))] focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid active:scale-[0.97] has-[>svg]:px-3 motion-reduce:transition-none motion-reduce:active:scale-100",
        className,
      )}
      {...props}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) context.focusCep();
      }}
    >
      <RotateCw aria-hidden="true" className="size-3.5" strokeWidth={2} />
      {children}
    </Button>
  );
}
