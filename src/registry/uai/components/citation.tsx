"use client";

import { ArrowUpRight } from "lucide-react";
import {
  type ComponentProps,
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverAnchor, PopoverContent } from "@/components/ui/popover";
import { cn } from "@/lib/uai-utils";

export const CITATION_VARIANTS = ["number", "chip", "underline"] as const;
export type CitationVariant = (typeof CITATION_VARIANTS)[number];
export type CitationProps = ComponentProps<"span"> & {
  variant?: CitationVariant;
  /** Source number shown by the default marker. */
  index?: number;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
};

type CitationContextValue = {
  id: string;
  index?: number;
  variant: CitationVariant;
  open: boolean;
  setOpen: (open: boolean) => void;
  rootRef: React.RefObject<HTMLSpanElement | null>;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
  contentRef: React.RefObject<HTMLDivElement | null>;
  /** Puts focus back on the marker without reopening the preview that focus would open. */
  restoreFocus: () => void;
  isRestoringFocus: () => boolean;
};

const CitationContext = createContext<CitationContextValue | null>(null);

function useCitation(part: string) {
  const context = useContext(CitationContext);
  if (!context) throw new Error(`${part} must be used within Citation`);
  return context;
}

/** A pointer that only passes over a citation on its way elsewhere opens nothing. */
const OPEN_DELAY = 150;
/** Long enough to move the pointer from the claim or the marker into the card. */
const CLOSE_DELAY = 300;
/** Announces that a citation opened, so the one that was open closes: one preview at a time. */
const OPEN_EVENT = "uai:citation-open";
const TABBABLE =
  "a[href],area[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex='-1']),[contenteditable='true']";

function tabbables(scope: ParentNode) {
  return Array.from(scope.querySelectorAll<HTMLElement>(TABBABLE)).filter(
    (element) => element.tabIndex >= 0 && !element.closest("[hidden],[inert]"),
  );
}

/** The card is portalled, so Tab out of it resumes the page order after the marker. */
function focusAfter(trigger: HTMLElement, skip: HTMLElement | null) {
  const order = tabbables(trigger.ownerDocument).filter((element) => !skip?.contains(element));
  const next = order[order.indexOf(trigger) + 1];
  if (!next) return false;
  next.focus();
  return true;
}

export function Citation({
  variant = "number",
  index,
  open,
  defaultOpen = false,
  onOpenChange,
  children,
  className,
  onPointerEnter,
  onPointerLeave,
  onBlur,
  onKeyDown,
  ...props
}: CitationProps) {
  const id = useId();
  const rootRef = useRef<HTMLSpanElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const openTimer = useRef<number | undefined>(undefined);
  const restoringFocus = useRef(false);
  const [internal, setInternal] = useState(defaultOpen);
  const visible = open ?? internal;
  // Pointer events can arrive before the next render, and the close timer outlives the render
  // that scheduled it, so both read the open state and the setter through refs.
  const visibleRef = useRef(visible);
  const setOpen = (next: boolean) => {
    window.clearTimeout(closeTimer.current);
    window.clearTimeout(openTimer.current);
    if (next === visibleRef.current) return;
    if (open === undefined) {
      visibleRef.current = next;
      setInternal(next);
    }
    if (next) document.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: id }));
    onOpenChange?.(next);
  };
  const setOpenRef = useRef(setOpen);
  useEffect(() => {
    visibleRef.current = visible;
    setOpenRef.current = setOpen;
  });
  // Opens once the pointer has settled; focus and press open at once through `setOpen`.
  const scheduleOpen = () => {
    window.clearTimeout(closeTimer.current);
    window.clearTimeout(openTimer.current);
    if (visibleRef.current) return;
    openTimer.current = window.setTimeout(() => setOpenRef.current(true), OPEN_DELAY);
  };
  // Closes after a grace period, so the pointer can cross from the claim or marker to the card.
  const scheduleClose = () => {
    window.clearTimeout(openTimer.current);
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpenRef.current(false), CLOSE_DELAY);
  };
  useEffect(
    () => () => {
      window.clearTimeout(openTimer.current);
      window.clearTimeout(closeTimer.current);
    },
    [],
  );
  useEffect(() => {
    if (!visible) return;
    const onOtherOpen = (event: Event) => {
      if ((event as CustomEvent<string>).detail !== id) setOpenRef.current(false);
    };
    document.addEventListener(OPEN_EVENT, onOtherOpen);
    return () => document.removeEventListener(OPEN_EVENT, onOtherOpen);
  }, [visible, id]);
  return (
    <CitationContext.Provider
      value={{
        id,
        index,
        variant,
        open: visible,
        setOpen,
        rootRef,
        triggerRef,
        contentRef,
        isRestoringFocus: () => restoringFocus.current,
        restoreFocus: () => {
          restoringFocus.current = true;
          triggerRef.current?.focus();
          restoringFocus.current = false;
        },
      }}
    >
      <Popover open={visible} onOpenChange={setOpen}>
        {/* biome-ignore lint/a11y/noStaticElementInteractions: hover and focus-out handlers coordinate the preview; the trigger is the interactive element. */}
        <span
          data-slot="citation"
          className={cn("relative inline", className)}
          {...props}
          ref={rootRef}
          data-variant={variant}
          data-state={visible ? "open" : "closed"}
          onPointerEnter={(event) => {
            onPointerEnter?.(event);
            if (event.pointerType !== "touch") scheduleOpen();
          }}
          // The card is portalled but stays a React child of this span, so enter and leave
          // here already cover it: moving between the marker and the card fires neither.
          onPointerLeave={(event) => {
            onPointerLeave?.(event);
            if (event.pointerType !== "touch") scheduleClose();
          }}
          onBlur={(event) => {
            onBlur?.(event);
            const next = event.relatedTarget as Node | null;
            const inside =
              next && (rootRef.current?.contains(next) || contentRef.current?.contains(next));
            if (!inside) setOpen(false);
          }}
          onKeyDown={onKeyDown}
        >
          {children}
        </span>
      </Popover>
    </CitationContext.Provider>
  );
}

export function CitationClaim({ className, ...props }: ComponentProps<"span">) {
  const context = useCitation("CitationClaim");
  const underline = context.variant === "underline";
  return (
    <span
      data-slot="citation-claim"
      className={cn(
        "rounded-[4px] decoration-dotted decoration-[1.5px] underline-offset-4",
        "[transition:background-color_120ms_ease-out,box-shadow_120ms_ease-out,text-decoration-color_120ms_ease-out]",
        underline && "underline",
        context.open ? "decoration-muted-foreground" : "decoration-border-strong",
        underline && context.open && "bg-foreground/7 ring-2 ring-foreground/7",
        className,
      )}
      {...props}
    />
  );
}

export function CitationTrigger({
  children,
  onClick,
  onFocus,
  onKeyDown,
  onPointerDown,
  className,
  ...props
}: ComponentProps<"button">) {
  const context = useCitation("CitationTrigger");
  const press = useRef<{ pointerType: string; wasOpen: boolean } | null>(null);
  const chip = context.variant === "chip";
  return (
    <PopoverAnchor asChild>
      <Button
        type="button"
        variant="ghost"
        data-slot="citation-trigger"
        aria-label={children === undefined ? `Source ${context.index ?? ""}`.trim() : undefined}
        className={cn(
          "relative mx-0.5 inline-flex shrink cursor-pointer items-center justify-center gap-1 border-0 bg-muted py-0 font-medium text-muted-foreground tabular-nums after:absolute after:-inset-1 after:content-['']",
          "transition-[background-color,color,scale] duration-[120ms,120ms,140ms] ease-[ease-out,ease-out,cubic-bezier(0.23,1,0.32,1)]",
          "hover:bg-[color-mix(in_oklab,var(--muted)_80%,var(--foreground))] hover:text-foreground aria-expanded:bg-[color-mix(in_oklab,var(--muted)_80%,var(--foreground))] aria-expanded:text-foreground dark:hover:bg-[color-mix(in_oklab,var(--muted)_80%,var(--foreground))]",
          "focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring active:scale-94",
          "motion-reduce:transition-none motion-reduce:active:scale-100",
          chip
            ? "h-5 rounded-md px-[7px] align-[1px] font-mono text-[11px]/none has-[>svg]:px-[7px]"
            : "h-[17px] min-w-[17px] rounded-full px-[5px] align-[2px] text-[10.5px]/none has-[>svg]:px-[5px]",
          className,
        )}
        {...props}
        ref={context.triggerRef}
        aria-expanded={context.open}
        aria-controls={`${context.id}-source`}
        onFocus={(event) => {
          onFocus?.(event);
          if (!event.defaultPrevented && !context.isRestoringFocus()) context.setOpen(true);
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.defaultPrevented || event.key !== "Tab" || event.shiftKey || !context.open)
            return;
          // The card is portalled, so hand Tab to its first control explicitly.
          const first = context.contentRef.current && tabbables(context.contentRef.current)[0];
          if (!first) return;
          event.preventDefault();
          first.focus();
        }}
        onPointerDown={(event) => {
          onPointerDown?.(event);
          press.current = { pointerType: event.pointerType, wasOpen: context.open };
        }}
        onClick={(event) => {
          onClick?.(event);
          const pointer = press.current;
          press.current = null;
          if (event.defaultPrevented) return;
          // Mouse hover already previews the source, so a click keeps it open.
          if (pointer?.pointerType === "mouse") context.setOpen(true);
          else if (pointer) context.setOpen(!pointer.wasOpen);
          else context.setOpen(!context.open);
        }}
      >
        {children ?? context.index}
      </Button>
    </PopoverAnchor>
  );
}

export function CitationPopover({
  children,
  className,
  onKeyDown,
  onAnimationStart,
  ...props
}: ComponentProps<typeof PopoverContent>) {
  const context = useCitation("CitationPopover");
  const withinCitation = (target: EventTarget | null) =>
    target instanceof Node && Boolean(context.rootRef.current?.contains(target));
  return (
    <PopoverContent
      role="group"
      aria-labelledby={`${context.id}-title`}
      data-slot="citation-popover"
      side="bottom"
      align="start"
      sideOffset={8}
      collisionPadding={16}
      className={cn(
        "grid w-[300px] max-w-[calc(100vw-32px)] origin-(--radix-popover-content-transform-origin) gap-1 rounded-[14px] border-0 bg-popover p-1 text-left text-[13px]/[18px] font-normal whitespace-normal text-popover-foreground",
        "shadow-[0_0_0_1px_var(--border-strong),0_16px_32px_-12px_rgb(0_0_0/0.28),0_4px_8px_-4px_rgb(0_0_0/0.12)]",
        "transition-none data-[side=bottom]:slide-in-from-top-0 data-[side=left]:slide-in-from-right-0 data-[side=right]:slide-in-from-left-0 data-[side=top]:slide-in-from-bottom-0",
        "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-96 data-[state=open]:duration-180 data-[state=open]:ease-out-quint motion-reduce:data-[state=open]:animate-none",
        "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-96 data-[state=closed]:duration-120 data-[state=closed]:ease-out motion-reduce:data-[state=closed]:animate-none",
        // A closing card must not take the pointer from the marker it covers, and the strip
        // over the offset keeps the hover alive between the marker and the card.
        "data-[state=closed]:pointer-events-none before:absolute before:inset-x-0 before:h-2 before:content-[''] data-[side=bottom]:before:-top-2 data-[side=top]:before:-bottom-2",
        className,
      )}
      {...props}
      ref={context.contentRef}
      id={`${context.id}-source`}
      // Focus stays on the marker: the card previews, Tab or a tap moves into it.
      onOpenAutoFocus={(event) => event.preventDefault()}
      onCloseAutoFocus={(event) => event.preventDefault()}
      onInteractOutside={(event) => {
        if (withinCitation(event.target)) event.preventDefault();
      }}
      onEscapeKeyDown={(event) => {
        event.preventDefault();
        const active = document.activeElement;
        const focused = withinCitation(active) || context.contentRef.current?.contains(active);
        context.setOpen(false);
        if (focused) context.restoreFocus();
      }}
      onAnimationStart={(event) => {
        onAnimationStart?.(event);
        // Collision handling can shift the card along the line, so grow it from the marker
        // itself rather than from the card's aligned edge.
        const card = event.currentTarget;
        const trigger = context.triggerRef.current;
        const frame = card.parentElement;
        if (event.target !== card || !trigger || !frame) return;
        const marker = trigger.getBoundingClientRect();
        const box = frame.getBoundingClientRect();
        const x = Math.min(Math.max(marker.left + marker.width / 2 - box.left, 0), box.width);
        card.style.transformOrigin = `${Math.round(x)}px ${card.dataset.side === "top" ? "100%" : "0"}`;
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || event.key !== "Tab") return;
        const trigger = context.triggerRef.current;
        const order = tabbables(event.currentTarget);
        if (!trigger || order.length === 0) return;
        if (event.shiftKey && document.activeElement === order[0]) {
          event.preventDefault();
          trigger.focus();
        } else if (!event.shiftKey && document.activeElement === order.at(-1)) {
          if (focusAfter(trigger, event.currentTarget)) event.preventDefault();
        }
      }}
    >
      {children}
    </PopoverContent>
  );
}

export function CitationSource({ className, ...props }: ComponentProps<"span">) {
  useCitation("CitationSource");
  return (
    <span
      data-slot="citation-source"
      className={cn(
        "flex items-center gap-1.5 px-2 pt-2 text-[11.5px]/4 text-subtle-foreground tabular-nums",
        className,
      )}
      {...props}
    />
  );
}

export function CitationTitle({ className, ...props }: ComponentProps<"span">) {
  const context = useCitation("CitationTitle");
  return (
    <span
      data-slot="citation-title"
      className={cn("block px-2 text-[13px]/[18px] font-medium text-balance", className)}
      {...props}
      id={`${context.id}-title`}
    />
  );
}

export function CitationExcerpt({ className, ...props }: ComponentProps<"span">) {
  useCitation("CitationExcerpt");
  return (
    <span
      data-slot="citation-excerpt"
      className={cn(
        "mx-2 mb-1.5 line-clamp-3 max-h-[54px] text-[12.5px]/[18px] text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

export function CitationLink({ children, className, ...props }: ComponentProps<"a">) {
  useCitation("CitationLink");
  return (
    <a
      data-slot="citation-link"
      className={cn(
        "flex min-h-8 items-center justify-between gap-2 rounded-[10px] bg-secondary pr-2 pl-2.5 text-[12.5px] font-medium text-secondary-foreground no-underline",
        "transition-[background-color] duration-120 ease-[ease-out] hover:bg-[color-mix(in_oklab,var(--secondary)_85%,var(--foreground))]",
        "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
        className,
      )}
      {...props}
    >
      <span className="min-w-0 overflow-hidden text-ellipsis">{children ?? "Open source"}</span>
      <ArrowUpRight
        size={14}
        strokeWidth={1.75}
        aria-hidden="true"
        className="flex-none text-muted-foreground size-3.5"
      />
    </a>
  );
}
