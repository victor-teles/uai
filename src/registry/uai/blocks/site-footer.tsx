"use client";

import { cva } from "class-variance-authority";
import { ChevronDown, Globe, Monitor, Moon, Sun } from "lucide-react";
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
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toggleVariants } from "@/components/ui/toggle";
import { NewsletterForm, type NewsletterFormProps } from "@/components/ui/uai/newsletter-form";
import { cn } from "@/lib/uai-utils";

export const SITE_FOOTER_VARIANTS = ["columns", "centered", "minimal"] as const;
export type SiteFooterVariant = (typeof SITE_FOOTER_VARIANTS)[number];
export const SITE_FOOTER_THEMES = ["light", "dark", "system"] as const;
export type SiteFooterTheme = (typeof SITE_FOOTER_THEMES)[number];
export type SiteFooterStatusTone = "operational" | "degraded" | "outage";
export type SiteFooterProps = ComponentProps<"footer"> & { variant?: SiteFooterVariant };

type FooterContext = { variant: SiteFooterVariant };
const Context = createContext<FooterContext | null>(null);
function useFooter(part: string) {
  const context = useContext(Context);
  if (!context) throw new Error(`${part} must be used within SiteFooter`);
  return context;
}

type ColumnContext = { id: string; open: boolean };
const ColumnContext = createContext<ColumnContext | null>(null);
function useColumn(part: string) {
  const context = useContext(ColumnContext);
  if (!context) throw new Error(`${part} must be used within SiteFooterColumn`);
  return context;
}

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
const focusRing =
  "focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid";

const siteFooterVariants = cva("@container min-w-0 text-[13px]/[18px] text-foreground", {
  variants: {
    variant: {
      columns: "rounded-[14px] border bg-card p-[clamp(20px,4cqi,40px)]",
      centered: "border-t px-0 pt-10 pb-6",
      minimal: "border-t px-0 py-5",
    },
  },
});

const siteFooterLayoutVariants = cva("min-w-0", {
  variants: {
    variant: {
      // Brand and newsletter share the start column; the link columns span both rows beside them.
      columns:
        "grid gap-8 @min-[640px]:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] @min-[640px]:gap-x-12 @min-[640px]:gap-y-10",
      centered: "grid justify-items-center gap-8 text-center",
      minimal: "flex flex-wrap items-center gap-x-6 gap-y-4",
    },
  },
});

/**
 * The bottom of a marketing site: brand, link columns, newsletter, preferences, and legal links.
 * Columns switch to two sides at a 640px container width and collapse into disclosures below
 * 640px; Centered stacks one centered column; Minimal keeps everything on one wrapping row.
 */
export function SiteFooter({
  variant = "columns",
  className,
  children,
  ...props
}: SiteFooterProps) {
  return (
    <Context.Provider value={{ variant }}>
      <footer
        data-slot="site-footer"
        data-variant={variant}
        className={cn(siteFooterVariants({ variant }), className)}
        {...props}
      >
        <div className={siteFooterLayoutVariants({ variant })}>{children}</div>
      </footer>
    </Context.Provider>
  );
}

const siteFooterBrandVariants = cva("min-w-0", {
  variants: {
    variant: {
      columns: "grid max-w-[340px] content-start justify-items-start gap-3",
      centered: "grid max-w-[440px] justify-items-center gap-3",
      minimal: "flex items-center gap-3",
    },
  },
});

/** Logo, a one-line description, and social links. */
export function SiteFooterBrand({ className, ...props }: ComponentProps<"div">) {
  const { variant } = useFooter("SiteFooterBrand");
  return (
    <div
      data-slot="site-footer-brand"
      className={cn(siteFooterBrandVariants({ variant }), className)}
      {...props}
    />
  );
}

/** The home link. Compose a mark and the product name inside; the name is the link's text. */
export function SiteFooterLogo({ className, ...props }: ComponentProps<"a">) {
  return (
    <a
      data-slot="site-footer-logo"
      className={cn(
        "inline-flex min-h-7 items-center gap-2 rounded-[6px] text-[15px]/5 font-medium tracking-[-0.01em] text-foreground no-underline [&_svg]:size-6 [&_svg]:shrink-0",
        focusRing,
        className,
      )}
      {...props}
    />
  );
}

export function SiteFooterDescription({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      data-slot="site-footer-description"
      className={cn("m-0 text-[13px]/5 text-pretty text-muted-foreground", className)}
      {...props}
    />
  );
}

/** A list of social links. Pass an aria-label that names it, such as "Ferrow elsewhere". */
export function SiteFooterSocial({ className, ...props }: ComponentProps<"ul">) {
  const { variant } = useFooter("SiteFooterSocial");
  return (
    <ul
      data-slot="site-footer-social"
      className={cn(
        "m-0 -ms-1 flex list-none flex-wrap items-center gap-1 p-0",
        variant === "centered" && "ms-0 justify-center",
        className,
      )}
      {...props}
    />
  );
}

export type SiteFooterSocialLinkProps = Omit<ComponentProps<"a">, "aria-label" | "href"> & {
  href: string;
  /** The accessible name, such as "Ferrow on GitHub". The icon itself is decorative. */
  label: string;
};

/** A 28px icon link inside SiteFooterSocial. */
export function SiteFooterSocialLink({
  href,
  label,
  className,
  children,
  ...props
}: SiteFooterSocialLinkProps) {
  return (
    <li className="flex">
      <Button
        asChild
        variant="ghost"
        size="icon"
        className={cn(
          "size-7 rounded-full text-muted-foreground transition-[color,background-color,scale] duration-[120ms,120ms,140ms] ease-[ease-out,ease-out,cubic-bezier(0.23,1,0.32,1)] hover:bg-secondary hover:text-foreground active:scale-[0.94] motion-reduce:transition-none motion-reduce:active:scale-100 dark:hover:bg-secondary [&_svg:not([class*='size-'])]:size-4",
          focusRing,
          className,
        )}
      >
        <a data-slot="site-footer-social-link" {...props} href={href} aria-label={label}>
          {children}
        </a>
      </Button>
    </li>
  );
}

const siteFooterColumnsVariants = cva("min-w-0", {
  variants: {
    variant: {
      columns: "@min-[640px]:col-start-2 @min-[640px]:row-span-2 @min-[640px]:row-start-1",
      centered: "w-full",
      minimal: "w-full",
    },
  },
});

/** Groups SiteFooterColumn items: side by side from 640px, stacked disclosures below. */
export function SiteFooterColumns({ className, ...props }: ComponentProps<"div">) {
  const { variant } = useFooter("SiteFooterColumns");
  return (
    <div
      data-slot="site-footer-columns"
      className={cn(
        "grid text-start @max-[640px]:divide-y @max-[640px]:border-y @min-[640px]:grid-cols-[repeat(auto-fit,minmax(112px,1fr))] @min-[640px]:gap-x-6 @min-[640px]:gap-y-8",
        siteFooterColumnsVariants({ variant }),
        className,
      )}
      {...props}
    />
  );
}

export type SiteFooterColumnProps = Omit<ComponentProps<"nav">, "aria-labelledby"> & {
  /** Narrow-screen disclosure state. From 640px every column is open. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
};

/**
 * One link group, a navigation landmark named by its SiteFooterColumnTitle. Below 640px it is a
 * Collapsible disclosure; its open state only applies there.
 */
export function SiteFooterColumn({
  open,
  defaultOpen = false,
  onOpenChange,
  className,
  ...props
}: SiteFooterColumnProps) {
  useFooter("SiteFooterColumn");
  const id = useId();
  const [internal, setInternal] = useState(defaultOpen);
  const current = open ?? internal;
  return (
    <ColumnContext.Provider value={{ id, open: current }}>
      {/* Collapsible's open/onOpenChange API is the same on Radix and Base UI. */}
      <Collapsible
        asChild
        open={current}
        onOpenChange={(next) => {
          if (open === undefined) setInternal(next);
          onOpenChange?.(next);
        }}
      >
        <nav
          data-slot="site-footer-column"
          className={cn("min-w-0", className)}
          {...props}
          aria-labelledby={`${id}-title`}
        />
      </Collapsible>
    </ColumnContext.Provider>
  );
}

/**
 * The column heading. From 640px it is plain text; below, the heading holds the disclosure
 * button. Only one of the two is rendered visible, so the heading reads once.
 */
export function SiteFooterColumnTitle({
  className,
  children,
  ...props
}: Omit<ComponentProps<"h2">, "id">) {
  const column = useColumn("SiteFooterColumnTitle");
  return (
    <h2
      data-slot="site-footer-column-title"
      className={cn("m-0 text-[13px]/[18px] font-medium text-foreground", className)}
      {...props}
      id={`${column.id}-title`}
    >
      <span className="block pb-2.5 @max-[640px]:hidden">{children}</span>
      <CollapsibleTrigger
        className={cn(
          "group/footer-column hidden min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-[6px] border-0 bg-transparent p-0 text-start text-[13px]/[18px] font-medium text-foreground @max-[640px]:flex",
          focusRing,
        )}
        aria-controls={`${column.id}-links`}
      >
        <span className="min-w-0">{children}</span>
        <ChevronDown
          aria-hidden="true"
          className="size-4 shrink-0 text-muted-foreground transition-[rotate] duration-180 ease-out-quint group-aria-expanded/footer-column:rotate-180 motion-reduce:transition-none"
          strokeWidth={1.75}
        />
      </CollapsibleTrigger>
    </h2>
  );
}

/**
 * The column's links. Below 640px a closed column collapses its rows to 0fr and hides the links
 * from focus and the accessibility tree with `visibility`, which waits for the collapse to end.
 */
export function SiteFooterColumnLinks({ className, ...props }: Omit<ComponentProps<"ul">, "id">) {
  const column = useColumn("SiteFooterColumnLinks");
  return (
    <div
      data-state={column.open ? "open" : "closed"}
      className={cn(
        "-mx-1.5 grid grid-rows-[1fr] @max-[640px]:transition-[grid-template-rows,opacity,visibility] @max-[640px]:duration-300 @max-[640px]:ease-out-quint motion-reduce:transition-none",
        !column.open &&
          "@max-[640px]:invisible @max-[640px]:grid-rows-[0fr] @max-[640px]:opacity-0",
      )}
    >
      <div className="min-h-0 overflow-hidden px-1.5">
        <ul
          data-slot="site-footer-column-links"
          className={cn(
            "m-0 grid list-none gap-0.5 p-0 text-[13px]/[18px] @max-[640px]:pb-3",
            className,
          )}
          {...props}
          id={`${column.id}-links`}
        />
      </div>
    </div>
  );
}

const siteFooterNavVariants = cva("m-0 flex list-none flex-wrap items-center p-0", {
  variants: {
    variant: {
      columns: "gap-x-5 gap-y-1",
      centered: "justify-center gap-x-6 gap-y-1",
      minimal: "gap-x-5 gap-y-1",
    },
  },
});

/** A single row of links, such as the main links in Centered or the legal links. Pass an aria-label. */
export function SiteFooterNav({ className, children, ...props }: ComponentProps<"nav">) {
  const { variant } = useFooter("SiteFooterNav");
  return (
    <nav
      data-slot="site-footer-nav"
      className={cn("min-w-0", variant === "minimal" && "flex-1", className)}
      {...props}
    >
      <ul className={siteFooterNavVariants({ variant })}>{children}</ul>
    </nav>
  );
}

/** One link inside SiteFooterColumnLinks or SiteFooterNav. Mark the current page with aria-current. */
export function SiteFooterLink({ className, ...props }: ComponentProps<"a">) {
  return (
    <li className="flex">
      <a
        data-slot="site-footer-link"
        className={cn(
          "inline-flex min-h-7 items-center gap-1.5 rounded-[4px] text-muted-foreground no-underline transition-colors duration-120 ease-out hover:text-foreground aria-[current=page]:text-foreground motion-reduce:transition-none [&_svg]:size-3.5 [&_svg]:shrink-0",
          focusRing,
          className,
        )}
        {...props}
      />
    </li>
  );
}

const siteFooterNewsletterVariants = cva(
  "w-full min-w-0 text-start [&_[data-slot=newsletter-form-label]]:text-[13px] [&_[data-slot=newsletter-form-label]]:font-medium",
  {
    variants: {
      variant: {
        // The field insets into the card so it reads as a well, not a second card.
        columns:
          "max-w-[400px] self-end @min-[640px]:col-start-1 [&_[data-slot=newsletter-form-field]]:bg-background",
        centered:
          "max-w-[400px] [&_[data-slot=newsletter-form-label]]:justify-center [&_[data-slot=newsletter-form-message]]:text-center",
        minimal: "max-w-[360px]",
      },
    },
  },
);

/**
 * Newsletter sign-up: a Newsletter Form in its inline layout. Compose NewsletterFormLabel,
 * NewsletterFormField, NewsletterFormInput, NewsletterFormSubmit, and NewsletterFormMessage inside.
 */
export function SiteFooterNewsletter({
  className,
  ...props
}: Omit<NewsletterFormProps, "variant">) {
  const { variant } = useFooter("SiteFooterNewsletter");
  return (
    <NewsletterForm
      data-slot="site-footer-newsletter"
      className={cn(siteFooterNewsletterVariants({ variant }), className)}
      {...props}
      variant="inline"
    />
  );
}

/** Language and theme preferences. */
export function SiteFooterControls({ className, ...props }: ComponentProps<"div">) {
  const { variant } = useFooter("SiteFooterControls");
  return (
    <div
      data-slot="site-footer-controls"
      className={cn(
        "flex flex-wrap items-center gap-2",
        variant === "centered" && "justify-center",
        variant === "columns" && "@min-[640px]:ms-auto",
        variant === "minimal" && "ms-auto",
        className,
      )}
      {...props}
    />
  );
}

type RegisterOptionLabel = (value: string, label: ReactNode) => () => void;

/**
 * Base UI's SelectValue prints the raw value unless it knows the label, and its items only mount
 * while the list is open. Options render once more inside this context, outside the Select, to
 * report their labels; Radix shows the same label either way.
 */
const OptionLabelsContext = createContext<RegisterOptionLabel | null>(null);

export type SiteFooterLanguageProps = Omit<
  ComponentProps<typeof SelectTrigger>,
  "value" | "defaultValue" | "onChange" | "size" | "name"
> & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  name?: string;
};

const languageTriggerClass =
  "h-7 w-auto max-w-full cursor-pointer gap-1.5 rounded-full border-0 bg-secondary py-0 pr-2 pl-2.5 text-[12.5px]/[18px] font-medium text-secondary-foreground shadow-none transition-colors duration-120 ease-out hover:bg-[color-mix(in_oklab,var(--secondary)_85%,var(--foreground))] data-[size=default]:h-7 motion-reduce:transition-none dark:bg-secondary dark:hover:bg-[color-mix(in_oklab,var(--secondary)_85%,var(--foreground))] [&_svg]:size-3.5 [&_svg:not([class*='text-'])]:text-muted-foreground";
const languageContentClass =
  "min-w-40 rounded-[14px] border-0 bg-popover p-0 text-popover-foreground shadow-[0_0_0_1px_var(--border-strong),0_12px_28px_-10px_oklch(0_0_0/0.32),0_2px_6px_-2px_oklch(0_0_0/0.12)] duration-180 ease-out-quint data-[state=closed]:duration-150 data-closed:duration-150 data-[state=closed]:zoom-out-96 data-closed:zoom-out-96 data-[state=open]:zoom-in-96 data-open:zoom-in-96 data-[state=open]:[--tw-enter-translate-x:0]! data-open:[--tw-enter-translate-x:0]! data-[state=open]:[--tw-enter-translate-y:0]! data-open:[--tw-enter-translate-y:0]! motion-reduce:data-[state=closed]:animate-none motion-reduce:data-closed:animate-none motion-reduce:data-[state=open]:animate-none motion-reduce:data-open:animate-none";

/**
 * A language select with a globe icon. Compose SiteFooterLanguageOption items inside; it reports
 * changes through onValueChange and does not translate the site itself.
 */
export function SiteFooterLanguage({
  value,
  defaultValue = "",
  onValueChange,
  name,
  className,
  children,
  "aria-label": ariaLabel = "Language",
  ...props
}: SiteFooterLanguageProps) {
  useFooter("SiteFooterLanguage");
  const [internal, setInternal] = useState(defaultValue);
  const current = value ?? internal;
  const [labels, setLabels] = useState<Record<string, ReactNode>>({});
  const register = useCallback<RegisterOptionLabel>((option, label) => {
    setLabels((existing) => ({ ...existing, [option]: label }));
    return () => setLabels(({ [option]: _removed, ...rest }) => rest);
  }, []);
  return (
    <>
      <Select
        name={name}
        value={current}
        onValueChange={(next: string | null) => {
          if (next === null || next === current) return;
          if (value === undefined) setInternal(next);
          onValueChange?.(next);
        }}
      >
        <SelectTrigger
          data-slot="site-footer-language"
          className={cn(languageTriggerClass, focusRing, className)}
          {...props}
          aria-label={ariaLabel}
        >
          <Globe aria-hidden="true" strokeWidth={1.75} />
          <SelectValue>{labels[current]}</SelectValue>
        </SelectTrigger>
        <SelectContent className={languageContentClass}>{children}</SelectContent>
      </Select>
      <OptionLabelsContext.Provider value={register}>{children}</OptionLabelsContext.Provider>
    </>
  );
}

/** One language inside SiteFooterLanguage. Set `lang` on the label when it is in that language. */
export function SiteFooterLanguageOption({
  className,
  ...props
}: ComponentProps<typeof SelectItem>) {
  const register = useContext(OptionLabelsContext);
  const { value, children } = props;
  useIsomorphicLayoutEffect(() => register?.(value, children), [register, value, children]);
  if (register) return null;
  return (
    <SelectItem
      data-slot="site-footer-language-option"
      className={cn(
        "min-h-8 cursor-pointer rounded-[10px] py-1.5 pr-8 pl-2.5 text-[13px]/[18px] text-foreground focus:bg-accent focus:text-foreground",
        className,
      )}
      {...props}
    />
  );
}

type ThemeContext = {
  value: SiteFooterTheme;
  tabStop: SiteFooterTheme | undefined;
  select: (value: SiteFooterTheme) => void;
};
const ThemeContext = createContext<ThemeContext | null>(null);

const MOVES: Record<string, (index: number, count: number) => number> = {
  ArrowRight: (index, count) => (index + 1) % count,
  ArrowDown: (index, count) => (index + 1) % count,
  ArrowLeft: (index, count) => (index - 1 + count) % count,
  ArrowUp: (index, count) => (index - 1 + count) % count,
  Home: () => 0,
  End: (_index, count) => count - 1,
};

export type SiteFooterThemeSwitchProps = Omit<
  ComponentProps<"div">,
  "defaultValue" | "onChange" | "dir"
> & {
  value?: SiteFooterTheme;
  defaultValue?: SiteFooterTheme;
  /** Apply the theme here (for example with next-themes); the switch only reports the choice. */
  onValueChange?: (value: SiteFooterTheme) => void;
};

/**
 * A light / dark / system radio group of `toggleVariants` segments. Arrow keys, Home, and End move
 * focus and selection together. It reports changes and does not own the site's theme.
 */
export function SiteFooterThemeSwitch({
  value,
  defaultValue = "system",
  onValueChange,
  className,
  onKeyDown,
  "aria-label": ariaLabel = "Theme",
  ...props
}: SiteFooterThemeSwitchProps) {
  useFooter("SiteFooterThemeSwitch");
  const ref = useRef<HTMLDivElement>(null);
  const [internal, setInternal] = useState<SiteFooterTheme>(defaultValue);
  const current = value ?? internal;
  const [tabStop, setTabStop] = useState<SiteFooterTheme | undefined>(current);
  const select = (next: SiteFooterTheme) => {
    if (next === current) return;
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  };
  // The tab stop is the checked option, or the first enabled one when the composed options do
  // not include the current value, so the group always stays reachable from the keyboard.
  useIsomorphicLayoutEffect(() => {
    const options = Array.from(
      ref.current?.querySelectorAll<HTMLButtonElement>("[role=radio]:not(:disabled)") ?? [],
    );
    const checked = options.find((option) => option.dataset.value === current);
    setTabStop((checked ?? options[0])?.dataset.value as SiteFooterTheme | undefined);
  });
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    const move = MOVES[event.key];
    if (event.defaultPrevented || !move || !ref.current) return;
    const options = Array.from(
      ref.current.querySelectorAll<HTMLButtonElement>("[role=radio]:not(:disabled)"),
    );
    if (options.length === 0) return;
    event.preventDefault();
    const index = options.indexOf(document.activeElement as HTMLButtonElement);
    const next = options[move(Math.max(index, 0), options.length)];
    next?.focus();
    const theme = next?.dataset.value as SiteFooterTheme | undefined;
    if (theme) select(theme);
  };
  return (
    <ThemeContext.Provider value={{ value: current, tabStop, select }}>
      <div
        role="radiogroup"
        data-slot="site-footer-theme-switch"
        className={cn(
          "inline-flex items-center gap-0.5 rounded-full p-0.5 shadow-[inset_0_0_0_1px_var(--border)]",
          className,
        )}
        {...props}
        ref={ref}
        aria-label={ariaLabel}
        onKeyDown={handleKeyDown}
      >
        {props.children ??
          SITE_FOOTER_THEMES.map((theme) => <SiteFooterThemeOption key={theme} value={theme} />)}
      </div>
    </ThemeContext.Provider>
  );
}

const THEME_ICONS: Record<SiteFooterTheme, typeof Sun> = {
  light: Sun,
  dark: Moon,
  system: Monitor,
};
const THEME_LABELS: Record<SiteFooterTheme, string> = {
  light: "Light",
  dark: "Dark",
  system: "System",
};

export type SiteFooterThemeOptionProps = Omit<ComponentProps<"button">, "value"> & {
  value: SiteFooterTheme;
};

/** One theme segment. Defaults to the theme's icon and an English accessible name. */
export function SiteFooterThemeOption({
  value,
  onClick,
  children,
  className,
  "aria-label": ariaLabel,
  ...props
}: SiteFooterThemeOptionProps) {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("SiteFooterThemeOption must be used within SiteFooterThemeSwitch");
  const checked = context.value === value;
  const Icon = THEME_ICONS[value];
  return (
    // biome-ignore lint/a11y/useSemanticElements: a segment button in a radio group; ToggleGroupItem renders the same role="radio" button.
    <button
      role="radio"
      aria-checked={checked}
      data-slot="site-footer-theme-option"
      data-state={checked ? "on" : "off"}
      className={cn(
        toggleVariants(),
        "size-7 min-w-0 cursor-pointer rounded-full border-0 bg-transparent p-0 text-muted-foreground transition-[color,background-color,scale] duration-[120ms,120ms,140ms] ease-[ease-out,ease-out,cubic-bezier(0.23,1,0.32,1)] hover:bg-transparent hover:text-foreground active:scale-[0.94] data-[state=on]:bg-secondary data-[state=on]:text-foreground motion-reduce:transition-none motion-reduce:active:scale-100 [&_svg:not([class*='size-'])]:size-3.5",
        focusRing,
        className,
      )}
      {...props}
      type="button"
      data-value={value}
      aria-label={ariaLabel ?? THEME_LABELS[value]}
      tabIndex={context.tabStop === value ? 0 : -1}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) context.select(value);
      }}
    >
      {children ?? <Icon aria-hidden="true" strokeWidth={1.75} />}
    </button>
  );
}

const siteFooterLegalVariants = cva("flex min-w-0 flex-wrap items-center text-xs/4", {
  variants: {
    variant: {
      columns: "gap-x-6 gap-y-3 @min-[640px]:col-span-full @min-[640px]:border-t @min-[640px]:pt-6",
      centered: "w-full justify-center gap-x-6 gap-y-3 border-t pt-6",
      minimal: "gap-x-5 gap-y-3",
    },
  },
});

/** The closing row: copyright, legal links, the status, and optionally the controls. */
export function SiteFooterLegal({ className, ...props }: ComponentProps<"div">) {
  const { variant } = useFooter("SiteFooterLegal");
  return (
    <div
      data-slot="site-footer-legal"
      className={cn(siteFooterLegalVariants({ variant }), className)}
      {...props}
    />
  );
}

export function SiteFooterCopyright({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      data-slot="site-footer-copyright"
      className={cn("m-0 text-xs/4 text-subtle-foreground tabular-nums", className)}
      {...props}
    />
  );
}

const statusDotVariants = cva("size-2 shrink-0 rounded-full", {
  variants: {
    tone: {
      operational:
        "bg-success shadow-[0_0_0_3px_color-mix(in_oklab,var(--success)_22%,transparent)]",
      degraded: "bg-warning shadow-[0_0_0_3px_color-mix(in_oklab,var(--warning)_22%,transparent)]",
      outage:
        "bg-destructive shadow-[0_0_0_3px_color-mix(in_oklab,var(--destructive)_22%,transparent)]",
    },
  },
});

export type SiteFooterStatusProps = ComponentProps<"a"> & {
  /** Colors the dot only; the text states the status. */
  tone?: SiteFooterStatusTone;
};

/** A system status line, such as "All systems normal". Renders a link when given an href. */
export function SiteFooterStatus({
  tone = "operational",
  href,
  className,
  children,
  ...props
}: SiteFooterStatusProps) {
  const content = (
    <>
      <span aria-hidden="true" className={statusDotVariants({ tone })} />
      {children}
    </>
  );
  const classes = cn(
    "inline-flex min-h-7 items-center gap-2 rounded-[4px] text-xs/4 text-muted-foreground no-underline",
    href &&
      cn(
        "transition-colors duration-120 ease-out hover:text-foreground motion-reduce:transition-none",
        focusRing,
      ),
    className,
  );
  return href ? (
    <a data-slot="site-footer-status" data-tone={tone} href={href} className={classes} {...props}>
      {content}
    </a>
  ) : (
    <span
      data-slot="site-footer-status"
      data-tone={tone}
      className={classes}
      {...(props as ComponentProps<"span">)}
    >
      {content}
    </span>
  );
}
