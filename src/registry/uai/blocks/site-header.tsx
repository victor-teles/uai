"use client";

import { cva } from "class-variance-authority";
import { ChevronDown, Menu, X } from "lucide-react";
import {
  type ComponentProps,
  type CSSProperties,
  createContext,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/uai-utils";

export const SITE_HEADER_VARIANTS = ["bar", "floating", "centered"] as const;
export type SiteHeaderVariant = (typeof SITE_HEADER_VARIANTS)[number];

export type SiteHeaderProps = Omit<ComponentProps<"header">, "defaultValue"> & {
  variant?: SiteHeaderVariant;
  /** The `value` of the open menu, or `null` when every menu is closed. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  /** Whether the mobile sheet is open. */
  sheetOpen?: boolean;
  defaultSheetOpen?: boolean;
  onSheetOpenChange?: (open: boolean) => void;
};

/** A menu opens after the pointer rests this long, so passing over a trigger opens nothing. */
const OPEN_DELAY = 80;
/** Leaving a menu closes it after this long, so a diagonal path to the panel keeps it open. */
const CLOSE_DELAY = 160;
/** A click right after a hover opened the menu keeps it open instead of toggling it shut. */
const HOVER_GRACE = 400;
/** Scroll distance past the announcement before the header condenses. */
const CONDENSE_AT = 8;

type HeaderContext = {
  variant: SiteHeaderVariant;
  condensed: boolean;
  value: string | null;
  /** True while one open menu hands over to another: panels swap without motion. */
  switching: boolean;
  setValue: (value: string | null) => void;
  hoverOpen: (value: string) => void;
  hoverClose: () => void;
  openedByHover: () => boolean;
  sheetOpen: boolean;
  setSheetOpen: (open: boolean) => void;
  setOffset: (offset: number) => void;
};
const Context = createContext<HeaderContext | null>(null);
function useSiteHeader(part: string) {
  const context = useContext(Context);
  if (!context) throw new Error(`${part} must be used within SiteHeader`);
  return context;
}

/** Where a part renders: the header row, or the mobile sheet. */
type Surface = "row" | "sheet";
const SurfaceContext = createContext<Surface>("row");

type MenuContext = {
  value: string;
  id: string;
  open: boolean;
  surface: Surface;
  /** The row panel is mounted while open and while its exit plays. */
  rendered: boolean;
  setRendered: (rendered: boolean) => void;
};
const MenuContextValue = createContext<MenuContext | null>(null);
function useMenu(part: string) {
  const context = useContext(MenuContextValue);
  if (!context) throw new Error(`${part} must be used within SiteHeaderMenu`);
  return context;
}

function assignRef<T>(ref: Ref<T> | undefined, value: T) {
  if (typeof ref === "function") ref(value);
  else if (ref) ref.current = value;
}

/** The nearest scrolling ancestor, or null for the window. */
function scrollParent(node: HTMLElement): HTMLElement | null {
  for (let parent = node.parentElement; parent; parent = parent.parentElement) {
    if (parent === document.body || parent === document.documentElement) return null;
    if (/auto|scroll|overlay/.test(window.getComputedStyle(parent).overflowY)) return parent;
  }
  return null;
}

function focusables(container: HTMLElement | null) {
  return Array.from(
    container?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? [],
  );
}

const siteHeaderVariants = cva(
  // Sticky by its own top edge minus the announcement, so the announcement scrolls away and the
  // row stays pinned.
  "@container sticky top-[calc(var(--site-header-offset,0px)*-1)] z-40 box-border w-full min-w-0 text-[13px]/[18px] text-foreground",
  {
    variants: {
      variant: {
        bar: "",
        // The pill floats over the page, so only the pill and the announcement take pointer input.
        floating: "pointer-events-none",
        centered: "",
      },
    },
  },
);

/**
 * The top of a marketing site: brand, grouped navigation menus, actions, and a mobile sheet,
 * with an optional announcement above. The root owns the open menu, the scroll-condensed state,
 * and the sheet.
 */
export function SiteHeader({
  variant = "bar",
  value,
  defaultValue = null,
  onValueChange,
  sheetOpen,
  defaultSheetOpen = false,
  onSheetOpenChange,
  className,
  style,
  children,
  ref,
  ...props
}: SiteHeaderProps) {
  const header = useRef<HTMLElement | null>(null);
  const [internalValue, setInternalValue] = useState(defaultValue);
  const current = value === undefined ? internalValue : value;
  const [switching, setSwitching] = useState(false);
  const [internalSheet, setInternalSheet] = useState(defaultSheetOpen);
  const currentSheet = sheetOpen ?? internalSheet;
  const [condensed, setCondensed] = useState(false);
  const [offset, setOffset] = useState(0);
  const offsetRef = useRef(0);
  offsetRef.current = offset;

  const valueRef = useRef(current);
  valueRef.current = current;
  const timer = useRef<number | undefined>(undefined);
  const hoverOpenedAt = useRef(0);

  const setMenu = (next: string | null) => {
    window.clearTimeout(timer.current);
    const previous = valueRef.current;
    if (next === previous) return;
    valueRef.current = next;
    setSwitching(previous !== null && next !== null);
    if (value === undefined) setInternalValue(next);
    onValueChange?.(next);
  };
  const setMenuRef = useRef(setMenu);
  setMenuRef.current = setMenu;

  const setSheet = (next: boolean) => {
    if (next) setMenu(null);
    if (sheetOpen === undefined) setInternalSheet(next);
    onSheetOpenChange?.(next);
  };

  const hoverOpen = (next: string) => {
    window.clearTimeout(timer.current);
    if (valueRef.current === next) return;
    // Another menu is open: hand over at once instead of closing and reopening.
    if (valueRef.current !== null) return setMenu(next);
    timer.current = window.setTimeout(() => {
      hoverOpenedAt.current = Date.now();
      setMenuRef.current(next);
    }, OPEN_DELAY);
  };
  const hoverClose = () => {
    window.clearTimeout(timer.current);
    if (valueRef.current === null) return;
    timer.current = window.setTimeout(() => setMenuRef.current(null), CLOSE_DELAY);
  };

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Condense once the page scrolls past the announcement, in the nearest scrolling ancestor.
  useEffect(() => {
    const node = header.current;
    if (!node) return;
    const parent = scrollParent(node);
    const target: HTMLElement | Window = parent ?? window;
    const update = () => {
      const top = parent ? parent.scrollTop : window.scrollY;
      setCondensed(top > offsetRef.current + CONDENSE_AT);
    };
    update();
    target.addEventListener("scroll", update, { passive: true });
    return () => target.removeEventListener("scroll", update);
  }, []);

  // An open menu closes on a press outside the header and on Escape, which returns focus to
  // its trigger when focus was inside the menu.
  useEffect(() => {
    if (current === null) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) setMenuRef.current(null);
    };
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const trigger = header.current?.querySelector<HTMLElement>(
        '[data-slot="site-header-menu-trigger"][aria-expanded="true"]',
      );
      const focusInside = trigger?.closest("li")?.contains(document.activeElement);
      setMenuRef.current(null);
      if (focusInside) trigger?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [current]);

  const offsetStyle = offset
    ? ({ ...style, "--site-header-offset": `${offset}px` } as CSSProperties)
    : style;

  return (
    <Context.Provider
      value={{
        variant,
        condensed,
        value: current,
        switching,
        setValue: setMenu,
        hoverOpen,
        hoverClose,
        openedByHover: () => Date.now() - hoverOpenedAt.current < HOVER_GRACE,
        sheetOpen: currentSheet,
        setSheetOpen: setSheet,
        setOffset,
      }}
    >
      <Sheet open={currentSheet} onOpenChange={setSheet}>
        <header
          data-slot="site-header"
          data-variant={variant}
          data-condensed={condensed || undefined}
          className={cn(siteHeaderVariants({ variant }), className)}
          style={offsetStyle}
          {...props}
          ref={(node) => {
            header.current = node;
            assignRef(ref, node);
          }}
        >
          {children}
        </header>
      </Sheet>
    </Context.Provider>
  );
}

/**
 * The place above the row for an Announcement Bar. It scrolls away with the page while the row
 * stays pinned; dismissing the announcement gives its height back.
 */
export function SiteHeaderAnnouncement({ className, ref, ...props }: ComponentProps<"div">) {
  const context = useSiteHeader("SiteHeaderAnnouncement");
  const node = useRef<HTMLDivElement | null>(null);
  const { setOffset } = context;
  useEffect(() => {
    const element = node.current;
    if (!element) return;
    const measure = () => setOffset(element.offsetHeight);
    measure();
    if (typeof ResizeObserver !== "function") return () => setOffset(0);
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => {
      observer.disconnect();
      setOffset(0);
    };
  }, [setOffset]);
  return (
    <div
      data-slot="site-header-announcement"
      className={cn("pointer-events-auto min-w-0", className)}
      {...props}
      ref={(element) => {
        node.current = element;
        assignRef(ref, element);
      }}
    />
  );
}

const rowVariants = cva(
  "relative box-border flex min-w-0 items-center motion-reduce:transition-none",
  {
    variants: {
      variant: {
        bar: "h-14 gap-2 bg-background px-4 shadow-[inset_0_-1px_0_var(--border)] transition-[background-color] duration-200 ease-out @min-[768px]:gap-6 @min-[768px]:px-6 data-condensed:bg-background/80 data-condensed:backdrop-blur-md",
        floating:
          "pointer-events-auto mx-3 mt-3 h-12 gap-2 rounded-full bg-card pr-1.5 pl-4 shadow-[0_0_0_1px_var(--border)] transition-[translate,background-color,box-shadow] duration-300 ease-out-quint @min-[768px]:mx-auto @min-[768px]:w-[calc(100%-48px)] @min-[768px]:max-w-[1040px] @min-[768px]:gap-5 data-condensed:-translate-y-1.5 data-condensed:bg-card/85 data-condensed:shadow-[0_0_0_1px_var(--border-strong),0_12px_28px_-10px_oklch(0_0_0/0.32),0_2px_6px_-2px_oklch(0_0_0/0.12)] data-condensed:backdrop-blur-md",
        // Centered flanks the brand with two navs that share the width: the first ends at the
        // brand, the second starts after it, and the actions follow.
        centered:
          "[&>[data-slot=site-header-nav]]:order-1 [&>[data-slot=site-header-nav]>ul]:justify-end [&>[data-slot=site-header-nav]~[data-slot=site-header-nav]]:order-3 [&>[data-slot=site-header-nav]~[data-slot=site-header-nav]>ul]:justify-start [&>[data-slot=site-header-actions]]:order-4 h-16 gap-2 bg-background px-4 shadow-[inset_0_-1px_0_transparent] transition-[background-color,box-shadow] duration-200 ease-out @min-[768px]:px-8 data-condensed:bg-background/80 data-condensed:shadow-[inset_0_-1px_0_var(--border)] data-condensed:backdrop-blur-md",
      },
    },
  },
);

/** The header row: brand, navigation, actions, and the sheet trigger. */
export function SiteHeaderRow({ className, ...props }: ComponentProps<"div">) {
  const context = useSiteHeader("SiteHeaderRow");
  return (
    <div
      data-slot="site-header-row"
      data-condensed={context.condensed || undefined}
      className={cn(rowVariants({ variant: context.variant }), className)}
      {...props}
    />
  );
}

/** The brand link. Give it the site name as text, or a labelled mark. */
export function SiteHeaderBrand({ className, ...props }: ComponentProps<"a">) {
  const context = useSiteHeader("SiteHeaderBrand");
  const centered = context.variant === "centered";
  return (
    <a
      data-slot="site-header-brand"
      className={cn(
        "inline-flex h-8 shrink-0 items-center gap-2 rounded-full text-[14px]/5 font-medium tracking-[-0.01em] whitespace-nowrap text-foreground no-underline outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid [&_svg:not([class*='size-'])]:size-5",
        // Centered: in flow between the navs, or centered between the menu button and the
        // primary action below 768px.
        centered &&
          "text-[15px]/5 @max-[768px]:absolute @max-[768px]:left-1/2 @max-[768px]:-translate-x-1/2 @min-[768px]:order-2 @min-[768px]:mx-4",
        className,
      )}
      {...props}
    />
  );
}

export type SiteHeaderNavProps = ComponentProps<"nav">;

/**
 * A navigation landmark of links and menus. In the row it shows from a 768px header; inside
 * SiteHeaderSheet it lists the same parts as rows and disclosures. Centered splits two navs
 * around the brand.
 */
export function SiteHeaderNav({
  "aria-label": ariaLabel = "Main",
  className,
  children,
  ...props
}: SiteHeaderNavProps) {
  const context = useSiteHeader("SiteHeaderNav");
  const surface = useContext(SurfaceContext);
  const sheet = surface === "sheet";
  const centered = context.variant === "centered";
  return (
    <nav
      data-slot="site-header-nav"
      aria-label={ariaLabel}
      className={cn(
        "min-w-0",
        !sheet && "hidden @min-[768px]:block",
        !sheet && centered && "flex-1 basis-0",
        className,
      )}
      {...props}
    >
      <ul className={cn("m-0 list-none p-0", sheet ? "grid gap-0.5" : "flex items-center gap-0.5")}>
        {children}
      </ul>
    </nav>
  );
}

const pressable =
  "transition-[background-color,color,scale] duration-[120ms,120ms,140ms] ease-[ease-out,ease-out,cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100";
const focusRing =
  "outline-none focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid";

export type SiteHeaderLinkProps = ComponentProps<"a"> & {
  /** Marks the current page with `aria-current="page"`. */
  active?: boolean;
};

/** A plain navigation link. */
export function SiteHeaderLink({
  active = false,
  className,
  "aria-current": ariaCurrent,
  ...props
}: SiteHeaderLinkProps) {
  useSiteHeader("SiteHeaderLink");
  const sheet = useContext(SurfaceContext) === "sheet";
  return (
    <li className="min-w-0">
      <a
        data-slot="site-header-link"
        aria-current={ariaCurrent ?? (active ? "page" : undefined)}
        className={cn(
          "flex min-w-0 items-center font-medium whitespace-nowrap no-underline",
          focusRing,
          sheet
            ? "min-h-11 rounded-[10px] px-3 text-[14px]/5 text-foreground transition-[background-color] duration-120 ease-out hover:bg-accent focus-visible:-outline-offset-2 aria-[current=page]:bg-accent motion-reduce:transition-none"
            : cn(
                "h-8 rounded-full px-3 text-[13px]/[18px] text-muted-foreground hover:bg-accent hover:text-foreground aria-[current=page]:bg-accent aria-[current=page]:text-foreground",
                pressable,
              ),
          className,
        )}
        {...props}
      />
    </li>
  );
}

export type SiteHeaderMenuProps = ComponentProps<"li"> & {
  /** Identifies the menu in the root's `value`. Defaults to a generated id. */
  value?: string;
};

/**
 * One grouped menu: a trigger and its panel. In the row it is a disclosure that opens on hover
 * intent, click, Enter, Space, or ArrowDown; inside SiteHeaderSheet it is a collapsible row.
 */
export function SiteHeaderMenu({
  value,
  className,
  children,
  onPointerEnter,
  onPointerLeave,
  onBlur,
  ...props
}: SiteHeaderMenuProps) {
  const context = useSiteHeader("SiteHeaderMenu");
  const surface = useContext(SurfaceContext);
  const id = useId();
  const menuValue = value ?? id;
  const [sheetOpen, setSheetOpen] = useState(false);
  const open = surface === "row" && context.value === menuValue;
  const [rendered, setRendered] = useState(open);
  if (open && !rendered) setRendered(true);

  if (surface === "sheet") {
    return (
      <MenuContextValue.Provider
        value={{ value: menuValue, id, open: sheetOpen, surface, rendered: true, setRendered }}
      >
        {/* Collapsible's open/onOpenChange API is the same on Radix and Base UI. */}
        <Collapsible asChild open={sheetOpen} onOpenChange={setSheetOpen}>
          <li
            data-slot="site-header-menu"
            data-state={sheetOpen ? "open" : "closed"}
            className={cn("min-w-0", className)}
            {...props}
          >
            {children}
          </li>
        </Collapsible>
      </MenuContextValue.Provider>
    );
  }

  return (
    <MenuContextValue.Provider
      value={{ value: menuValue, id, open, surface, rendered, setRendered }}
    >
      <li
        data-slot="site-header-menu"
        data-state={open ? "open" : "closed"}
        className={cn("relative min-w-0", className)}
        {...props}
        onPointerEnter={(event) => {
          onPointerEnter?.(event);
          if (event.pointerType === "mouse") context.hoverOpen(menuValue);
        }}
        onPointerLeave={(event) => {
          onPointerLeave?.(event);
          // A menu opened by keyboard or click stays open while focus is inside it.
          if (
            event.pointerType === "mouse" &&
            !event.currentTarget.contains(document.activeElement)
          )
            context.hoverClose();
        }}
        onBlur={(event) => {
          onBlur?.(event);
          // Only focus moving to another element closes the menu. A press on a label or padding
          // inside the panel blurs to the body (no related target); presses outside the header
          // are handled by the root's pointerdown listener.
          const next = event.relatedTarget as Node | null;
          if (open && next && !event.currentTarget.contains(next)) context.setValue(null);
        }}
      >
        {children}
      </li>
    </MenuContextValue.Provider>
  );
}

const chevron =
  "size-3.5 shrink-0 text-subtle-foreground transition-[rotate,color] duration-180 ease-out-quint group-aria-expanded/trigger:rotate-180 group-aria-expanded/trigger:text-foreground motion-reduce:transition-none";

export function SiteHeaderMenuTrigger({ className, children, ...props }: ComponentProps<"button">) {
  const context = useSiteHeader("SiteHeaderMenuTrigger");
  const menu = useMenu("SiteHeaderMenuTrigger");
  const contentId = `${menu.id}-content`;

  if (menu.surface === "sheet") {
    return (
      <CollapsibleTrigger
        type="button"
        data-slot="site-header-menu-trigger"
        className={cn(
          "group/trigger flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-[10px] border-0 bg-transparent px-3 text-start text-[14px]/5 font-medium text-foreground transition-[background-color] duration-120 ease-out hover:bg-accent motion-reduce:transition-none",
          focusRing,
          "focus-visible:-outline-offset-2",
          className,
        )}
        {...props}
        aria-controls={contentId}
      >
        {children}
        <ChevronDown aria-hidden="true" strokeWidth={1.75} className={chevron} />
      </CollapsibleTrigger>
    );
  }

  const focusItem = (pick: (items: HTMLElement[]) => HTMLElement | undefined) => {
    flushSync(() => context.setValue(menu.value));
    pick(focusables(document.getElementById(contentId)))?.focus();
  };

  return (
    <Button
      type="button"
      variant="ghost"
      data-slot="site-header-menu-trigger"
      className={cn(
        "group/trigger h-8 gap-1 rounded-full py-0 pr-2.5 pl-3 text-[13px]/[18px] font-medium text-muted-foreground hover:bg-accent hover:text-foreground has-[>svg]:pr-2.5 has-[>svg]:pl-3 aria-expanded:bg-accent aria-expanded:text-foreground dark:hover:bg-accent",
        pressable,
        focusRing,
        className,
      )}
      {...props}
      id={`${menu.id}-trigger`}
      aria-expanded={menu.open}
      aria-controls={menu.rendered ? contentId : undefined}
      onClick={(event) => {
        props.onClick?.(event);
        if (event.defaultPrevented) return;
        // A pointer click right after hover opened the menu keeps it open.
        if (menu.open && event.detail > 0 && context.openedByHover()) return;
        context.setValue(menu.open ? null : menu.value);
      }}
      onKeyDown={(event) => {
        props.onKeyDown?.(event);
        if (event.defaultPrevented) return;
        if (event.key === "ArrowDown") {
          event.preventDefault();
          focusItem((items) => items[0]);
        } else if (event.key === "ArrowUp") {
          event.preventDefault();
          focusItem((items) => items.at(-1));
        }
      }}
    >
      {children}
      <ChevronDown aria-hidden="true" strokeWidth={1.75} className={chevron} />
    </Button>
  );
}

const contentVariants = cva(
  // The `before:` strip bridges the gap to the trigger so hover survives the trip down.
  "absolute top-full z-50 box-border grid w-max max-w-[min(640px,calc(100vw-32px))] grid-flow-col auto-cols-[minmax(232px,1fr)] rounded-[14px] bg-popover p-1 text-popover-foreground shadow-[0_0_0_1px_var(--border-strong),0_12px_28px_-10px_oklch(0_0_0/0.32),0_2px_6px_-2px_oklch(0_0_0/0.12)] before:absolute before:inset-x-0 before:content-[''] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-96 data-[state=open]:duration-180 data-[state=open]:ease-out-quint data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-96 data-[state=closed]:duration-120 data-[state=closed]:ease-out data-[state=closed]:fill-mode-forwards data-[motion=instant]:animate-none motion-reduce:animate-none",
  {
    variants: {
      // The panel sits 8px below the row, whatever the row's height.
      variant: {
        bar: "mt-5 before:-top-5 before:h-5",
        floating: "mt-4 before:-top-4 before:h-4",
        centered: "mt-6 before:-top-6 before:h-6",
      },
      align: {
        start: "left-0 origin-top-left",
        end: "right-0 origin-top-right",
      },
    },
  },
);

export type SiteHeaderMenuContentProps = ComponentProps<"div"> & {
  /** Which trigger edge the panel lines up with in the row. */
  align?: "start" | "end";
};

/**
 * The menu panel. It mounts when the menu opens and unmounts once its exit ends; the trigger's
 * `aria-controls` points at it while it exists. Arrow keys, Home, and End move between its links;
 * following a link closes it.
 */
export function SiteHeaderMenuContent({
  align = "start",
  className,
  children,
  ...props
}: SiteHeaderMenuContentProps) {
  const context = useSiteHeader("SiteHeaderMenuContent");
  const menu = useMenu("SiteHeaderMenuContent");
  const ref = useRef<HTMLDivElement>(null);
  const contentId = `${menu.id}-content`;
  const instant = context.switching;
  const { setRendered } = menu;

  useEffect(() => {
    if (menu.open) return;
    // Without an exit animation (a hand-over, reduced motion, no CSS) the panel hides at once.
    const name = ref.current ? window.getComputedStyle(ref.current).animationName : "";
    if (instant || !name || name === "none") setRendered(false);
  }, [menu.open, instant, setRendered]);

  if (menu.surface === "sheet") {
    return (
      <div
        inert={!menu.open}
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-300 ease-out-quint motion-reduce:transition-none",
          menu.open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <div
            data-slot="site-header-menu-content"
            data-state={menu.open ? "open" : "closed"}
            className={cn("grid gap-2 pt-1 pb-3 pl-3", className)}
            {...props}
            id={contentId}
          >
            {children}
          </div>
        </div>
      </div>
    );
  }

  // Mounted only while open or exiting, so hovering a trigger adds the panel instead of
  // revealing a sibling that was there all along.
  if (!menu.rendered) return null;

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    props.onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const items = focusables(event.currentTarget);
    const index = items.indexOf(document.activeElement as HTMLElement);
    const target =
      event.key === "ArrowDown"
        ? items[(index + 1) % items.length]
        : event.key === "ArrowUp"
          ? items[(index - 1 + items.length) % items.length]
          : event.key === "Home"
            ? items[0]
            : event.key === "End"
              ? items.at(-1)
              : undefined;
    if (!target) return;
    event.preventDefault();
    target.focus();
  };

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: the panel moves focus between its links, which are the interactive elements.
    <div
      ref={ref}
      data-slot="site-header-menu-content"
      data-state={menu.open ? "open" : "closed"}
      data-motion={instant ? "instant" : undefined}
      data-align={align}
      className={cn(contentVariants({ variant: context.variant, align }), className)}
      {...props}
      id={contentId}
      onKeyDown={handleKeyDown}
      onClick={(event) => {
        props.onClick?.(event);
        if ((event.target as Element).closest?.("a[href]")) context.setValue(null);
      }}
      onAnimationEnd={(event) => {
        props.onAnimationEnd?.(event);
        if (event.target === event.currentTarget && !menu.open) setRendered(false);
      }}
    >
      {children}
    </div>
  );
}

const GroupContext = createContext<{ labelId: string; setLabelled: (on: boolean) => void } | null>(
  null,
);

/** A titled column of links inside a menu panel. */
export function SiteHeaderMenuGroup({ className, ...props }: ComponentProps<"div">) {
  const menu = useMenu("SiteHeaderMenuGroup");
  const labelId = useId();
  const [labelled, setLabelled] = useState(false);
  return (
    <GroupContext.Provider value={{ labelId, setLabelled }}>
      {/* biome-ignore lint/a11y/useSemanticElements: a fieldset is for form controls; this names a set of links. */}
      <div
        role="group"
        aria-labelledby={labelled ? labelId : undefined}
        data-slot="site-header-menu-group"
        className={cn(
          "grid min-w-0 content-start gap-0.5",
          menu.surface === "row" ? "p-1" : "",
          className,
        )}
        {...props}
      />
    </GroupContext.Provider>
  );
}

/** Names a menu group. */
export function SiteHeaderMenuLabel({ className, ...props }: ComponentProps<"p">) {
  const group = useContext(GroupContext);
  if (!group) throw new Error("SiteHeaderMenuLabel must be used within SiteHeaderMenuGroup");
  const { setLabelled } = group;
  useEffect(() => {
    setLabelled(true);
    return () => setLabelled(false);
  }, [setLabelled]);
  return (
    <p
      data-slot="site-header-menu-label"
      className={cn("m-0 px-2.5 pt-1.5 pb-1 text-[11.5px]/4 text-subtle-foreground", className)}
      {...props}
      id={group.labelId}
    />
  );
}

export type SiteHeaderMenuLinkProps = ComponentProps<"a"> & {
  /** Marks the current page with `aria-current="page"`. */
  active?: boolean;
};

/**
 * A titled link with an optional icon and a short description: compose SiteHeaderMenuLinkIcon,
 * SiteHeaderMenuLinkTitle, and SiteHeaderMenuLinkDescription.
 */
export function SiteHeaderMenuLink({
  active = false,
  className,
  "aria-current": ariaCurrent,
  ...props
}: SiteHeaderMenuLinkProps) {
  const menu = useMenu("SiteHeaderMenuLink");
  return (
    <a
      data-slot="site-header-menu-link"
      aria-current={ariaCurrent ?? (active ? "page" : undefined)}
      className={cn(
        "group/link grid grid-cols-[minmax(0,1fr)] items-start gap-x-3 gap-y-0.5 rounded-[10px] text-foreground no-underline transition-[background-color] duration-120 ease-out hover:bg-accent aria-[current=page]:bg-accent has-[>[data-slot=site-header-menu-link-icon]]:grid-cols-[28px_minmax(0,1fr)] motion-reduce:transition-none",
        focusRing,
        "focus-visible:-outline-offset-2",
        menu.surface === "row" ? "p-2.5" : "px-3 py-2",
        className,
      )}
      {...props}
    />
  );
}

export function SiteHeaderMenuLinkIcon({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      aria-hidden="true"
      data-slot="site-header-menu-link-icon"
      className={cn(
        "row-span-2 grid size-7 place-items-center rounded-[8px] bg-secondary text-muted-foreground transition-[color] duration-120 ease-out group-hover/link:text-foreground motion-reduce:transition-none [&_svg:not([class*='size-'])]:size-3.5",
        className,
      )}
      {...props}
    />
  );
}

export function SiteHeaderMenuLinkTitle({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="site-header-menu-link-title"
      className={cn("min-w-0 text-[13px]/[18px] font-medium text-foreground", className)}
      {...props}
    />
  );
}

export function SiteHeaderMenuLinkDescription({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="site-header-menu-link-description"
      className={cn("min-w-0 text-[12px]/4 text-pretty text-muted-foreground", className)}
      {...props}
    />
  );
}

/** Actions at the end of the row, or stacked at the foot of the sheet. */
export function SiteHeaderActions({ className, ...props }: ComponentProps<"div">) {
  const context = useSiteHeader("SiteHeaderActions");
  const sheet = useContext(SurfaceContext) === "sheet";
  return (
    <div
      data-slot="site-header-actions"
      className={cn(
        sheet
          ? "mt-auto grid gap-2 pt-6"
          : cn(
              "ml-auto flex shrink-0 items-center",
              context.variant === "floating" ? "gap-1.5" : "gap-2",
            ),
        className,
      )}
      {...props}
    />
  );
}

export type SiteHeaderActionProps = ComponentProps<"a"> & {
  /** One primary action per header takes the accent; secondary actions are raised pills. */
  priority?: "primary" | "secondary";
};

/**
 * A link styled as a pill. In the row, secondary actions show from a 768px header; compose them
 * again inside SiteHeaderSheet for small screens.
 */
export function SiteHeaderAction({
  priority = "primary",
  className,
  ...props
}: SiteHeaderActionProps) {
  const context = useSiteHeader("SiteHeaderAction");
  const sheet = useContext(SurfaceContext) === "sheet";
  const primary = priority === "primary";
  return (
    <Button
      asChild
      variant={primary ? "default" : "secondary"}
      className={cn(
        "gap-1.5 rounded-full py-0 font-medium no-underline transition-[filter,background-color,scale] duration-[120ms,120ms,140ms] ease-[ease-out,ease-out,cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100",
        focusRing,
        sheet
          ? "h-10 w-full px-4 text-[14px]/5 has-[>svg]:px-4"
          : cn(
              "px-3.5 text-[13px]/[18px] has-[>svg]:px-3.5",
              context.variant === "bar" ? "h-8" : "h-9 px-4 has-[>svg]:px-4",
              !primary && "hidden @min-[768px]:inline-flex",
            ),
        primary
          ? "bg-primary text-primary-foreground hover:bg-primary hover:brightness-108"
          : "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklab,var(--secondary)_85%,var(--foreground))]",
        className,
      )}
    >
      <a data-slot="site-header-action" data-priority={priority} {...props} />
    </Button>
  );
}

/** Opens the mobile sheet. It shows below a 768px header. */
export function SiteHeaderSheetTrigger({
  "aria-label": ariaLabel = "Open menu",
  className,
  children = <Menu aria-hidden="true" strokeWidth={1.75} className="size-4" />,
  ...props
}: ComponentProps<"button">) {
  const context = useSiteHeader("SiteHeaderSheetTrigger");
  return (
    <SheetTrigger asChild>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={ariaLabel}
        data-slot="site-header-sheet-trigger"
        className={cn(
          "shrink-0 rounded-full text-muted-foreground hover:bg-accent hover:text-foreground @min-[768px]:hidden dark:hover:bg-accent",
          "transition-[background-color,color,scale] duration-[120ms,120ms,140ms] ease-[ease-out,ease-out,cubic-bezier(0.23,1,0.32,1)] active:scale-[0.94] motion-reduce:transition-none motion-reduce:active:scale-100",
          focusRing,
          context.variant === "bar" ? "size-8" : "size-9",
          context.variant === "centered" && "order-first",
          className,
        )}
        {...props}
      >
        {children}
      </Button>
    </SheetTrigger>
  );
}

export type SiteHeaderSheetProps = Omit<
  ComponentProps<typeof SheetContent>,
  "side" | "showCloseButton" | "title"
> & {
  /** The sheet's visible title, which also names the dialog. */
  title?: ReactNode;
};

/**
 * The mobile navigation: a modal sheet from the end edge. Compose SiteHeaderNav and
 * SiteHeaderActions inside it; menus become disclosures. Escape, the overlay, the close button,
 * and following any link close it, and focus returns to the trigger.
 */
export function SiteHeaderSheet({
  title = "Menu",
  className,
  children,
  onClick,
  ...props
}: SiteHeaderSheetProps) {
  const context = useSiteHeader("SiteHeaderSheet");
  return (
    <SheetContent
      aria-describedby={undefined}
      side="right"
      showCloseButton={false}
      data-slot="site-header-sheet"
      className={cn(
        "box-border h-full max-h-dvh w-[min(100%,360px)] max-w-full gap-0 border-0 bg-popover p-0 text-[13px]/[18px] text-popover-foreground shadow-[0_0_0_1px_var(--border),-12px_0_32px_-16px_oklch(0_0_0/0.24)] ease-[cubic-bezier(0.23,1,0.32,1)] sm:max-w-full",
        "data-[state=open]:duration-240 data-open:duration-240 data-[state=closed]:duration-160 data-closed:duration-160 data-[state=open]:fade-in-0 data-open:fade-in-0 data-[state=closed]:fade-out-0 data-closed:fade-out-0 data-[state=open]:slide-in-from-right-6 data-open:slide-in-from-right-6 data-[state=closed]:slide-out-to-right-6 data-closed:slide-out-to-right-6",
        "motion-reduce:data-[state=open]:animate-none motion-reduce:data-open:animate-none motion-reduce:data-[state=closed]:animate-none motion-reduce:data-closed:animate-none",
        className,
      )}
      {...props}
      onClick={(event) => {
        onClick?.(event);
        // Following any link inside the sheet is navigation, so the sheet gets out of the way.
        if ((event.target as Element).closest?.("a[href]")) context.setSheetOpen(false);
      }}
    >
      <SurfaceContext.Provider value="sheet">
        <div className="flex h-14 flex-none items-center justify-between gap-3 pr-3 pl-6">
          <SheetTitle className="m-0 text-[14px]/5 font-medium tracking-[-0.01em] text-foreground">
            {title}
          </SheetTitle>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Close menu"
            data-slot="site-header-sheet-close"
            className={cn(
              "size-8 rounded-full text-muted-foreground hover:bg-accent hover:text-foreground dark:hover:bg-accent",
              "transition-[background-color,color,scale] duration-[120ms,120ms,140ms] ease-[ease-out,ease-out,cubic-bezier(0.23,1,0.32,1)] active:scale-[0.94] motion-reduce:transition-none motion-reduce:active:scale-100",
              focusRing,
            )}
            onClick={() => context.setSheetOpen(false)}
          >
            <X aria-hidden="true" strokeWidth={1.75} className="size-4" />
          </Button>
        </div>
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-3 pb-6">{children}</div>
      </SurfaceContext.Provider>
    </SheetContent>
  );
}
