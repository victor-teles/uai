"use client";

import { cva } from "class-variance-authority";
import {
  Barcode,
  Check,
  ChevronDown,
  CircleAlert,
  CreditCard,
  LoaderCircle,
  LockKeyhole,
  QrCode,
  ShoppingBag,
  Store,
  Truck,
  Zap,
} from "lucide-react";
import {
  type ComponentProps,
  createContext,
  type ReactNode,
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
import {
  type Address,
  AddressForm,
  AddressFormCep,
  AddressFormCity,
  AddressFormComplement,
  AddressFormDescription,
  AddressFormDistrict,
  AddressFormFields,
  AddressFormHeader,
  type AddressFormLookupStatus,
  AddressFormNumber,
  type AddressFormProps,
  AddressFormState,
  AddressFormStreet,
  AddressFormTitle,
  type AddressLookupResult,
  EMPTY_ADDRESS,
  getMissingAddressFields,
} from "@/components/uai/address-form";
import { Button } from "@/components/ui/button";
import {
  BoletoPayment,
  BoletoPaymentAmount,
  BoletoPaymentBarcode,
  BoletoPaymentDigitableLine,
  BoletoPaymentHeader,
  type BoletoPaymentProps,
  BoletoPaymentStatusBadge,
  BoletoPaymentTitle,
} from "@/components/ui/uai/boleto-payment";
import { normalizeCep } from "@/components/ui/uai/cep-field";
import {
  CouponField,
  CouponFieldApply,
  CouponFieldControl,
  CouponFieldFeedback,
  CouponFieldInput,
  CouponFieldLabel,
  CouponFieldMessage,
  CouponFieldRemove,
  type CouponFieldStatus,
} from "@/components/ui/uai/coupon-field";
import {
  DocumentField,
  DocumentFieldControl,
  DocumentFieldError,
  DocumentFieldInput,
  DocumentFieldKind,
  DocumentFieldLabel,
  DocumentFieldStatusIcon,
  detectDocumentKind,
  formatDocument,
  isValidDocument,
} from "@/components/ui/uai/document-field";
import {
  FormField,
  FormFieldError,
  FormFieldInput,
  FormFieldLabel,
} from "@/components/ui/uai/form-field";
import {
  InstallmentPicker,
  InstallmentPickerAmount,
  InstallmentPickerCount,
  InstallmentPickerLegend,
  InstallmentPickerOption,
  InstallmentPickerOptions,
  InstallmentPickerTerms,
} from "@/components/ui/uai/installment-picker";
import {
  formatBrl,
  PaymentMethodBadge,
  PaymentMethodDescription,
  PaymentMethodIcon,
  PaymentMethodLabel,
  PaymentMethodList,
  type PaymentMethodListProps,
  PaymentMethodOption,
  PaymentMethodPanel,
  PaymentMethodPicker,
  type PaymentMethodPickerVariant,
  PaymentMethodTotal,
} from "@/components/ui/uai/payment-method-picker";
import {
  formatPhoneBr,
  PhoneFieldBr,
  PhoneFieldBrControl,
  PhoneFieldBrError,
  PhoneFieldBrInput,
  PhoneFieldBrKind,
  PhoneFieldBrLabel,
  PhoneFieldBrPrefix,
  validatePhoneBr,
} from "@/components/ui/uai/phone-field-br";
import {
  PixPayment,
  PixPaymentAmount,
  PixPaymentBody,
  PixPaymentCode,
  PixPaymentCountdown,
  PixPaymentDetails,
  PixPaymentHeader,
  PixPaymentQrCode,
  PixPaymentStatusBadge,
  PixPaymentTitle,
} from "@/components/ui/uai/pix-payment";
import {
  PriceSummary,
  PriceSummaryCode,
  PriceSummaryItem,
  PriceSummaryList,
  PriceSummarySavings,
  PriceSummaryTotal,
} from "@/components/ui/uai/price-summary";
import {
  ShippingOption,
  ShippingOptionDescription,
  ShippingOptionEstimate,
  ShippingOptionIcon,
  ShippingOptionLabel,
  ShippingOptionPrice,
  ShippingOptionReason,
  ShippingOptions,
  ShippingOptionsEmpty,
  ShippingOptionsError,
  ShippingOptionsHint,
  ShippingOptionsList,
  ShippingOptionsRetry,
  type ShippingOptionsStatus,
  ShippingOptionsToggle,
  type ShippingOptionsVariant,
} from "@/components/ui/uai/shipping-options";
import {
  StepIndicator,
  type StepIndicatorStatus,
  StepIndicatorStep,
  StepIndicatorTitle,
} from "@/components/ui/uai/step-indicator";
import { cn } from "@/lib/uai-utils";

/* -------------------------------------------------------------------------------------------------
 * Constants and types
 * -----------------------------------------------------------------------------------------------*/

export const CHECKOUT_BRASIL_VARIANTS = ["stepped", "accordion", "split"] as const;
export type CheckoutBrasilVariant = (typeof CHECKOUT_BRASIL_VARIANTS)[number];

/** The steps in order. The confirmation follows them once the order is placed. */
export const CHECKOUT_BRASIL_STEPS = ["identificacao", "entrega", "pagamento"] as const;
export type CheckoutBrasilStepValue = (typeof CHECKOUT_BRASIL_STEPS)[number];
export type CheckoutBrasilStage = CheckoutBrasilStepValue | "confirmacao";

export const CHECKOUT_BRASIL_PAYMENT_METHODS = ["pix", "card", "boleto"] as const;
export type CheckoutBrasilPaymentMethod = (typeof CHECKOUT_BRASIL_PAYMENT_METHODS)[number];

export type CheckoutBrasilStepStatus = "complete" | "current" | "upcoming";

const STAGE_LABELS: Record<CheckoutBrasilStage, string> = {
  identificacao: "Identificação",
  entrega: "Entrega",
  pagamento: "Pagamento",
  confirmacao: "Confirmação",
};

/** What the shopper entered. Every step keeps its values while another step is open. */
export type CheckoutBrasilValues = {
  email: string;
  /** CPF or CNPJ, unmasked. */
  document: string;
  /** `+55` and the digits typed so far. */
  phone: string;
  address: Address;
  /** The chosen shipping quote's `id`. */
  shipping: string | undefined;
  payment: CheckoutBrasilPaymentMethod;
  /** The chosen installment count, such as "3". */
  installments: string;
};

/** One way to receive the order, as your carrier or store API quoted it for the CEP. */
export type CheckoutBrasilShippingQuote = {
  id: string;
  label: string;
  /** When it arrives, such as "3 a 5 dias úteis". */
  estimate: string;
  /** In reais. Zero reads "Grátis". */
  price: number;
  compareAt?: number;
  /** Who delivers or where to pick up. */
  carrier?: string;
  /** Picks the icon. */
  kind?: "standard" | "express" | "pickup";
  /** Set when the option can't serve this CEP; the option stays visible but disabled. */
  unavailableReason?: string;
};

/** A coupon your API accepted. */
export type CheckoutBrasilCouponResult = {
  code: string;
  /** What it takes off the products, in reais. */
  discount: number;
  /** Replaces the default "CODE aplicado · −R$ 20,00" message. */
  description?: string;
};

/** One card installment plan. Interest is yours to calculate. */
export type CheckoutBrasilInstallment = {
  count: number;
  /** Each installment, in reais. */
  amount: number;
  interestFree: boolean;
  /** The total with interest, when it differs. */
  total?: number;
};

export type CheckoutBrasilTotals = {
  subtotal: number;
  couponDiscount: number;
  /** `null` until a shipping option is chosen. */
  shipping: number | null;
  /** The Pix discount, when Pix is the chosen method. */
  pixDiscount: number;
  /** What the shopper pays with the chosen method. */
  total: number;
  /** The total paid with Pix. */
  pixTotal: number;
  /** The total paid with card or boleto. */
  fullTotal: number;
};

type DateInput = Date | string | number;

/** What your payment API returns once the order exists. */
export type CheckoutBrasilOrderResult = {
  orderNumber: string;
  pix?: {
    /** The BR Code to copy and paste. */
    code: string;
    /** The QR image your payment provider renders, as a URL or data URI. */
    qrCode?: string;
    expiresAt: DateInput;
    /** Fixes the clock so server and client render the same countdown. */
    now?: DateInput;
  };
  boleto?: {
    digitableLine: string;
    dueDate: BoletoPaymentProps["dueDate"];
    now?: BoletoPaymentProps["now"];
  };
};

/** Everything `onPlaceOrder` needs to create the order. */
export type CheckoutBrasilOrder = CheckoutBrasilValues & {
  coupon: string | undefined;
  shippingQuote: CheckoutBrasilShippingQuote | undefined;
  installment: CheckoutBrasilInstallment | undefined;
  totals: CheckoutBrasilTotals;
};

const round = (value: number) => Math.round(value * 100) / 100;

/**
 * The order's totals. The coupon and the Pix discount apply to the products; shipping is added
 * after them.
 */
export function getCheckoutBrasilTotals({
  subtotal,
  couponDiscount = 0,
  shipping,
  payment,
  pixDiscount = 0,
}: {
  subtotal: number;
  couponDiscount?: number;
  shipping: number | null | undefined;
  payment: CheckoutBrasilPaymentMethod;
  /** A fraction, such as 0.05 for 5%. */
  pixDiscount?: number;
}): CheckoutBrasilTotals {
  const discount = round(Math.min(Math.max(couponDiscount, 0), subtotal));
  const products = round(subtotal - discount);
  const pix = round(products * pixDiscount);
  const fullTotal = round(products + (shipping ?? 0));
  const pixTotal = round(fullTotal - pix);
  return {
    subtotal,
    couponDiscount: discount,
    shipping: shipping ?? null,
    pixDiscount: payment === "pix" ? pix : 0,
    total: payment === "pix" ? pixTotal : fullTotal,
    pixTotal,
    fullTotal,
  };
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function emailError(email: string) {
  if (!email.trim()) return "Informe seu e-mail.";
  if (!EMAIL_PATTERN.test(email.trim())) return "Confira o e-mail, como ana@exemplo.com.br.";
  return null;
}

function documentState(value: string) {
  const kind = detectDocumentKind(value);
  const complete = value.length === (kind === "cpf" ? 11 : 14);
  return { kind, complete, valid: complete && isValidDocument(value, kind) };
}

function byDocumentOrder(a: HTMLElement, b: HTMLElement) {
  return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
}

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/* -------------------------------------------------------------------------------------------------
 * Root
 * -----------------------------------------------------------------------------------------------*/

type FieldCheck = () => HTMLElement | null | undefined;

type QuoteState = {
  status: ShippingOptionsStatus;
  cep: string | null;
  quotes: readonly CheckoutBrasilShippingQuote[];
};

type CouponState = {
  status: CouponFieldStatus;
  draft: string;
  applied: CheckoutBrasilCouponResult | undefined;
};

type OrderState =
  | { status: "idle" }
  | { status: "placing" }
  | { status: "error"; error: string }
  | { status: "placed"; receipt: CheckoutBrasilOrderResult };

type CheckoutBrasilContextValue = {
  variant: CheckoutBrasilVariant;
  ids: Record<"title" | "summaryTitle" | "summaryRegion" | "confirmationTitle", string>;
  values: CheckoutBrasilValues;
  setValue: <Key extends keyof CheckoutBrasilValues>(
    key: Key,
    value: CheckoutBrasilValues[Key],
  ) => void;
  setAddress: (address: Address) => void;
  stage: CheckoutBrasilStage;
  completed: ReadonlySet<CheckoutBrasilStepValue>;
  statusOf: (step: CheckoutBrasilStepValue) => CheckoutBrasilStepStatus;
  goTo: (step: CheckoutBrasilStepValue) => void;
  advance: (step: CheckoutBrasilStepValue) => void;
  showErrors: Readonly<Record<CheckoutBrasilStepValue, boolean>>;
  registerCheck: (step: CheckoutBrasilStepValue, key: string, check: FieldCheck) => () => void;
  focusRequest: RefObject<string | null>;
  lookup: { status: AddressFormLookupStatus; result: AddressLookupResult | null };
  lookupCep: (cep: string) => void;
  quote: QuoteState;
  retryQuote: () => void;
  shippingQuote: CheckoutBrasilShippingQuote | undefined;
  coupon: CouponState;
  setCouponDraft: (draft: string) => void;
  applyCoupon: (code: string) => void;
  removeCoupon: () => void;
  pixDiscount: number;
  totals: CheckoutBrasilTotals;
  installmentPlan: readonly CheckoutBrasilInstallment[];
  installment: CheckoutBrasilInstallment | undefined;
  order: OrderState;
  placeRef: RefObject<HTMLButtonElement | null>;
  wide: boolean | null;
};

const CheckoutBrasilContext = createContext<CheckoutBrasilContextValue | null>(null);

function useCheckoutBrasil(part: string) {
  const context = useContext(CheckoutBrasilContext);
  if (!context) throw new Error(`${part} must be used within CheckoutBrasil`);
  return context;
}

const checkoutBrasilVariants = cva(
  "@container/checkout-brasil box-border w-full min-w-0 text-[13px]/[18px] text-foreground",
  {
    variants: {
      variant: {
        stepped: "mx-auto max-w-[560px]",
        accordion: "mx-auto max-w-[600px]",
        split: "",
      },
    },
  },
);

const checkoutBrasilLayoutVariants = cva("grid min-w-0 items-start", {
  variants: {
    variant: {
      stepped: "gap-4",
      accordion: "gap-3",
      split:
        "gap-4 @min-[760px]/checkout-brasil:grid-cols-[minmax(0,1fr)_320px] @min-[760px]/checkout-brasil:grid-rows-[auto_auto_1fr] @min-[760px]/checkout-brasil:gap-x-8",
    },
  },
});

export type CheckoutBrasilProps = Omit<ComponentProps<"section">, "defaultValue" | "onSubmit"> & {
  variant?: CheckoutBrasilVariant;
  /** The products' total before discounts and shipping, in reais. */
  subtotal: number;
  /** The Pix discount on the products as a fraction, such as 0.05 for 5%. */
  pixDiscount?: number;
  defaultValues?: Partial<CheckoutBrasilValues>;
  onValuesChange?: (values: CheckoutBrasilValues) => void;
  onStepChange?: (stage: CheckoutBrasilStage) => void;
  /** Resolves a complete CEP with your address API. `null` means not found. */
  onAddressLookup?: (cep: string) => Promise<AddressLookupResult | null>;
  /** Quotes delivery for the same CEP. `null` or an empty list means out of coverage. */
  onShippingQuote?: (cep: string) => Promise<readonly CheckoutBrasilShippingQuote[] | null>;
  /** Validates a coupon with your API. `null` means it isn't valid. */
  onApplyCoupon?: (code: string) => Promise<CheckoutBrasilCouponResult | null>;
  /** The card plans for a total. Defaults to one payment. */
  installments?: (total: number) => readonly CheckoutBrasilInstallment[];
  /**
   * Creates the order and the charge. Resolve with the order number and the Pix or boleto
   * payload; reject with an `Error` whose message says what to do, such as a declined card.
   */
  onPlaceOrder: (order: CheckoutBrasilOrder) => Promise<CheckoutBrasilOrderResult>;
};

const NO_ERRORS: Record<CheckoutBrasilStepValue, boolean> = {
  identificacao: false,
  entrega: false,
  pagamento: false,
};

/**
 * A Brazilian checkout: identification with CPF or CNPJ and phone, delivery from the CEP with a
 * shipping quote for the same CEP, payment by Pix, card, or boleto, and a confirmation that keeps
 * the Pix code or the boleto. The root owns the step state, the values, and every async status;
 * your APIs answer through the callbacks.
 */
export function CheckoutBrasil({
  variant = "stepped",
  subtotal,
  pixDiscount = 0,
  defaultValues,
  onValuesChange,
  onStepChange,
  onAddressLookup,
  onShippingQuote,
  onApplyCoupon,
  installments,
  onPlaceOrder,
  className,
  children,
  ...props
}: CheckoutBrasilProps) {
  const baseId = useId();
  const rootRef = useRef<HTMLElement>(null);
  const [values, setValues] = useState<CheckoutBrasilValues>(() => ({
    email: "",
    document: "",
    phone: "",
    shipping: undefined,
    payment: "pix",
    installments: "1",
    ...defaultValues,
    address: { ...EMPTY_ADDRESS, ...defaultValues?.address },
  }));
  const [stage, setStage] = useState<CheckoutBrasilStage>("identificacao");
  const [completed, setCompleted] = useState<ReadonlySet<CheckoutBrasilStepValue>>(() => new Set());
  const [showErrors, setShowErrors] = useState(NO_ERRORS);
  const [lookup, setLookup] = useState<CheckoutBrasilContextValue["lookup"]>({
    status: "idle",
    result: null,
  });
  const [quote, setQuote] = useState<QuoteState>({ status: "idle", cep: null, quotes: [] });
  const [coupon, setCoupon] = useState<CouponState>({
    status: "idle",
    draft: "",
    applied: undefined,
  });
  const [order, setOrder] = useState<OrderState>({ status: "idle" });
  const [message, setMessage] = useState("");
  const [wide, setWide] = useState<boolean | null>(null);
  const focusRequest = useRef<string | null>(null);
  const placeRef = useRef<HTMLButtonElement | null>(null);
  const checks = useRef(new Map<CheckoutBrasilStepValue, Map<string, FieldCheck>>());
  const latest = useRef(values);
  latest.current = values;
  const lookupRequest = useRef(0);
  const quoteRequest = useRef(0);
  const couponRequest = useRef(0);
  const mounted = useRef(false);
  const callbacks = useRef({ onAddressLookup, onShippingQuote, onApplyCoupon, onValuesChange });
  callbacks.current = { onAddressLookup, onShippingQuote, onApplyCoupon, onValuesChange };

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  // The summary disclosure only folds on narrow containers.
  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || typeof ResizeObserver === "undefined") return;
    const measure = () => setWide(root.getBoundingClientRect().width >= 760);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  const shippingQuote = quote.quotes.find((option) => option.id === values.shipping);
  const shippingPrice =
    quote.status === "quoted" && shippingQuote && !shippingQuote.unavailableReason
      ? shippingQuote.price
      : null;
  const totals = getCheckoutBrasilTotals({
    subtotal,
    couponDiscount: coupon.applied?.discount,
    shipping: shippingPrice,
    payment: values.payment,
    pixDiscount,
  });
  const installmentPlan = useMemo(
    () =>
      installments?.(totals.fullTotal) ?? [
        { count: 1, amount: totals.fullTotal, interestFree: true },
      ],
    [installments, totals.fullTotal],
  );
  const installment =
    installmentPlan.find((plan) => String(plan.count) === values.installments) ??
    installmentPlan[0];

  const commit = useCallback((next: CheckoutBrasilValues) => {
    latest.current = next;
    setValues(next);
    callbacks.current.onValuesChange?.(next);
  }, []);

  const setValue = <Key extends keyof CheckoutBrasilValues>(
    key: Key,
    value: CheckoutBrasilValues[Key],
  ) => {
    if (latest.current[key] === value) return;
    commit({ ...latest.current, [key]: value });
    if (key === "payment" && order.status === "error") setOrder({ status: "idle" });
  };

  const quoteShipping = useCallback(
    (cep: string) => {
      const quoteFor = callbacks.current.onShippingQuote;
      if (!quoteFor) return;
      const id = ++quoteRequest.current;
      setQuote((current) => ({ ...current, status: "quoting", cep }));
      quoteFor(cep).then(
        (result) => {
          if (!mounted.current || id !== quoteRequest.current) return;
          const quotes = result ?? [];
          const open = quotes.filter((option) => !option.unavailableReason);
          if (open.length === 0) {
            setQuote({ status: "out-of-coverage", cep, quotes: [] });
            return;
          }
          setQuote({ status: "quoted", cep, quotes });
          // Keep the choice when the new quote still offers it; otherwise take the first open one.
          const chosen = latest.current.shipping;
          if (!open.some((option) => option.id === chosen)) {
            commit({ ...latest.current, shipping: open[0]?.id });
          }
        },
        () => {
          if (!mounted.current || id !== quoteRequest.current) return;
          setQuote((current) => ({ ...current, status: "error", cep }));
        },
      );
    },
    [commit],
  );

  // A CEP that arrives with the default values is quoted once, on mount.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs for the initial CEP only.
  useEffect(() => {
    const cep = normalizeCep(latest.current.address.cep);
    if (cep.length === 8) quoteShipping(cep);
  }, []);

  const setAddress = (address: Address) => {
    commit({ ...latest.current, address });
    // The quote belongs to its CEP; a different CEP waits for its own quote.
    const cep = normalizeCep(address.cep);
    if (quote.cep !== null && cep !== quote.cep) {
      quoteRequest.current += 1;
      setQuote((current) => ({ ...current, status: "idle", cep: null }));
    }
  };

  const lookupCep = (cep: string) => {
    quoteShipping(cep);
    const resolve = callbacks.current.onAddressLookup;
    if (!resolve) return;
    const id = ++lookupRequest.current;
    setLookup({ status: "looking-up", result: null });
    resolve(cep).then(
      (result) => {
        if (!mounted.current || id !== lookupRequest.current) return;
        setLookup({
          status: !result ? "not-found" : result.street?.trim() ? "found" : "partial",
          result,
        });
      },
      () => {
        if (mounted.current && id === lookupRequest.current) {
          setLookup({ status: "error", result: null });
        }
      },
    );
  };

  const retryQuote = () => {
    const cep = normalizeCep(latest.current.address.cep);
    if (cep.length === 8) quoteShipping(cep);
  };

  const applyCoupon = (code: string) => {
    const validate = callbacks.current.onApplyCoupon;
    const id = ++couponRequest.current;
    setCoupon((current) => ({ ...current, status: "applying", draft: code }));
    const fail = () => {
      if (mounted.current && id === couponRequest.current) {
        setCoupon((current) => ({ ...current, status: "error" }));
      }
    };
    if (!validate) return fail();
    validate(code).then((result) => {
      if (!mounted.current || id !== couponRequest.current) return;
      if (!result) return fail();
      setCoupon({ status: "applied", draft: result.code, applied: result });
    }, fail);
  };

  const removeCoupon = () => {
    couponRequest.current += 1;
    setCoupon({ status: "idle", draft: "", applied: undefined });
  };

  const changeStage = (next: CheckoutBrasilStage) => {
    focusRequest.current = next === "confirmacao" ? "confirmation" : next;
    setStage(next);
    onStepChange?.(next);
    if (next !== "confirmacao") {
      const index = CHECKOUT_BRASIL_STEPS.indexOf(next);
      setMessage(`Etapa ${index + 1} de ${CHECKOUT_BRASIL_STEPS.length}: ${STAGE_LABELS[next]}.`);
    }
  };

  const goTo = (step: CheckoutBrasilStepValue) => {
    if (step === stage || order.status === "placed" || order.status === "placing") return;
    changeStage(step);
  };

  const placeOrder = () => {
    if (order.status === "placing" || order.status === "placed") return;
    setOrder({ status: "placing" });
    const current = latest.current;
    onPlaceOrder({
      ...current,
      coupon: coupon.applied?.code,
      shippingQuote,
      installment: current.payment === "card" ? installment : undefined,
      totals,
    }).then(
      (receipt) => {
        if (!mounted.current) return;
        setCompleted(new Set(CHECKOUT_BRASIL_STEPS));
        setOrder({ status: "placed", receipt });
        changeStage("confirmacao");
        setMessage(`Pedido nº ${receipt.orderNumber} recebido.`);
      },
      (error: unknown) => {
        if (!mounted.current) return;
        setOrder({
          status: "error",
          error:
            error instanceof Error && error.message
              ? error.message
              : "Não deu para concluir o pagamento. Confira os dados e tente de novo.",
        });
        // The button kept focus while it was busy; make sure it has it after a decline.
        window.requestAnimationFrame(() => placeRef.current?.focus());
      },
    );
  };

  const advance = (step: CheckoutBrasilStepValue) => {
    if (order.status === "placing" || order.status === "placed") return;
    const failing = [...(checks.current.get(step)?.values() ?? [])]
      .map((check) => check())
      .filter((element): element is HTMLElement => Boolean(element));
    if (failing.length > 0) {
      setShowErrors((current) => (current[step] ? current : { ...current, [step]: true }));
      failing.sort(byDocumentOrder)[0]?.focus();
      return;
    }
    if (step === "pagamento") return placeOrder();
    const done = new Set(completed).add(step);
    setCompleted(done);
    const index = CHECKOUT_BRASIL_STEPS.indexOf(step);
    // After an edit, go to the first step still open, so finished steps are not repeated.
    const next =
      CHECKOUT_BRASIL_STEPS.find(
        (candidate, position) => position > index && !done.has(candidate),
      ) ?? "pagamento";
    changeStage(next);
  };

  const registerCheck = useCallback(
    (step: CheckoutBrasilStepValue, key: string, check: FieldCheck) => {
      const map = checks.current.get(step) ?? new Map<string, FieldCheck>();
      checks.current.set(step, map);
      map.set(key, check);
      return () => {
        map.delete(key);
      };
    },
    [],
  );

  const statusOf = (step: CheckoutBrasilStepValue): CheckoutBrasilStepStatus => {
    if (order.status === "placed") return "complete";
    if (step === stage) return "current";
    return completed.has(step) ? "complete" : "upcoming";
  };

  // Announce what the shopper will pay whenever it changes, but not on the first render.
  const announcedTotal = useRef(totals.total);
  useEffect(() => {
    if (announcedTotal.current === totals.total) return;
    announcedTotal.current = totals.total;
    if (order.status === "placed") return;
    setMessage(`Total atualizado: ${formatBrl(totals.total)}.`);
  }, [totals.total, order.status]);

  return (
    <CheckoutBrasilContext.Provider
      value={{
        variant,
        ids: {
          title: `${baseId}-title`,
          summaryTitle: `${baseId}-summary-title`,
          summaryRegion: `${baseId}-summary-region`,
          confirmationTitle: `${baseId}-confirmation-title`,
        },
        values,
        setValue,
        setAddress,
        stage,
        completed,
        statusOf,
        goTo,
        advance,
        showErrors,
        registerCheck,
        focusRequest,
        lookup,
        lookupCep,
        quote,
        retryQuote,
        shippingQuote,
        coupon,
        setCouponDraft: (draft) => setCoupon((current) => ({ ...current, draft })),
        applyCoupon,
        removeCoupon,
        pixDiscount,
        totals,
        installmentPlan,
        installment,
        order,
        placeRef,
        wide,
      }}
    >
      <section
        aria-labelledby={`${baseId}-title`}
        data-slot="checkout-brasil"
        className={cn(checkoutBrasilVariants({ variant }), className)}
        {...props}
        ref={rootRef}
        data-variant={variant}
        data-stage={stage}
      >
        <div
          data-slot="checkout-brasil-layout"
          className={checkoutBrasilLayoutVariants({ variant })}
        >
          {children}
        </div>
        <p role="status" aria-live="polite" aria-atomic="true" className="sr-only">
          {message}
        </p>
      </section>
    </CheckoutBrasilContext.Provider>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Header and progress
 * -----------------------------------------------------------------------------------------------*/

export type CheckoutBrasilHeaderProps = ComponentProps<"header">;

export function CheckoutBrasilHeader({ className, ...props }: CheckoutBrasilHeaderProps) {
  const { variant } = useCheckoutBrasil("CheckoutBrasilHeader");
  return (
    <header
      data-slot="checkout-brasil-header"
      className={cn(
        "grid min-w-0 gap-1",
        variant === "split" && "order-first @min-[760px]/checkout-brasil:col-span-2",
        className,
      )}
      {...props}
    />
  );
}

export type CheckoutBrasilTitleProps = ComponentProps<"h2">;

export function CheckoutBrasilTitle({
  children = "Finalizar compra",
  className,
  ...props
}: CheckoutBrasilTitleProps) {
  const { ids } = useCheckoutBrasil("CheckoutBrasilTitle");
  return (
    <h2
      data-slot="checkout-brasil-title"
      className={cn("m-0 text-[22px]/[1.2] font-semibold tracking-[-0.015em]", className)}
      {...props}
      id={ids.title}
    >
      {children}
    </h2>
  );
}

export type CheckoutBrasilDescriptionProps = ComponentProps<"p">;

export function CheckoutBrasilDescription({ className, ...props }: CheckoutBrasilDescriptionProps) {
  useCheckoutBrasil("CheckoutBrasilDescription");
  return (
    <p
      data-slot="checkout-brasil-description"
      className={cn("m-0 text-pretty text-muted-foreground", className)}
      {...props}
    />
  );
}

const STAGES: readonly CheckoutBrasilStage[] = [...CHECKOUT_BRASIL_STEPS, "confirmacao"];

const STAGE_STATUS_TEXT: Partial<Record<StepIndicatorStatus, string>> = {
  complete: ", concluída",
  current: ", etapa atual",
};

export type CheckoutBrasilProgressProps = Omit<ComponentProps<"ol">, "children"> & {
  /** Replaces the default step names. */
  labels?: Partial<Record<CheckoutBrasilStage, string>>;
};

/**
 * The step progress for Stepped (a ruled row) and Split (pills). Finished steps are buttons that
 * reopen them. Below 480px only the current step keeps its name, so the row never wraps.
 * Accordion shows its progress in the steps themselves and renders nothing here.
 */
export function CheckoutBrasilProgress({
  labels,
  className,
  "aria-label": ariaLabel = "Etapas da compra",
  ...props
}: CheckoutBrasilProgressProps) {
  const context = useCheckoutBrasil("CheckoutBrasilProgress");
  if (context.variant === "accordion") return null;
  const placed = context.order.status === "placed";
  const stepped = context.variant === "stepped";
  return (
    <StepIndicator
      variant={stepped ? "horizontal" : "compact"}
      aria-label={ariaLabel}
      data-slot="checkout-brasil-progress"
      className={cn(
        "min-w-0 flex-nowrap",
        !stepped && "gap-1 @min-[760px]/checkout-brasil:col-span-2",
        className,
      )}
      {...props}
    >
      {STAGES.map((stage, index) => {
        const status: StepIndicatorStatus =
          stage === "confirmacao" ? (placed ? "current" : "upcoming") : context.statusOf(stage);
        const label = labels?.[stage] ?? STAGE_LABELS[stage];
        const reopen =
          stage !== "confirmacao" &&
          status === "complete" &&
          !placed &&
          context.order.status !== "placing";
        const content = (
          <>
            <span
              aria-hidden="true"
              className={cn(
                "mr-1.5 tabular-nums",
                status === "current" ? "text-foreground" : "text-subtle-foreground",
              )}
            >
              {index + 1}
            </span>
            <span
              className={cn(
                status !== "current" && "@max-[479px]/checkout-brasil:sr-only",
                "truncate",
              )}
            >
              {label}
            </span>
            <span className="sr-only">{STAGE_STATUS_TEXT[status] ?? ""}</span>
          </>
        );
        return (
          <StepIndicatorStep
            key={stage}
            status={status}
            data-slot="checkout-brasil-progress-step"
            // The primitive's own status caption is in English; the Portuguese one is in the title.
            className={cn(
              "min-w-0 [&>span:last-child]:hidden",
              stepped ? "flex-[1_1_0]" : "shrink",
              // Below 480px only the current stage shows its name, so it takes the larger share.
              status === "current" &&
                (stepped ? "@max-[479px]/checkout-brasil:flex-[3_1_0]" : "shrink-0"),
            )}
          >
            {reopen ? (
              <Button
                type="button"
                variant="ghost"
                onClick={() => context.goTo(stage)}
                className="h-auto min-w-0 justify-start gap-0 rounded-[6px] p-0 text-left text-[13px]/[18px] font-medium text-foreground underline-offset-4 shadow-none transition-[scale,color] duration-140 ease-out-quint hover:bg-transparent hover:underline focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100 dark:hover:bg-transparent"
              >
                <StepIndicatorTitle className="flex min-w-0 items-baseline">
                  {content}
                  <span className="sr-only">. Alterar</span>
                </StepIndicatorTitle>
              </Button>
            ) : (
              <StepIndicatorTitle className="flex min-w-0 items-baseline">
                {content}
              </StepIndicatorTitle>
            )}
          </StepIndicatorStep>
        );
      })}
    </StepIndicator>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Steps
 * -----------------------------------------------------------------------------------------------*/

export type CheckoutBrasilStepsProps = ComponentProps<"div">;

/** The steps. They leave once the order is placed and the confirmation takes their place. */
export function CheckoutBrasilSteps({ className, ...props }: CheckoutBrasilStepsProps) {
  const context = useCheckoutBrasil("CheckoutBrasilSteps");
  if (context.order.status === "placed") return null;
  return (
    <div
      data-slot="checkout-brasil-steps"
      className={cn(
        "grid min-w-0",
        context.variant === "accordion" ? "gap-2.5" : "gap-3",
        className,
      )}
      {...props}
    />
  );
}

type StepContextValue = {
  value: CheckoutBrasilStepValue;
  index: number;
  status: CheckoutBrasilStepStatus;
  titleId: string;
  contentId: string;
};

const StepContext = createContext<StepContextValue | null>(null);

function useStep(part: string) {
  const context = useContext(StepContext);
  if (!context) throw new Error(`${part} must be used within CheckoutBrasilStep`);
  return context;
}

/** Registers a field's check with its step: it returns the element to focus when it fails. */
function useStepCheck(step: CheckoutBrasilStepValue, key: string, check: FieldCheck) {
  const { registerCheck } = useCheckoutBrasil("CheckoutBrasil field");
  const latestCheck = useRef(check);
  latestCheck.current = check;
  useEffect(
    () => registerCheck(step, key, () => latestCheck.current()),
    [registerCheck, step, key],
  );
}

const stepVariants = cva("min-w-0 border bg-card", {
  variants: {
    variant: {
      stepped:
        "grid gap-5 rounded-[14px] border-border p-5 animate-in fade-in-0 duration-200 ease-out motion-reduce:animate-none",
      split:
        "grid gap-5 rounded-[14px] border-border p-5 animate-in fade-in-0 duration-200 ease-out motion-reduce:animate-none",
      accordion:
        "grid rounded-[14px] transition-[border-color,background-color] duration-200 ease-out motion-reduce:transition-none",
    },
    status: {
      current: "",
      complete: "",
      upcoming: "",
    },
  },
  compoundVariants: [
    { variant: "accordion", status: "current", className: "border-border-strong" },
    { variant: "accordion", status: "complete", className: "border-border" },
    { variant: "accordion", status: "upcoming", className: "border-border bg-card/60" },
  ],
});

export type CheckoutBrasilStepProps = ComponentProps<"section"> & {
  value: CheckoutBrasilStepValue;
};

/**
 * One step. Stepped and Split show only the current step; Accordion stacks every step and folds
 * the finished ones into a one-line summary. Every step stays mounted, so its values, inline
 * errors, and complete mark survive an edit.
 */
export function CheckoutBrasilStep({ value, className, ...props }: CheckoutBrasilStepProps) {
  const context = useCheckoutBrasil("CheckoutBrasilStep");
  const id = useId();
  const status = context.statusOf(value);
  const index = CHECKOUT_BRASIL_STEPS.indexOf(value);
  const hidden = context.variant !== "accordion" && status !== "current";
  return (
    <StepContext.Provider
      value={{ value, index, status, titleId: `${id}-title`, contentId: `${id}-content` }}
    >
      <section
        aria-labelledby={`${id}-title`}
        className={cn(stepVariants({ variant: context.variant, status }), className)}
        {...props}
        data-slot="checkout-brasil-step"
        data-step={value}
        data-status={status}
        hidden={hidden}
      />
    </StepContext.Provider>
  );
}

export type CheckoutBrasilStepHeaderProps = ComponentProps<"header">;

/** The title row: the title, then in Accordion the summary and Alterar once the step is done. */
export function CheckoutBrasilStepHeader({ className, ...props }: CheckoutBrasilStepHeaderProps) {
  const context = useCheckoutBrasil("CheckoutBrasilStepHeader");
  useStep("CheckoutBrasilStepHeader");
  return (
    <header
      data-slot="checkout-brasil-step-header"
      className={cn(
        "grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5",
        context.variant === "accordion" && "min-h-14 px-4 py-3",
        className,
      )}
      {...props}
    />
  );
}

export type CheckoutBrasilStepTitleProps = ComponentProps<"h3">;

/** The step heading. It takes focus whenever its step opens through Continuar, Voltar, or Alterar. */
export function CheckoutBrasilStepTitle({
  children,
  className,
  ...props
}: CheckoutBrasilStepTitleProps) {
  const context = useCheckoutBrasil("CheckoutBrasilStepTitle");
  const step = useStep("CheckoutBrasilStepTitle");
  const ref = useRef<HTMLHeadingElement>(null);
  const { focusRequest } = context;
  useEffect(() => {
    if (step.status === "current" && focusRequest.current === step.value) {
      focusRequest.current = null;
      ref.current?.focus();
    }
  }, [step.status, step.value, focusRequest]);
  // A reopened step keeps its check: editing it does not undo the work already done.
  const complete = step.status === "complete" || context.completed.has(step.value);
  return (
    <h3
      tabIndex={-1}
      data-slot="checkout-brasil-step-title"
      className={cn(
        "col-start-1 m-0 flex min-w-0 items-center gap-2.5 rounded-[6px] text-[14px]/5 font-medium outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring",
        step.status === "upcoming" ? "text-muted-foreground" : "text-foreground",
        className,
      )}
      {...props}
      ref={ref}
      id={step.titleId}
    >
      <span
        aria-hidden="true"
        className={cn(
          "grid size-5 shrink-0 place-items-center rounded-full text-[11px] font-medium tabular-nums transition-colors duration-200 ease-out motion-reduce:transition-none",
          complete
            ? "bg-success/14 text-success-ink"
            : step.status === "current"
              ? "bg-foreground text-background"
              : "bg-muted text-muted-foreground",
        )}
      >
        {complete ? (
          <Check
            className="size-3 animate-in fade-in-0 zoom-in-50 duration-200 ease-out-quint motion-reduce:animate-none"
            strokeWidth={2.5}
          />
        ) : (
          step.index + 1
        )}
      </span>
      <span className="min-w-0 truncate">{children ?? STAGE_LABELS[step.value]}</span>
      {complete ? <span className="sr-only">, concluída</span> : null}
    </h3>
  );
}

function defaultStepSummary(
  step: CheckoutBrasilStepValue,
  context: CheckoutBrasilContextValue,
): string {
  const { values } = context;
  if (step === "identificacao") {
    const { kind } = documentState(values.document);
    return [
      values.email.trim(),
      values.document ? formatDocument(values.document, kind) : "",
      values.phone ? formatPhoneBr(values.phone) : "",
    ]
      .filter(Boolean)
      .join(" · ");
  }
  if (step === "entrega") {
    const { address } = values;
    const number = address.noNumber ? "S/N" : address.number.trim();
    const place = [
      [address.street.trim(), number].filter(Boolean).join(", "),
      [address.city.trim(), address.state].filter(Boolean).join("/"),
    ]
      .filter(Boolean)
      .join(" – ");
    const shipping = context.shippingQuote;
    return [
      place,
      shipping
        ? `${shipping.label}, ${shipping.price === 0 ? "grátis" : formatBrl(shipping.price)}`
        : "",
    ]
      .filter(Boolean)
      .join(" · ");
  }
  return STAGE_LABELS[step];
}

export type CheckoutBrasilStepSummaryProps = ComponentProps<"p">;

/** Accordion only: what the finished step holds, on one line. Children replace the default. */
export function CheckoutBrasilStepSummary({
  children,
  className,
  ...props
}: CheckoutBrasilStepSummaryProps) {
  const context = useCheckoutBrasil("CheckoutBrasilStepSummary");
  const step = useStep("CheckoutBrasilStepSummary");
  if (context.variant !== "accordion" || step.status !== "complete") return null;
  return (
    <p
      data-slot="checkout-brasil-step-summary"
      className={cn(
        "col-start-1 m-0 min-w-0 truncate pl-[30px] text-[12.5px]/[18px] text-muted-foreground animate-in fade-in-0 duration-200 ease-out motion-reduce:animate-none",
        className,
      )}
      {...props}
    >
      {children ?? defaultStepSummary(step.value, context)}
    </p>
  );
}

const pillBase =
  "rounded-full font-medium shadow-none [transition:background-color_120ms_ease-out,filter_120ms_ease-out,scale_140ms_cubic-bezier(0.23,1,0.32,1)] focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100";
const secondaryPill =
  "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklab,var(--secondary)_85%,var(--foreground))]";

export type CheckoutBrasilStepEditProps = ComponentProps<typeof Button>;

/** Accordion only: reopens a finished step with everything it held. */
export function CheckoutBrasilStepEdit({
  children = "Alterar",
  className,
  onClick,
  ...props
}: CheckoutBrasilStepEditProps) {
  const context = useCheckoutBrasil("CheckoutBrasilStepEdit");
  const step = useStep("CheckoutBrasilStepEdit");
  if (context.variant !== "accordion" || step.status !== "complete") return null;
  return (
    <Button
      type="button"
      variant="secondary"
      data-slot="checkout-brasil-step-edit"
      aria-describedby={step.titleId}
      className={cn(
        pillBase,
        secondaryPill,
        "col-start-2 row-span-2 row-start-1 h-7 px-3 text-[12px] has-[>svg]:px-3 animate-in fade-in-0 duration-200 ease-out motion-reduce:animate-none",
        className,
      )}
      {...props}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) context.goTo(step.value);
      }}
    >
      {children}
    </Button>
  );
}

/** Opens with `grid-template-rows` and clips only while it moves, so focus rings stay visible. */
function Collapse({ open, children }: { open: boolean; children: ReactNode }) {
  const [settled, setSettled] = useState(open);
  useEffect(() => {
    if (!open) return setSettled(false);
    const timer = window.setTimeout(() => setSettled(true), 300);
    return () => window.clearTimeout(timer);
  }, [open]);
  return (
    <div
      data-slot="checkout-brasil-collapse"
      data-state={open ? "open" : "closed"}
      aria-hidden={!open || undefined}
      inert={!open}
      className={cn(
        "grid min-w-0 transition-[grid-template-rows,opacity] duration-300 ease-out-quint motion-reduce:transition-none",
        open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
      )}
    >
      <div className={cn("min-h-0 min-w-0", !(open && settled) && "overflow-hidden")}>
        {children}
      </div>
    </div>
  );
}

export type CheckoutBrasilStepContentProps = ComponentProps<"form">;

/**
 * The step's fields, as a form with no browser validation: Continuar (or Enter) checks every
 * field in the step, shows each failure inline, and moves focus to the first one.
 */
export function CheckoutBrasilStepContent({
  className,
  onSubmit,
  ...props
}: CheckoutBrasilStepContentProps) {
  const context = useCheckoutBrasil("CheckoutBrasilStepContent");
  const step = useStep("CheckoutBrasilStepContent");
  const accordion = context.variant === "accordion";
  const form = (
    <form
      aria-labelledby={step.titleId}
      data-slot="checkout-brasil-step-content"
      className={cn("grid min-w-0 gap-4", accordion && "px-4 pt-1 pb-4", className)}
      {...props}
      id={step.contentId}
      noValidate
      onSubmit={(event) => {
        onSubmit?.(event);
        if (event.defaultPrevented) return;
        event.preventDefault();
        context.advance(step.value);
      }}
    />
  );
  return accordion ? <Collapse open={step.status === "current"}>{form}</Collapse> : form;
}

export type CheckoutBrasilFieldRowProps = ComponentProps<"div">;

/** Two fields side by side from 420px; one column below. */
export function CheckoutBrasilFieldRow({ className, ...props }: CheckoutBrasilFieldRowProps) {
  return (
    <div
      data-slot="checkout-brasil-field-row"
      className={cn(
        "grid min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,200px),1fr))] items-start gap-3",
        className,
      )}
      {...props}
    />
  );
}

export type CheckoutBrasilStepActionsProps = ComponentProps<"div">;

export function CheckoutBrasilStepActions({ className, ...props }: CheckoutBrasilStepActionsProps) {
  useStep("CheckoutBrasilStepActions");
  return (
    <div
      data-slot="checkout-brasil-step-actions"
      className={cn("flex min-w-0 flex-wrap items-center justify-end gap-2 pt-1", className)}
      {...props}
    />
  );
}

export type CheckoutBrasilBackProps = ComponentProps<typeof Button>;

/** Stepped and Split: returns to the previous step, which keeps its values and complete mark. */
export function CheckoutBrasilBack({
  children = "Voltar",
  className,
  onClick,
  ...props
}: CheckoutBrasilBackProps) {
  const context = useCheckoutBrasil("CheckoutBrasilBack");
  const step = useStep("CheckoutBrasilBack");
  const previous = CHECKOUT_BRASIL_STEPS[step.index - 1];
  if (context.variant === "accordion" || !previous) return null;
  return (
    <Button
      type="button"
      variant="secondary"
      data-slot="checkout-brasil-back"
      className={cn(pillBase, secondaryPill, "mr-auto h-10 px-4 text-[13px]", className)}
      {...props}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) context.goTo(previous);
      }}
    >
      {children}
    </Button>
  );
}

export type CheckoutBrasilContinueProps = ComponentProps<typeof Button> & {
  /** Shown while the order is placed, in the same cell so the pill keeps its width. */
  pendingLabel?: ReactNode;
};

/**
 * The step's single primary action: "Continuar", and "Finalizar pedido" on Pagamento, which places
 * the order and reads "Processando…" until your API answers.
 */
export function CheckoutBrasilContinue({
  children,
  pendingLabel = "Processando…",
  className,
  onClick,
  ...props
}: CheckoutBrasilContinueProps) {
  const context = useCheckoutBrasil("CheckoutBrasilContinue");
  const step = useStep("CheckoutBrasilContinue");
  const last = step.value === "pagamento";
  const pending = last && context.order.status === "placing";
  return (
    <Button
      data-slot="checkout-brasil-continue"
      className={cn(
        pillBase,
        "h-10 min-w-[136px] bg-primary px-5 text-[13px] text-primary-foreground hover:bg-primary hover:brightness-108 aria-busy:cursor-progress aria-busy:hover:brightness-100",
        className,
      )}
      {...props}
      ref={last ? context.placeRef : undefined}
      type="submit"
      aria-busy={pending || undefined}
      aria-disabled={pending || undefined}
      onClick={(event) => {
        onClick?.(event);
        if (pending) event.preventDefault();
      }}
    >
      <span className="grid place-items-center [grid-template-areas:'label'] *:[grid-area:label]">
        <span className={cn(pending && "invisible")}>
          {children ?? (last ? "Finalizar pedido" : "Continuar")}
        </span>
        <span
          aria-hidden={!pending || undefined}
          className={cn("inline-flex items-center gap-1.5", !pending && "invisible")}
        >
          <LoaderCircle
            aria-hidden="true"
            className="size-3.5 motion-safe:animate-spin motion-safe:[animation-duration:900ms]"
          />
          {pendingLabel}
        </span>
      </span>
    </Button>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Identificação
 * -----------------------------------------------------------------------------------------------*/

export type CheckoutBrasilEmailProps = Omit<
  ComponentProps<typeof FormField>,
  "value" | "defaultValue" | "onValueChange" | "invalid" | "children"
> & {
  label?: ReactNode;
  placeholder?: string;
};

/** E-mail, required, checked for an @ and a domain. */
export function CheckoutBrasilEmail({
  label = "E-mail",
  placeholder = "voce@exemplo.com.br",
  className,
  ...props
}: CheckoutBrasilEmailProps) {
  const context = useCheckoutBrasil("CheckoutBrasilEmail");
  const step = useStep("CheckoutBrasilEmail");
  const inputRef = useRef<HTMLInputElement>(null);
  const error = emailError(context.values.email);
  useStepCheck(step.value, "email", () => (error ? inputRef.current : null));
  return (
    <FormField
      data-slot="checkout-brasil-email"
      variant="outlined"
      className={cn("gap-0", className)}
      {...props}
      value={context.values.email}
      onValueChange={(next) => context.setValue("email", next)}
      invalid={context.showErrors[step.value] && Boolean(error)}
    >
      <FormFieldLabel className="mb-1.5 text-[12px] leading-4 font-medium text-muted-foreground">
        {label}
      </FormFieldLabel>
      <FormFieldInput
        ref={inputRef}
        type="email"
        name="email"
        inputMode="email"
        autoComplete="email"
        aria-required
        placeholder={placeholder}
        className="h-[42px] rounded-[14px] border-border bg-card px-3.5 dark:bg-card"
      />
      <FormFieldError className="mt-2 px-1">{error}</FormFieldError>
    </FormField>
  );
}

export type CheckoutBrasilDocumentProps = Omit<ComponentProps<"div">, "children"> & {
  label?: ReactNode;
};

/** CPF or CNPJ through Document Field: masked, check-digit validated, with the detected type. */
export function CheckoutBrasilDocument({
  label,
  className,
  ...props
}: CheckoutBrasilDocumentProps) {
  const context = useCheckoutBrasil("CheckoutBrasilDocument");
  const step = useStep("CheckoutBrasilDocument");
  const ref = useRef<HTMLDivElement>(null);
  const value = context.values.document;
  const { kind, complete, valid } = documentState(value);
  useStepCheck(step.value, "document", () =>
    valid ? null : ref.current?.querySelector<HTMLInputElement>("input"),
  );
  const forced = context.showErrors[step.value] && !valid;
  const message = !value
    ? "Informe o CPF ou o CNPJ."
    : !complete
      ? `Digite o ${kind === "cpf" ? "CPF" : "CNPJ"} completo.`
      : undefined;
  return (
    <div
      ref={ref}
      data-slot="checkout-brasil-document"
      className={cn("min-w-0", className)}
      {...props}
    >
      <DocumentField
        variant="rounded"
        accept="any"
        value={value}
        onValueChange={(next) => context.setValue("document", next)}
        invalid={forced}
      >
        <DocumentFieldLabel>{label}</DocumentFieldLabel>
        <DocumentFieldControl>
          <DocumentFieldInput name="documento" aria-required />
          <DocumentFieldStatusIcon />
          <DocumentFieldKind />
        </DocumentFieldControl>
        <DocumentFieldError>{forced ? message : undefined}</DocumentFieldError>
      </DocumentField>
    </div>
  );
}

export type CheckoutBrasilPhoneProps = Omit<ComponentProps<"div">, "children"> & {
  label?: ReactNode;
};

/** The phone through Brazilian Phone Field: mobile or landline with DDD, sent as E.164. */
export function CheckoutBrasilPhone({
  label = "Celular",
  className,
  ...props
}: CheckoutBrasilPhoneProps) {
  const context = useCheckoutBrasil("CheckoutBrasilPhone");
  const step = useStep("CheckoutBrasilPhone");
  const ref = useRef<HTMLDivElement>(null);
  const valid = validatePhoneBr(context.values.phone).valid;
  useStepCheck(step.value, "phone", () =>
    valid ? null : ref.current?.querySelector<HTMLInputElement>("input:not([type=hidden])"),
  );
  return (
    <div
      ref={ref}
      data-slot="checkout-brasil-phone"
      className={cn("min-w-0", className)}
      {...props}
    >
      <PhoneFieldBr
        variant="prefix"
        name="telefone"
        required
        value={context.values.phone}
        onValueChange={(next) => context.setValue("phone", next)}
        invalid={context.showErrors[step.value] && !valid}
      >
        <PhoneFieldBrLabel>{label}</PhoneFieldBrLabel>
        <PhoneFieldBrControl>
          <PhoneFieldBrPrefix />
          <PhoneFieldBrInput />
          <PhoneFieldBrKind />
        </PhoneFieldBrControl>
        <PhoneFieldBrError />
      </PhoneFieldBr>
    </div>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Entrega
 * -----------------------------------------------------------------------------------------------*/

export type CheckoutBrasilAddressProps = Omit<
  AddressFormProps,
  | "variant"
  | "value"
  | "defaultValue"
  | "onValueChange"
  | "lookupStatus"
  | "lookupResult"
  | "onLookup"
>;

/**
 * The delivery address through Address Form, without its card: the CEP lookup fills the street,
 * and the same CEP quotes shipping, so it is asked once. Children replace the default fields.
 */
export function CheckoutBrasilAddress({
  children,
  className,
  ...props
}: CheckoutBrasilAddressProps) {
  const context = useCheckoutBrasil("CheckoutBrasilAddress");
  const step = useStep("CheckoutBrasilAddress");
  const ref = useRef<HTMLDivElement>(null);
  const { address } = context.values;

  useStepCheck(step.value, "address", () => {
    const root = ref.current;
    if (!root) return null;
    const cepComplete = normalizeCep(address.cep).length === 8;
    if (cepComplete && getMissingAddressFields(address).length === 0) return null;
    // Address Form reveals its inline errors on `invalid` events, which checkValidity()
    // fires without the browser's bubble.
    let first: HTMLElement | null = null;
    for (const control of root.querySelectorAll<HTMLInputElement>("input, select, textarea")) {
      if (!control.checkValidity() && !first) first = control;
    }
    if (!cepComplete)
      return root.querySelector<HTMLInputElement>('[data-slot="address-form-cep"] input');
    if (first?.dataset.addressField === "state") {
      return root.querySelector<HTMLElement>('[data-slot="address-form-state"] button');
    }
    return first;
  });

  return (
    <div ref={ref} data-slot="checkout-brasil-address" className="min-w-0">
      <AddressForm
        variant="split"
        value={address}
        onValueChange={context.setAddress}
        lookupStatus={context.lookup.status}
        lookupResult={context.lookup.result}
        onLookup={context.lookupCep}
        disabled={context.order.status === "placing"}
        className={cn(
          "gap-4 rounded-none border-0 bg-transparent p-0 @[720px]:grid-cols-1",
          className,
        )}
        {...props}
      >
        {children ?? (
          <>
            <AddressFormHeader>
              <AddressFormTitle className="text-[13px] leading-[18px] font-medium">
                Endereço de entrega
              </AddressFormTitle>
              <AddressFormDescription>
                Comece pelo CEP. A gente completa o endereço e calcula o frete.
              </AddressFormDescription>
            </AddressFormHeader>
            <AddressFormFields>
              <AddressFormCep />
              <AddressFormStreet />
              <AddressFormNumber />
              <AddressFormComplement />
              <AddressFormDistrict />
              <AddressFormCity />
              <AddressFormState />
            </AddressFormFields>
          </>
        )}
      </AddressForm>
    </div>
  );
}

const shippingVariants: Record<CheckoutBrasilVariant, ShippingOptionsVariant> = {
  stepped: "list",
  accordion: "compact",
  split: "cards",
};

const shippingIcons = { standard: Truck, express: Zap, pickup: Store };

export type CheckoutBrasilShippingProps = Omit<ComponentProps<"div">, "children"> & {
  label?: ReactNode;
};

/**
 * Shipping Options quoted for the address's CEP: the quote starts with the address lookup, and
 * a new CEP clears it until its own quote arrives.
 */
export function CheckoutBrasilShipping({
  label = "Forma de entrega",
  className,
  ...props
}: CheckoutBrasilShippingProps) {
  const context = useCheckoutBrasil("CheckoutBrasilShipping");
  const step = useStep("CheckoutBrasilShipping");
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const { quote, shippingQuote } = context;
  const valid = quote.status === "quoted" && shippingQuote && !shippingQuote.unavailableReason;
  const focusCep = () =>
    ref.current
      ?.closest('[data-slot="checkout-brasil-step"]')
      ?.querySelector<HTMLInputElement>('[data-slot="address-form-cep"] input') ?? null;

  useStepCheck(step.value, "shipping", () => {
    if (valid) return null;
    if (quote.status === "quoted") {
      return ref.current?.querySelector<HTMLElement>(
        '[data-slot="shipping-option"]:not([aria-disabled="true"])',
      );
    }
    return focusCep();
  });

  const invalid = context.showErrors[step.value] && !valid;
  const error =
    quote.status === "quoted"
      ? "Escolha uma forma de entrega."
      : quote.status === "quoting"
        ? "Aguarde o cálculo do frete."
        : quote.status === "idle"
          ? "Informe o CEP para calcular o frete."
          : null;

  return (
    <div
      ref={ref}
      data-slot="checkout-brasil-shipping"
      className={cn("grid min-w-0 gap-2", className)}
      {...props}
    >
      <p id={`${id}-label`} className="m-0 text-[13px]/[18px] font-medium">
        {label}
      </p>
      <ShippingOptions
        variant={shippingVariants[context.variant]}
        status={quote.status}
        value={context.values.shipping}
        onValueChange={(next) => context.setValue("shipping", next)}
        name="frete"
        className="[&>[data-state]:first-child>div>div]:pt-0"
      >
        <ShippingOptionsHint>Informe o CEP acima para ver prazo e valor.</ShippingOptionsHint>
        <ShippingOptionsList
          aria-labelledby={`${id}-label`}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid && error ? `${id}-error` : undefined}
          skeletonRows={quote.quotes.length || 3}
        >
          {quote.quotes.map((option) => {
            const Icon = shippingIcons[option.kind ?? "standard"];
            return (
              <ShippingOption
                key={option.id}
                value={option.id}
                disabled={Boolean(option.unavailableReason)}
              >
                <ShippingOptionIcon>
                  <Icon strokeWidth={1.75} />
                </ShippingOptionIcon>
                <ShippingOptionLabel>{option.label}</ShippingOptionLabel>
                <ShippingOptionEstimate>{option.estimate}</ShippingOptionEstimate>
                {option.carrier ? (
                  <ShippingOptionDescription>{option.carrier}</ShippingOptionDescription>
                ) : null}
                <ShippingOptionReason>{option.unavailableReason}</ShippingOptionReason>
                <ShippingOptionPrice value={option.price} compareAt={option.compareAt} />
              </ShippingOption>
            );
          })}
        </ShippingOptionsList>
        <ShippingOptionsToggle />
        <ShippingOptionsEmpty>
          <p>Ainda não entregamos nesse CEP</p>
          <p>Confira o CEP ou use outro endereço de entrega.</p>
        </ShippingOptionsEmpty>
        <ShippingOptionsError>
          <p>Não conseguimos calcular o frete</p>
          <p>A transportadora não respondeu. Seu endereço continua aqui.</p>
          <ShippingOptionsRetry
            onClick={(event) => {
              event.preventDefault();
              context.retryQuote();
              focusCep()?.focus();
            }}
          />
        </ShippingOptionsError>
      </ShippingOptions>
      {invalid && error ? (
        <p
          id={`${id}-error`}
          role="alert"
          data-slot="checkout-brasil-shipping-error"
          className="m-0 flex items-start gap-1.5 px-1 text-[12px] leading-4 text-destructive-ink animate-in fade-in-0 slide-in-from-top-1 duration-200 ease-out-quint motion-reduce:animate-none"
        >
          <CircleAlert aria-hidden="true" className="mt-px size-3.5 shrink-0" strokeWidth={1.9} />
          {error}
        </p>
      ) : null}
    </div>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Pagamento
 * -----------------------------------------------------------------------------------------------*/

const paymentVariants: Record<CheckoutBrasilVariant, PaymentMethodPickerVariant> = {
  stepped: "cards",
  accordion: "list",
  split: "tabs",
};

export type CheckoutBrasilPaymentProps = Omit<
  ComponentProps<typeof PaymentMethodPicker>,
  "variant" | "value" | "defaultValue" | "onValueChange"
>;

/** Payment Method Picker, wired to the order: compose the methods and the three panels inside. */
export function CheckoutBrasilPayment({ className, ...props }: CheckoutBrasilPaymentProps) {
  const context = useCheckoutBrasil("CheckoutBrasilPayment");
  useStep("CheckoutBrasilPayment");
  return (
    <PaymentMethodPicker
      data-slot="checkout-brasil-payment"
      name="pagamento"
      className={className}
      {...props}
      variant={paymentVariants[context.variant]}
      value={context.values.payment}
      onValueChange={(next) => context.setValue("payment", next as CheckoutBrasilPaymentMethod)}
    />
  );
}

export type CheckoutBrasilPaymentMethodsProps = PaymentMethodListProps;

/** Pix with its discount, card with the longest interest-free plan, and boleto, with each total. */
export function CheckoutBrasilPaymentMethods(props: CheckoutBrasilPaymentMethodsProps) {
  const context = useCheckoutBrasil("CheckoutBrasilPaymentMethods");
  const { totals, pixDiscount, installmentPlan } = context;
  const longestFree = installmentPlan.reduce(
    (longest, plan) => (plan.interestFree && plan.count > longest ? plan.count : longest),
    1,
  );
  return (
    <PaymentMethodList label="Forma de pagamento" {...props}>
      <PaymentMethodOption value="pix">
        <PaymentMethodIcon>
          <QrCode strokeWidth={1.75} />
        </PaymentMethodIcon>
        <PaymentMethodLabel>Pix</PaymentMethodLabel>
        <PaymentMethodDescription>Aprovação na hora</PaymentMethodDescription>
        {pixDiscount > 0 ? (
          <PaymentMethodBadge>{Math.round(pixDiscount * 100)}% de desconto</PaymentMethodBadge>
        ) : null}
        <PaymentMethodTotal
          value={totals.pixTotal}
          compareAt={totals.pixTotal < totals.fullTotal ? totals.fullTotal : undefined}
        />
      </PaymentMethodOption>
      <PaymentMethodOption value="card">
        <PaymentMethodIcon>
          <CreditCard strokeWidth={1.75} />
        </PaymentMethodIcon>
        {/* Split shows the methods as tabs, where the long name would wrap. */}
        <PaymentMethodLabel>
          {context.variant === "split" ? "Cartão" : "Cartão de crédito"}
        </PaymentMethodLabel>
        <PaymentMethodDescription>
          {longestFree > 1 ? `Em até ${longestFree}x sem juros` : "À vista"}
        </PaymentMethodDescription>
        <PaymentMethodTotal value={totals.fullTotal} />
      </PaymentMethodOption>
      <PaymentMethodOption value="boleto">
        <PaymentMethodIcon>
          <Barcode strokeWidth={1.75} />
        </PaymentMethodIcon>
        <PaymentMethodLabel>Boleto</PaymentMethodLabel>
        <PaymentMethodDescription>Compensa em até 2 dias úteis</PaymentMethodDescription>
        <PaymentMethodTotal value={totals.fullTotal} />
      </PaymentMethodOption>
    </PaymentMethodList>
  );
}

function PanelNote({ icon: Icon, children }: { icon: typeof QrCode; children: ReactNode }) {
  return (
    <p className="m-0 flex items-start gap-2.5 rounded-[12px] bg-muted px-3.5 py-3 text-[12.5px]/[18px] text-muted-foreground">
      <Icon aria-hidden="true" className="mt-px size-4 shrink-0" strokeWidth={1.75} />
      <span className="min-w-0">{children}</span>
    </p>
  );
}

export type CheckoutBrasilPanelProps = Omit<ComponentProps<typeof PaymentMethodPanel>, "value">;

/** What happens with Pix. The QR Code itself arrives with the confirmation. */
export function CheckoutBrasilPixPanel({ children, ...props }: CheckoutBrasilPanelProps) {
  useCheckoutBrasil("CheckoutBrasilPixPanel");
  return (
    <PaymentMethodPanel data-slot="checkout-brasil-pix-panel" {...props} value="pix">
      <PanelNote icon={QrCode}>
        {children ??
          "Ao finalizar, você recebe o QR Code e o código copia e cola. A aprovação sai na hora."}
      </PanelNote>
    </PaymentMethodPanel>
  );
}

/**
 * The installment plans for the card total. Children are your payment provider's hosted card
 * fields: the block never renders or reads card data.
 */
export function CheckoutBrasilCardPanel({ children, ...props }: CheckoutBrasilPanelProps) {
  const context = useCheckoutBrasil("CheckoutBrasilCardPanel");
  const { installmentPlan, installment } = context;
  return (
    <PaymentMethodPanel data-slot="checkout-brasil-card-panel" {...props} value="card">
      <div className="grid min-w-0 gap-3">
        <InstallmentPicker
          variant={context.variant === "stepped" ? "list" : "compact"}
          name="parcelas"
          value={installment ? String(installment.count) : undefined}
          onValueChange={(next) => context.setValue("installments", next)}
        >
          <InstallmentPickerLegend>Parcelamento</InstallmentPickerLegend>
          <InstallmentPickerOptions>
            {installmentPlan.map((plan) => (
              <InstallmentPickerOption key={plan.count} value={String(plan.count)}>
                <InstallmentPickerCount>{plan.count}x</InstallmentPickerCount>
                <InstallmentPickerAmount>{formatBrl(plan.amount)}</InstallmentPickerAmount>
                <InstallmentPickerTerms interestFree={plan.interestFree}>
                  {plan.interestFree
                    ? "sem juros"
                    : `total ${formatBrl(plan.total ?? plan.amount * plan.count)}`}
                </InstallmentPickerTerms>
              </InstallmentPickerOption>
            ))}
          </InstallmentPickerOptions>
        </InstallmentPicker>
        {children}
        <p className="m-0 flex items-start gap-1.5 text-[12px] leading-4 text-subtle-foreground">
          <LockKeyhole aria-hidden="true" className="mt-px size-3 shrink-0" strokeWidth={1.75} />
          Os dados do cartão vão direto para o processador de pagamento.
        </p>
      </div>
    </PaymentMethodPanel>
  );
}

/** What happens with boleto. The boleto itself arrives with the confirmation. */
export function CheckoutBrasilBoletoPanel({ children, ...props }: CheckoutBrasilPanelProps) {
  useCheckoutBrasil("CheckoutBrasilBoletoPanel");
  return (
    <PaymentMethodPanel data-slot="checkout-brasil-boleto-panel" {...props} value="boleto">
      <PanelNote icon={Barcode}>
        {children ??
          "O boleto sai na confirmação do pedido. Depois de pago, a compensação leva até 2 dias úteis."}
      </PanelNote>
    </PaymentMethodPanel>
  );
}

export type CheckoutBrasilOrderErrorProps = ComponentProps<"div">;

/**
 * Shown when `onPlaceOrder` rejects, such as a declined card, with the error's message. Focus
 * goes back to "Finalizar pedido", and changing the method clears it.
 */
export function CheckoutBrasilOrderError({
  children,
  className,
  ...props
}: CheckoutBrasilOrderErrorProps) {
  const context = useCheckoutBrasil("CheckoutBrasilOrderError");
  if (context.order.status !== "error") return null;
  return (
    <div
      role="alert"
      data-slot="checkout-brasil-order-error"
      className={cn(
        "flex items-start gap-2 rounded-[12px] bg-destructive/10 px-3.5 py-3 text-[12.5px]/[18px] text-destructive-ink animate-in fade-in-0 slide-in-from-top-1 duration-200 ease-out-quint motion-reduce:animate-none",
        className,
      )}
      {...props}
    >
      <CircleAlert aria-hidden="true" className="mt-px size-4 shrink-0" strokeWidth={1.75} />
      <span className="min-w-0">{children ?? context.order.error}</span>
    </div>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Confirmação
 * -----------------------------------------------------------------------------------------------*/

export type CheckoutBrasilConfirmationProps = ComponentProps<"section">;

/** Replaces the steps once the order is placed. Its heading takes focus. */
export function CheckoutBrasilConfirmation({
  className,
  ...props
}: CheckoutBrasilConfirmationProps) {
  const context = useCheckoutBrasil("CheckoutBrasilConfirmation");
  if (context.order.status !== "placed") return null;
  return (
    <section
      aria-labelledby={context.ids.confirmationTitle}
      data-slot="checkout-brasil-confirmation"
      className={cn(
        "grid min-w-0 gap-4 rounded-[14px] border border-success/35 bg-card p-5 animate-in fade-in-0 slide-in-from-bottom-1 duration-240 ease-out-quint motion-reduce:animate-none",
        className,
      )}
      {...props}
    />
  );
}

export type CheckoutBrasilConfirmationTitleProps = ComponentProps<"h3">;

export function CheckoutBrasilConfirmationTitle({
  children = "Pedido recebido",
  className,
  ...props
}: CheckoutBrasilConfirmationTitleProps) {
  const context = useCheckoutBrasil("CheckoutBrasilConfirmationTitle");
  const ref = useRef<HTMLHeadingElement>(null);
  const { focusRequest } = context;
  useEffect(() => {
    if (focusRequest.current !== "confirmation") return;
    focusRequest.current = null;
    ref.current?.focus();
  }, [focusRequest]);
  return (
    <h3
      tabIndex={-1}
      data-slot="checkout-brasil-confirmation-title"
      className={cn(
        "m-0 flex items-center gap-2.5 rounded-[6px] text-[16px]/[22px] font-semibold tracking-[-0.01em] outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring",
        className,
      )}
      {...props}
      ref={ref}
      id={context.ids.confirmationTitle}
    >
      <span
        aria-hidden="true"
        className="grid size-7 shrink-0 place-items-center rounded-full bg-success/14 text-success-ink"
      >
        <Check
          className="size-4 animate-in fade-in-0 zoom-in-50 duration-200 ease-out-quint motion-reduce:animate-none"
          strokeWidth={2.25}
        />
      </span>
      {children}
    </h3>
  );
}

export type CheckoutBrasilConfirmationDescriptionProps = ComponentProps<"p">;

/** The order number and the next step for the chosen method. Children replace the default. */
export function CheckoutBrasilConfirmationDescription({
  children,
  className,
  ...props
}: CheckoutBrasilConfirmationDescriptionProps) {
  const context = useCheckoutBrasil("CheckoutBrasilConfirmationDescription");
  if (context.order.status !== "placed") return null;
  const { receipt } = context.order;
  const { payment, email } = context.values;
  const { installment } = context;
  const next =
    payment === "pix"
      ? "Pague com Pix antes de o código expirar para confirmar o pedido."
      : payment === "boleto"
        ? "Pague o boleto até o vencimento. A compensação leva até 2 dias úteis."
        : installment && installment.count > 1
          ? `Pagamento aprovado em ${installment.count}x de ${formatBrl(installment.amount)}.`
          : "Pagamento aprovado.";
  return (
    <p
      data-slot="checkout-brasil-confirmation-description"
      className={cn("m-0 text-pretty text-muted-foreground", className)}
      {...props}
    >
      {children ?? (
        <>
          <span className="font-medium text-foreground tabular-nums">
            Pedido nº {receipt.orderNumber}.
          </span>{" "}
          {next} {email.trim() ? `Enviamos os detalhes para ${email.trim()}.` : null}
        </>
      )}
    </p>
  );
}

export type CheckoutBrasilReceiptProps = Omit<ComponentProps<"section">, "children" | "onCopy">;

/**
 * The payment to finish: Pix Payment with the QR Code, the copy-and-paste code, and the
 * countdown, or Boleto Payment with the barcode and the linha digitável. Card renders nothing.
 */
export function CheckoutBrasilReceipt({ className, ...props }: CheckoutBrasilReceiptProps) {
  const context = useCheckoutBrasil("CheckoutBrasilReceipt");
  if (context.order.status !== "placed") return null;
  const { receipt } = context.order;
  const { payment } = context.values;
  const total = context.totals.total;
  if (payment === "pix" && receipt.pix) {
    return (
      <PixPayment
        data-slot="checkout-brasil-receipt"
        variant="plain"
        className={className}
        {...props}
        code={receipt.pix.code}
        expiresAt={receipt.pix.expiresAt}
        now={receipt.pix.now}
      >
        <PixPaymentHeader>
          <div>
            <PixPaymentTitle>Pague com Pix</PixPaymentTitle>
            <PixPaymentAmount value={total} />
          </div>
          <PixPaymentStatusBadge />
        </PixPaymentHeader>
        <PixPaymentBody>
          <PixPaymentQrCode>
            {receipt.pix.qrCode ? (
              // biome-ignore lint/performance/noImgElement: the QR comes from the payment provider.
              <img
                src={receipt.pix.qrCode}
                alt={`QR Code Pix do pedido nº ${receipt.orderNumber}`}
              />
            ) : null}
          </PixPaymentQrCode>
          <PixPaymentDetails>
            <PixPaymentCode />
            <PixPaymentCountdown />
          </PixPaymentDetails>
        </PixPaymentBody>
      </PixPayment>
    );
  }
  if (payment === "boleto" && receipt.boleto) {
    return (
      <BoletoPayment
        data-slot="checkout-brasil-receipt"
        variant="plain"
        className={className}
        {...props}
        digitableLine={receipt.boleto.digitableLine}
        dueDate={receipt.boleto.dueDate}
        now={receipt.boleto.now}
      >
        <BoletoPaymentHeader>
          <div>
            <BoletoPaymentTitle>Boleto do pedido nº {receipt.orderNumber}</BoletoPaymentTitle>
            <BoletoPaymentAmount value={total} />
          </div>
          <BoletoPaymentStatusBadge />
        </BoletoPaymentHeader>
        <BoletoPaymentBarcode />
        <BoletoPaymentDigitableLine />
      </BoletoPayment>
    );
  }
  return null;
}

/* -------------------------------------------------------------------------------------------------
 * Summary
 * -----------------------------------------------------------------------------------------------*/

export type CheckoutBrasilSummaryProps = ComponentProps<"aside"> & {
  label?: ReactNode;
};

/**
 * The order summary. Stepped and Accordion show it under the steps; Split makes it a sticky
 * column from 760px and, below that, a disclosure at the top that shows the total while folded.
 */
export function CheckoutBrasilSummary({
  label = "Resumo do pedido",
  children,
  className,
  ...props
}: CheckoutBrasilSummaryProps) {
  const context = useCheckoutBrasil("CheckoutBrasilSummary");
  const [open, setOpen] = useState(false);
  const split = context.variant === "split";
  const folded = split && !open;
  return (
    <aside
      aria-labelledby={context.ids.summaryTitle}
      data-slot="checkout-brasil-summary"
      className={cn(
        "grid min-w-0 content-start rounded-[14px] border border-border bg-card",
        split &&
          "-order-1 @min-[760px]/checkout-brasil:sticky @min-[760px]/checkout-brasil:top-4 @min-[760px]/checkout-brasil:order-none @min-[760px]/checkout-brasil:col-start-2 @min-[760px]/checkout-brasil:row-start-3",
        className,
      )}
      {...props}
    >
      {split ? (
        <Button
          type="button"
          variant="ghost"
          aria-expanded={open}
          aria-controls={context.ids.summaryRegion}
          data-slot="checkout-brasil-summary-toggle"
          onClick={() => setOpen((current) => !current)}
          className="h-auto min-h-12 w-full justify-between gap-3 rounded-[14px] px-4 py-3 text-[13px] font-medium text-foreground shadow-none transition-[background-color,scale] duration-140 ease-out-quint hover:bg-muted focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100 @min-[760px]/checkout-brasil:hidden dark:hover:bg-muted"
        >
          <span className="flex min-w-0 items-center gap-2">
            <ShoppingBag
              aria-hidden="true"
              className="size-4 text-muted-foreground"
              strokeWidth={1.75}
            />
            {open ? "Ocultar resumo" : "Ver resumo do pedido"}
            <ChevronDown
              aria-hidden="true"
              className={cn(
                "size-3.5 text-muted-foreground transition-[rotate] duration-180 ease-out-quint motion-reduce:transition-none",
                open && "rotate-180",
              )}
            />
          </span>
          <span className="text-[14px] font-semibold tabular-nums">
            {formatBrl(context.totals.total)}
          </span>
        </Button>
      ) : null}
      <h3
        id={context.ids.summaryTitle}
        className={cn(
          "m-0 px-5 pt-5 text-[14px]/5 font-medium",
          split &&
            "sr-only @min-[760px]/checkout-brasil:not-sr-only @min-[760px]/checkout-brasil:px-5 @min-[760px]/checkout-brasil:pt-5",
        )}
      >
        {label}
      </h3>
      <div
        id={context.ids.summaryRegion}
        data-slot="checkout-brasil-summary-region"
        data-state={folded ? "closed" : "open"}
        inert={folded && context.wide === false ? true : undefined}
        className={cn(
          "grid min-w-0",
          split &&
            "transition-[grid-template-rows,opacity] duration-300 ease-out-quint motion-reduce:transition-none @min-[760px]/checkout-brasil:grid-rows-[1fr] @min-[760px]/checkout-brasil:opacity-100",
          split && (folded ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr] opacity-100"),
        )}
      >
        <div className={cn("min-h-0 min-w-0", split && "overflow-hidden")}>
          <div className="grid min-w-0 gap-4 p-5 pt-4">{children}</div>
        </div>
      </div>
    </aside>
  );
}

export type CheckoutBrasilItemsProps = ComponentProps<"div">;

/** The cart lines. Compose Cart Item (plain or compact) inside. */
export function CheckoutBrasilItems({ className, ...props }: CheckoutBrasilItemsProps) {
  const { variant } = useCheckoutBrasil("CheckoutBrasilItems");
  return (
    <div
      data-slot="checkout-brasil-items"
      className={cn(
        "grid min-w-0 gap-3",
        // The summary column is narrow, so lines keep a smaller thumbnail there.
        variant === "split" &&
          "[&>[data-slot=cart-item]]:grid-cols-[56px_minmax(0,1fr)] [&>[data-slot=cart-item]]:gap-3",
        className,
      )}
      {...props}
    />
  );
}

export type CheckoutBrasilCouponProps = Omit<
  ComponentProps<typeof CouponField>,
  "status" | "appliedCode" | "value" | "defaultValue" | "onValueChange" | "onApply" | "children"
> & {
  label?: ReactNode;
};

/** Coupon Field, validated by `onApplyCoupon`. One coupon per order; a new code replaces it. */
export function CheckoutBrasilCoupon({
  label = "Cupom de desconto",
  className,
  ...props
}: CheckoutBrasilCouponProps) {
  const context = useCheckoutBrasil("CheckoutBrasilCoupon");
  const { coupon } = context;
  const placed = context.order.status === "placed";
  const draft = coupon.draft.trim();
  const appliedCode = coupon.applied?.code;
  const isApplied =
    coupon.status === "applied" && appliedCode !== undefined && draft === appliedCode;
  const applyLabel =
    coupon.status === "applying"
      ? "Aplicando…"
      : isApplied
        ? "Aplicado"
        : appliedCode && draft && draft !== appliedCode
          ? "Trocar"
          : "Aplicar";
  const message =
    coupon.status === "applying"
      ? "Validando o cupom…"
      : coupon.status === "error"
        ? `${draft.toUpperCase() || "Esse código"} não é um cupom válido. Confira e tente de novo.${appliedCode ? ` ${appliedCode} continua aplicado.` : ""}`
        : coupon.applied
          ? (coupon.applied.description ??
            `${coupon.applied.code} aplicado · −${formatBrl(context.totals.couponDiscount)}`)
          : "Um cupom por pedido.";
  return (
    <CouponField
      data-slot="checkout-brasil-coupon"
      variant={context.variant === "split" ? "compact" : "rounded"}
      disabled={placed}
      className={className}
      {...props}
      status={coupon.status}
      appliedCode={appliedCode}
      value={coupon.draft}
      onValueChange={context.setCouponDraft}
      onApply={context.applyCoupon}
    >
      <CouponFieldLabel>{label}</CouponFieldLabel>
      <CouponFieldControl>
        {/* The field's built-in placeholder is in English; the label already names it. */}
        <CouponFieldInput className="placeholder:opacity-0" />
        <CouponFieldApply>{applyLabel}</CouponFieldApply>
      </CouponFieldControl>
      <CouponFieldFeedback>
        <CouponFieldMessage>{message}</CouponFieldMessage>
        {coupon.applied && !placed ? (
          <CouponFieldRemove onClick={context.removeCoupon}>Remover</CouponFieldRemove>
        ) : null}
      </CouponFieldFeedback>
    </CouponField>
  );
}

export type CheckoutBrasilTotalsProps = Omit<
  ComponentProps<typeof PriceSummary>,
  "variant" | "children"
>;

/**
 * Price Summary for the order: subtotal, the coupon, shipping for the chosen option, the Pix
 * discount while Pix is chosen, and the total with how it will be paid. It updates live.
 */
export function CheckoutBrasilTotals({ className, ...props }: CheckoutBrasilTotalsProps) {
  const context = useCheckoutBrasil("CheckoutBrasilTotals");
  const { totals, coupon, shippingQuote, quote, values, installment, pixDiscount } = context;
  const placed = context.order.status === "placed";
  const quoting = quote.status === "quoting";
  const savings = round(
    totals.couponDiscount +
      totals.pixDiscount +
      (shippingQuote?.compareAt && totals.shipping !== null
        ? Math.max(shippingQuote.compareAt - totals.shipping, 0)
        : 0),
  );
  const hint =
    values.payment === "pix"
      ? "no Pix"
      : values.payment === "boleto"
        ? "no boleto"
        : installment && installment.count > 1
          ? `em ${installment.count}x de ${formatBrl(installment.amount)}${installment.interestFree ? " sem juros" : ""}`
          : "no cartão, à vista";
  return (
    <PriceSummary
      data-slot="checkout-brasil-totals"
      aria-labelledby={context.ids.summaryTitle}
      aria-busy={quoting || undefined}
      className={className}
      {...props}
      variant="plain"
    >
      <PriceSummaryList>
        <PriceSummaryItem label="Subtotal">{formatBrl(totals.subtotal)}</PriceSummaryItem>
        {coupon.applied ? (
          <PriceSummaryItem
            label={
              <PriceSummaryCode
                onRemove={placed ? undefined : context.removeCoupon}
                removeLabel={`Remover o cupom ${coupon.applied.code}`}
              >
                {coupon.applied.code}
              </PriceSummaryCode>
            }
            tone="success"
          >
            {`−${formatBrl(totals.couponDiscount)}`}
          </PriceSummaryItem>
        ) : null}
        <PriceSummaryItem
          label={
            shippingQuote && totals.shipping !== null ? `Frete · ${shippingQuote.label}` : "Frete"
          }
          tone={totals.shipping === 0 ? "success" : totals.shipping === null ? "muted" : "default"}
          aria-busy={quoting || undefined}
        >
          {totals.shipping === null
            ? "A calcular"
            : totals.shipping === 0
              ? "Grátis"
              : formatBrl(totals.shipping)}
        </PriceSummaryItem>
        {totals.pixDiscount > 0 ? (
          <PriceSummaryItem
            label={`Desconto Pix (${Math.round(pixDiscount * 100)}%)`}
            tone="success"
          >
            {`−${formatBrl(totals.pixDiscount)}`}
          </PriceSummaryItem>
        ) : null}
        <PriceSummaryTotal hint={hint}>{formatBrl(totals.total)}</PriceSummaryTotal>
      </PriceSummaryList>
      <PriceSummarySavings>
        {savings > 0 ? `Você economiza ${formatBrl(savings)} neste pedido` : null}
      </PriceSummarySavings>
    </PriceSummary>
  );
}
