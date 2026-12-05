"use client";

import { cva } from "class-variance-authority";
import {
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  CircleAlert,
  Minus,
  RotateCw,
} from "lucide-react";
import {
  type ComponentProps,
  createContext,
  type RefObject,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/uai-utils";

export const DATA_TABLE_VARIANTS = ["card", "plain", "compact"] as const;
export type DataTableVariant = (typeof DATA_TABLE_VARIANTS)[number];
export type DataTableSortDirection = "ascending" | "descending";
export type DataTableSort = { column: string; direction: DataTableSortDirection };

export type DataTableProps = ComponentProps<"div"> & {
  variant?: DataTableVariant;
  /** Adds a checkbox column with select-all in the header. */
  selectable?: boolean;
  /** Adds a disclosure column; pair each row with a `DataTableExpanded` of the same value. */
  expandable?: boolean;
  /** The sorted column, or `null` for the source order. Sorting the rows stays with you. */
  sort?: DataTableSort | null;
  defaultSort?: DataTableSort | null;
  onSortChange?: (sort: DataTableSort | null) => void;
  /** Selected row values. Rows on other pages stay selected until you clear them. */
  selected?: string[];
  defaultSelected?: string[];
  onSelectedChange?: (selected: string[]) => void;
  /** Expanded row values. */
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (expanded: string[]) => void;
};

type Column = { key: string; align: "start" | "end" };

type DataTableContextValue = {
  variant: DataTableVariant;
  selectable: boolean;
  expandable: boolean;
  sort: DataTableSort | null;
  toggleSort: (column: string, label: string) => void;
  selected: string[];
  setRowSelected: (value: string, selected: boolean) => void;
  allSelected: boolean;
  someSelected: boolean;
  rowCount: number;
  toggleAll: () => void;
  registerRow: (value: string) => () => void;
  expanded: string[];
  toggleExpanded: (value: string) => void;
  columns: Column[];
  registerColumn: (key: string, align: Column["align"]) => () => void;
  /** Column count for full-width cells: the declared columns plus the select and disclosure columns. */
  span: number;
  busy: boolean;
  startLoading: (label: string) => () => void;
  announce: (message: string) => void;
  scroller: RefObject<HTMLElement | null>;
  detailsId: (value: string) => string;
};

const Context = createContext<DataTableContextValue | null>(null);

function useDataTable(part: string) {
  const context = useContext(Context);
  if (!context) throw new Error(`${part} must be used within DataTable`);
  return context;
}

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function useControllable<T>(value: T | undefined, defaultValue: T, onChange?: (next: T) => void) {
  const [internal, setInternal] = useState(defaultValue);
  const current = value === undefined ? internal : value;
  const set = (next: T) => {
    if (value === undefined) setInternal(next);
    onChange?.(next);
  };
  return [current, set] as const;
}

/**
 * When a part that holds focus unmounts (Retry swapped for loading rows, a filtered-out row, an
 * empty state's action), hand focus to the table's scroll region instead of dropping it on the
 * page. Layout cleanups run while the node is still attached, so `contains` still sees it.
 */
function useFocusFallback(
  ref: RefObject<HTMLElement | null>,
  scroller: RefObject<HTMLElement | null>,
) {
  useIsomorphicLayoutEffect(() => {
    const node = ref.current;
    return () => {
      if (node?.contains(document.activeElement)) scroller.current?.focus({ preventScroll: true });
    };
  }, [ref, scroller]);
}

const dataTableVariants = cva("flex min-w-0 flex-col text-foreground", {
  variants: {
    variant: {
      card: "overflow-hidden rounded-[14px] border bg-card text-[13px]/[18px] text-card-foreground",
      plain: "bg-transparent text-[13px]/[18px]",
      compact: "overflow-hidden rounded-xl border bg-card p-1 text-[12px]/4 text-card-foreground",
    },
  },
});

export function DataTable({
  variant = "card",
  selectable = false,
  expandable = false,
  sort: sortProp,
  defaultSort = null,
  onSortChange,
  selected: selectedProp,
  defaultSelected = [],
  onSelectedChange,
  expanded: expandedProp,
  defaultExpanded = [],
  onExpandedChange,
  className,
  children,
  ...props
}: DataTableProps) {
  const id = useId();
  const scroller = useRef<HTMLElement>(null);
  const [sort, setSort] = useControllable(sortProp, defaultSort, onSortChange);
  const [selected, setSelected] = useControllable(selectedProp, defaultSelected, onSelectedChange);
  const [expanded, setExpanded] = useControllable(expandedProp, defaultExpanded, onExpandedChange);
  const [rows, setRows] = useState<string[]>([]);
  const [columns, setColumns] = useState<Column[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  // A trailing no-break space alternates so the same message is announced again.
  const announce = useCallback((next: string) => {
    setMessage((previous) => (previous === next ? `${next} ` : next));
  }, []);
  const registerRow = useCallback((value: string) => {
    setRows((previous) => (previous.includes(value) ? previous : [...previous, value]));
    return () => setRows((previous) => previous.filter((row) => row !== value));
  }, []);
  const registerColumn = useCallback((key: string, align: Column["align"]) => {
    setColumns((previous) => [...previous.filter((column) => column.key !== key), { key, align }]);
    return () => setColumns((previous) => previous.filter((column) => column.key !== key));
  }, []);
  const startLoading = useCallback(
    (label: string) => {
      setBusy(true);
      announce(label);
      return () => setBusy(false);
    },
    [announce],
  );

  const allSelected = rows.length > 0 && rows.every((row) => selected.includes(row));
  const someSelected = !allSelected && rows.some((row) => selected.includes(row));
  const extra = (selectable ? 1 : 0) + (expandable ? 1 : 0);

  const context: DataTableContextValue = {
    variant,
    selectable,
    expandable,
    sort,
    toggleSort: (column, label) => {
      const next: DataTableSort | null =
        sort?.column !== column
          ? { column, direction: "ascending" }
          : sort.direction === "ascending"
            ? { column, direction: "descending" }
            : null;
      setSort(next);
      announce(next ? `Sorted by ${label}, ${next.direction}` : `Sort by ${label} cleared`);
    },
    selected,
    setRowSelected: (value, checked) => {
      const others = selected.filter((row) => row !== value);
      setSelected(checked ? [...others, value] : others);
    },
    allSelected,
    someSelected,
    rowCount: rows.length,
    toggleAll: () => {
      if (allSelected) {
        setSelected(selected.filter((row) => !rows.includes(row)));
        announce("Selection cleared");
      } else {
        setSelected([...selected, ...rows.filter((row) => !selected.includes(row))]);
        announce(rows.length === 1 ? "1 row selected" : `All ${rows.length} rows selected`);
      }
    },
    registerRow,
    expanded,
    toggleExpanded: (value) =>
      setExpanded(
        expanded.includes(value) ? expanded.filter((row) => row !== value) : [...expanded, value],
      ),
    columns,
    registerColumn,
    // Before the columns register (the server render), span generously; browsers clamp it.
    span: columns.length > 0 ? columns.length + extra : 100,
    busy,
    startLoading,
    announce,
    scroller,
    detailsId: (value) => `${id}-details-${value.replace(/[^\w-]/g, "-")}`,
  };

  return (
    <Context.Provider value={context}>
      <div
        data-slot="data-table"
        data-variant={variant}
        className={cn(dataTableVariants({ variant }), className)}
        {...props}
      >
        {children}
        <span role="status" className="sr-only">
          {message}
        </span>
      </div>
    </Context.Provider>
  );
}

const contentVariants = cva(
  "@container/data-table relative min-w-0 overflow-auto overscroll-contain focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring *:data-[slot=table-container]:overflow-visible",
  {
    variants: {
      variant: {
        card: "",
        plain: "rounded-[10px]",
        compact: "rounded-lg",
      },
    },
  },
);

/**
 * The scroll region and the table. Give it a `max-h-*` class to keep the header in view while
 * rows scroll; it scrolls sideways when the columns don't fit. Focusable so keyboard users can
 * scroll it.
 */
export function DataTableContent({
  "aria-label": label = "Table",
  className,
  children,
  ...props
}: ComponentProps<"section">) {
  const context = useDataTable("DataTableContent");
  return (
    <section
      aria-label={label}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrollable region must be reachable by keyboard.
      tabIndex={0}
      data-slot="data-table-content"
      className={cn(contentVariants({ variant: context.variant }), className)}
      {...props}
      ref={context.scroller}
    >
      <Table
        aria-label={label}
        aria-busy={context.busy || undefined}
        data-slot="data-table-table"
        className="w-full border-separate border-spacing-0 text-[length:inherit]"
      >
        {children}
      </Table>
    </section>
  );
}

const headCellVariants = cva("sticky top-0 z-1 align-middle font-medium whitespace-nowrap", {
  variants: {
    variant: {
      card: "h-9 bg-card px-3 text-[12px]/4 text-subtle-foreground shadow-[inset_0_-1px_0_var(--border)] first:pl-4 last:pr-4",
      plain:
        "h-8 bg-background px-3 text-[12px]/4 text-subtle-foreground shadow-[inset_0_-1px_0_var(--border)] first:pl-2 last:pr-2",
      // Compact trades the hairline for a tonal band inset in the card.
      compact:
        "h-7 bg-muted px-2 text-[11.5px]/4 text-muted-foreground first:rounded-l-lg first:pl-2.5 last:rounded-r-lg last:pr-2.5",
    },
  },
});

const cellVariants = cva(
  "bg-(color:--data-table-row) py-0 align-middle whitespace-nowrap transition-[background-color] duration-120 ease-out motion-reduce:transition-none",
  {
    variants: {
      variant: {
        card: "h-11 border-border px-3 first:pl-4 last:pr-4 [tr:not(:first-child)>&]:border-t",
        plain: "h-10 px-3 first:rounded-l-lg first:pl-2 last:rounded-r-lg last:pr-2",
        compact:
          "h-8 border-border/70 px-2 first:pl-2.5 last:pr-2.5 [tr:not(:first-child)>&]:border-t",
      },
    },
  },
);

// The row only sets a tone; cells paint it, so Plain's rounded ends clip the fill.
const rowTone =
  "border-b-0 hover:bg-transparent has-aria-expanded:bg-transparent data-[state=selected]:bg-transparent [--data-table-row:transparent] data-[state=selected]:[--data-table-row:color-mix(in_oklab,var(--primary)_8%,transparent)]";

const checkboxClass =
  "relative size-4 rounded-[4px] border-subtle-foreground shadow-none after:absolute after:-inset-1 after:content-[''] hover:border-muted-foreground focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid disabled:cursor-default data-[state=checked]:border-primary data-checked:border-primary aria-[checked=mixed]:border-primary aria-[checked=mixed]:bg-primary dark:aria-[checked=mixed]:bg-primary [&_svg]:size-3";

/** The shadcn Checkbox with a mixed state both Radix and Base UI render the same way. */
function DataTableCheckbox({
  mixed = false,
  compact,
  className,
  ...props
}: ComponentProps<typeof Checkbox> & { mixed?: boolean; compact: boolean }) {
  return (
    <span className="relative inline-flex align-middle">
      <Checkbox
        {...props}
        aria-checked={mixed ? "mixed" : props.checked === true}
        className={cn(
          checkboxClass,
          compact && "size-3.5 after:-inset-[5px] [&_svg]:size-2.5",
          className,
        )}
      />
      {mixed ? (
        <Minus
          aria-hidden="true"
          strokeWidth={3}
          className={cn(
            "pointer-events-none absolute inset-0 m-auto text-primary-foreground",
            compact ? "size-2.5" : "size-3",
          )}
        />
      ) : null}
    </span>
  );
}

export function DataTableHeader({
  selectAllLabel = "Select all rows",
  className,
  children,
  ...props
}: ComponentProps<"thead"> & { selectAllLabel?: string }) {
  const context = useDataTable("DataTableHeader");
  const head = headCellVariants({ variant: context.variant });
  return (
    <TableHeader
      data-slot="data-table-header"
      className={cn("[&_tr]:border-b-0", className)}
      {...props}
    >
      <TableRow className="border-b-0 hover:bg-transparent">
        {context.selectable ? (
          <TableHead className={cn(head, "w-0 pr-0")}>
            <DataTableCheckbox
              compact={context.variant === "compact"}
              aria-label={selectAllLabel}
              checked={context.allSelected}
              mixed={context.someSelected}
              disabled={context.rowCount === 0}
              onCheckedChange={() => context.toggleAll()}
            />
          </TableHead>
        ) : null}
        {context.expandable ? (
          <TableHead className={cn(head, "w-0 px-0 first:pl-2")}>
            <span className="sr-only">Details</span>
          </TableHead>
        ) : null}
        {children}
      </TableRow>
    </TableHeader>
  );
}

const sortButtonClass =
  "group/sort -mx-1.5 h-6 gap-1 rounded-full px-1.5 text-[length:inherit] font-medium text-inherit transition-[background-color,color,scale] duration-[120ms,120ms,140ms] ease-[ease-out,ease-out,cubic-bezier(0.23,1,0.32,1)] has-[>svg]:px-1.5 hover:bg-accent hover:text-foreground focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid active:scale-[0.97] data-sorted:text-foreground motion-reduce:transition-none motion-reduce:active:scale-100 dark:hover:bg-accent";

export function DataTableColumn({
  value,
  sortable = false,
  align = "start",
  className,
  children,
  ...props
}: Omit<ComponentProps<"th">, "align"> & {
  /** The column id that `sort.column` names. */
  value: string;
  sortable?: boolean;
  align?: "start" | "end";
}) {
  const context = useDataTable("DataTableColumn");
  const key = useId();
  const { registerColumn } = context;
  useIsomorphicLayoutEffect(() => registerColumn(key, align), [registerColumn, key, align]);
  const direction = context.sort?.column === value ? context.sort.direction : undefined;
  return (
    <TableHead
      scope="col"
      aria-sort={direction}
      data-slot="data-table-column"
      className={cn(
        headCellVariants({ variant: context.variant }),
        align === "end" ? "text-right" : "text-left",
        className,
      )}
      {...props}
    >
      {sortable ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          data-sorted={direction ? "" : undefined}
          data-direction={direction}
          className={cn(sortButtonClass, align === "end" && "flex-row-reverse")}
          onClick={(event) =>
            context.toggleSort(value, event.currentTarget.textContent?.trim() || value)
          }
        >
          {children}
          <span aria-hidden="true" className="grid size-3.5 shrink-0 place-items-center">
            <ChevronsUpDown
              strokeWidth={1.75}
              className="col-start-1 row-start-1 size-3.5 opacity-55 transition-opacity duration-200 ease-out-quint group-hover/sort:opacity-100 group-data-sorted/sort:opacity-0 motion-reduce:transition-none"
            />
            <ArrowUp
              strokeWidth={2}
              className="col-start-1 row-start-1 size-3.5 opacity-0 transition-[opacity,rotate] duration-200 ease-out-quint group-data-sorted/sort:opacity-100 group-data-[direction=descending]/sort:rotate-180 motion-reduce:transition-none"
            />
          </span>
        </Button>
      ) : (
        children
      )}
    </TableHead>
  );
}

export function DataTableBody({ className, ...props }: ComponentProps<"tbody">) {
  const context = useDataTable("DataTableBody");
  const ref = useRef<HTMLTableSectionElement>(null);
  const wasBusy = useRef(context.busy);
  // Loaded rows fade in over the skeleton's place instead of snapping (never on sort or filter).
  useIsomorphicLayoutEffect(() => {
    const body = ref.current;
    if (wasBusy.current && !context.busy && body && typeof body.animate === "function") {
      if (!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
        body.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 200,
          easing: "cubic-bezier(0.23, 1, 0.32, 1)",
        });
      }
    }
    wasBusy.current = context.busy;
  }, [context.busy]);
  return (
    <TableBody
      data-slot="data-table-body"
      className={cn("[&_tr:last-child]:border-0", className)}
      {...props}
      ref={ref}
    />
  );
}

const toggleClass =
  "size-7 rounded-full p-0 text-muted-foreground transition-[background-color,color,scale] duration-[120ms,120ms,140ms] ease-[ease-out,ease-out,cubic-bezier(0.23,1,0.32,1)] hover:bg-accent hover:text-foreground focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid active:scale-[0.94] aria-expanded:text-foreground motion-reduce:transition-none motion-reduce:active:scale-100 dark:hover:bg-accent";

export function DataTableRow({
  value,
  label = value,
  expandable,
  className,
  children,
  ...props
}: Omit<ComponentProps<"tr">, "value"> & {
  value: string;
  /** Names the row in its checkbox and disclosure labels, such as "Select INV-2041". */
  label?: string;
  /** Set to `false` for a row with nothing to expand. */
  expandable?: boolean;
}) {
  const context = useDataTable("DataTableRow");
  const ref = useRef<HTMLTableRowElement>(null);
  const { registerRow } = context;
  useIsomorphicLayoutEffect(() => registerRow(value), [registerRow, value]);
  useFocusFallback(ref, context.scroller);
  const selected = context.selected.includes(value);
  const open = context.expanded.includes(value);
  const compact = context.variant === "compact";
  const cell = cellVariants({ variant: context.variant });
  return (
    <TableRow
      data-slot="data-table-row"
      data-state={selected ? "selected" : undefined}
      data-expanded={open ? "" : undefined}
      className={cn(
        rowTone,
        "hover:[--data-table-row:color-mix(in_oklab,var(--foreground)_4%,transparent)] data-[state=selected]:hover:[--data-table-row:color-mix(in_oklab,var(--primary)_11%,transparent)]",
        className,
      )}
      {...props}
      ref={ref}
    >
      {context.selectable ? (
        <TableCell className={cn(cell, "w-0 pr-0")}>
          <DataTableCheckbox
            compact={compact}
            aria-label={`Select ${label}`}
            checked={selected}
            onCheckedChange={(checked) => context.setRowSelected(value, checked === true)}
          />
        </TableCell>
      ) : null}
      {context.expandable ? (
        <TableCell className={cn(cell, "w-0 px-0 first:pl-2")}>
          {expandable === false ? null : (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Details for ${label}`}
              aria-expanded={open}
              aria-controls={context.detailsId(value)}
              onClick={() => context.toggleExpanded(value)}
              className={cn(toggleClass, compact && "size-6")}
            >
              <ChevronRight
                aria-hidden="true"
                strokeWidth={1.75}
                className={cn(
                  "transition-[rotate] duration-180 ease-out-quint motion-reduce:transition-none",
                  open && "rotate-90",
                  compact ? "size-3.5" : "size-4",
                )}
              />
            </Button>
          )}
        </TableCell>
      ) : null}
      {children}
    </TableRow>
  );
}

export function DataTableCell({
  align = "start",
  className,
  ...props
}: Omit<ComponentProps<"td">, "align"> & { align?: "start" | "end" }) {
  const context = useDataTable("DataTableCell");
  return (
    <TableCell
      data-slot="data-table-cell"
      className={cn(
        cellVariants({ variant: context.variant }),
        align === "end" ? "text-right tabular-nums" : "text-left",
        className,
      )}
      {...props}
    />
  );
}

const expandedInsetVariants = cva("", {
  variants: {
    variant: {
      card: "mx-4 mb-3 rounded-[10px] bg-muted/60 px-3.5 py-3",
      plain: "mx-2 mb-2 rounded-[10px] bg-muted/60 px-3.5 py-3",
      compact: "mx-2 mb-1.5 rounded-lg bg-muted/60 px-2.5 py-2",
    },
  },
});

/** Details for the row with the same `value`. Render it right after that row. */
export function DataTableExpanded({
  value,
  className,
  children,
  ...props
}: Omit<ComponentProps<"tr">, "value"> & { value: string }) {
  const context = useDataTable("DataTableExpanded");
  const open = context.expanded.includes(value);
  const selected = context.selected.includes(value);
  return (
    <TableRow
      data-slot="data-table-expanded"
      data-state={selected ? "selected" : undefined}
      className={cn(rowTone, className)}
      {...props}
    >
      <TableCell
        colSpan={context.span}
        className="h-auto bg-(color:--data-table-row) p-0 whitespace-normal transition-[background-color] duration-120 ease-out motion-reduce:transition-none"
      >
        <div
          id={context.detailsId(value)}
          data-state={open ? "open" : "closed"}
          inert={!open}
          className="grid grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity] duration-300 ease-out-quint data-[state=open]:grid-rows-[1fr] data-[state=open]:opacity-100 motion-reduce:transition-none"
        >
          {/* `clip`, not `hidden`: a scroll container here would stop the sticky pin below. */}
          <div className="min-h-0 overflow-clip">
            {/* Pinned to the visible width, so details stay readable while wide tables scroll. */}
            <div className="sticky left-0 w-[100cqw] max-w-full">
              <div className={expandedInsetVariants({ variant: context.variant })}>{children}</div>
            </div>
          </div>
        </div>
      </TableCell>
    </TableRow>
  );
}

const skeletonClass =
  "h-2.5 animate-none rounded-full bg-muted bg-[linear-gradient(90deg,var(--muted)_0%,color-mix(in_oklab,var(--muted)_45%,transparent)_50%,var(--muted)_100%)] bg-size-[200%_100%] motion-safe:animate-skeleton-shimmer";
const skeletonWidths = ["w-[64%]", "w-[80%]", "w-[48%]", "w-[72%]", "w-[56%]"];

/**
 * Skeleton rows at the loaded rows' geometry: same cells, same heights. Marks the table busy and
 * announces `label` while it is mounted.
 */
export function DataTableLoading({
  rows = 5,
  label = "Loading rows",
  className,
}: {
  rows?: number;
  label?: string;
  className?: string;
}) {
  const context = useDataTable("DataTableLoading");
  const { startLoading } = context;
  useIsomorphicLayoutEffect(() => startLoading(label), [startLoading, label]);
  const cell = cellVariants({ variant: context.variant });
  return Array.from({ length: rows }, (_, row) => (
    <TableRow
      // biome-ignore lint/suspicious/noArrayIndexKey: placeholder rows have no identity.
      key={row}
      aria-hidden="true"
      data-slot="data-table-loading"
      className={cn(rowTone, className)}
    >
      {context.selectable ? (
        <TableCell className={cn(cell, "w-0 pr-0")}>
          <Skeleton
            className={cn(
              skeletonClass,
              "block rounded-[4px]",
              context.variant === "compact" ? "size-3.5" : "size-4",
            )}
          />
        </TableCell>
      ) : null}
      {context.expandable ? (
        <TableCell className={cn(cell, "w-0 px-0 first:pl-2")}>
          <span className={cn("block", context.variant === "compact" ? "size-6" : "size-7")} />
        </TableCell>
      ) : null}
      {context.columns.map((column, index) => (
        <TableCell key={column.key} className={cell}>
          <Skeleton
            className={cn(
              skeletonClass,
              "min-w-6",
              skeletonWidths[(row * 2 + index) % skeletonWidths.length],
              column.align === "end" && "ml-auto",
            )}
          />
        </TableCell>
      ))}
    </TableRow>
  ));
}

const stateVariants = cva(
  "flex flex-col items-center justify-center gap-1 text-center text-pretty",
  {
    variants: {
      variant: {
        card: "min-h-[184px] px-6 py-8",
        plain: "min-h-[184px] px-6 py-8",
        compact: "min-h-[136px] px-4 py-5",
      },
    },
  },
);

function StateRow({
  role,
  slot,
  className,
  children,
  ...props
}: ComponentProps<"div"> & { slot: string }) {
  const context = useDataTable(slot === "data-table-error" ? "DataTableError" : "DataTableEmpty");
  const ref = useRef<HTMLTableRowElement>(null);
  useFocusFallback(ref, context.scroller);
  return (
    <TableRow ref={ref} className={cn(rowTone, "hover:bg-transparent")}>
      <TableCell colSpan={context.span} className="h-auto p-0 whitespace-normal">
        <div
          role={role}
          data-slot={slot}
          className={cn(stateVariants({ variant: context.variant }), className)}
          {...props}
        >
          {children}
        </div>
      </TableCell>
    </TableRow>
  );
}

/** Replaces the rows when there are none. Say what would appear here and the one next step. */
export function DataTableEmpty(props: ComponentProps<"div">) {
  return <StateRow role="status" slot="data-table-empty" {...props} />;
}

/** Replaces the rows when they fail to load. Name what failed and compose `DataTableRetry`. */
export function DataTableError({ children, ...props }: ComponentProps<"div">) {
  return (
    <StateRow role="alert" slot="data-table-error" {...props}>
      <span
        aria-hidden="true"
        className="mb-1.5 grid size-7 place-items-center rounded-full bg-destructive/14 text-destructive-ink"
      >
        <CircleAlert strokeWidth={2} className="size-3.5" />
      </span>
      {children}
    </StateRow>
  );
}

export function DataTableStateTitle({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      data-slot="data-table-state-title"
      className={cn("m-0 font-medium text-foreground", className)}
      {...props}
    />
  );
}

export function DataTableStateDescription({ className, ...props }: ComponentProps<"p">) {
  const context = useDataTable("DataTableStateDescription");
  return (
    <p
      data-slot="data-table-state-description"
      className={cn(
        "m-0 max-w-[46ch] text-balance text-muted-foreground",
        context.variant === "compact" ? "text-[12px]/4" : "text-[12.5px]/[18px]",
        className,
      )}
      {...props}
    />
  );
}

const pillVariants = cva(
  "mt-2 gap-1.5 rounded-full border-0 bg-secondary py-0 font-medium text-foreground transition-[background-color,scale] duration-[120ms,140ms] ease-[ease-out,cubic-bezier(0.23,1,0.32,1)] hover:bg-[color-mix(in_oklab,var(--secondary)_85%,var(--foreground))] focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100 [&_svg:not([class*='size-'])]:size-3.5 [&>svg]:text-muted-foreground",
  {
    variants: {
      variant: {
        card: "h-7 px-3 text-[12.5px]/[18px] has-[>svg]:px-3",
        plain: "h-7 px-3 text-[12.5px]/[18px] has-[>svg]:px-3",
        compact: "h-6 px-2.5 text-[12px]/4 has-[>svg]:px-2.5",
      },
    },
  },
);

/** The empty or error state's one action, such as "Clear search". */
export function DataTableStateAction({ className, ...props }: ComponentProps<"button">) {
  const context = useDataTable("DataTableStateAction");
  return (
    <Button
      type="button"
      variant="secondary"
      data-slot="data-table-state-action"
      className={cn(pillVariants({ variant: context.variant }), className)}
      {...props}
    />
  );
}

/** Retries the load. Focus moves to the table while the rows reload, so it isn't lost. */
export function DataTableRetry({ children = "Retry", ...props }: ComponentProps<"button">) {
  return (
    <DataTableStateAction data-slot="data-table-retry" {...props}>
      <RotateCw strokeWidth={1.75} aria-hidden="true" className="size-3.5" />
      {children}
    </DataTableStateAction>
  );
}

export type DataTablePaginationProps = ComponentProps<"nav"> & {
  /** The current page, starting at 1. */
  page?: number;
  defaultPage?: number;
  pageCount: number;
  onPageChange?: (page: number) => void;
};

const paginationVariants = cva("flex min-w-0 items-center", {
  variants: {
    variant: {
      card: "min-h-11 gap-2 border-t py-2 pr-2.5 pl-4",
      plain: "min-h-10 gap-2 pt-2 pr-0.5 pl-2",
      compact: "mt-1 min-h-8 gap-1.5 border-t border-border/70 pt-1 pr-0.5 pl-1.5",
    },
  },
});

const pageButtonClass =
  "size-7 rounded-full border-0 bg-secondary p-0 text-foreground transition-[background-color,scale] duration-[120ms,140ms] ease-[ease-out,cubic-bezier(0.23,1,0.32,1)] hover:bg-[color-mix(in_oklab,var(--secondary)_85%,var(--foreground))] focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid active:scale-[0.94] aria-disabled:cursor-default aria-disabled:opacity-45 aria-disabled:hover:bg-secondary aria-disabled:active:scale-100 motion-reduce:transition-none motion-reduce:active:scale-100";

/**
 * Previous and next page controls with "Page 2 of 4". Children describe the range, such as
 * "7–12 of 20 invoices". At either end the button stays focusable and reports itself unavailable,
 * so focus never drops when the last page is reached.
 */
export function DataTablePagination({
  page,
  defaultPage = 1,
  pageCount,
  onPageChange,
  "aria-label": label = "Pagination",
  className,
  children,
  ...props
}: DataTablePaginationProps) {
  const context = useDataTable("DataTablePagination");
  const [current, setCurrent] = useControllable(page, defaultPage, onPageChange);
  const count = Math.max(1, pageCount);
  const compact = context.variant === "compact";
  const go = (next: number) => {
    if (next < 1 || next > count || next === current) return;
    setCurrent(next);
    context.announce(`Page ${next} of ${count}`);
    context.scroller.current?.scrollTo?.({ top: 0 });
  };
  const previous = current <= 1;
  const last = current >= count;
  return (
    <nav
      aria-label={label}
      data-slot="data-table-pagination"
      className={cn(paginationVariants({ variant: context.variant }), className)}
      {...props}
    >
      <div
        className={cn(
          "mr-auto min-w-0 truncate text-muted-foreground tabular-nums",
          compact ? "text-[11.5px]/4" : "text-[12px]/4",
        )}
      >
        {children}
      </div>
      <span
        className={cn(
          "shrink-0 text-subtle-foreground tabular-nums",
          compact ? "text-[11.5px]/4" : "text-[12px]/4",
        )}
      >
        Page {Math.min(current, count)} of {count}
      </span>
      <span className={cn("flex shrink-0", compact ? "gap-1" : "gap-1.5")}>
        <Button
          type="button"
          variant="secondary"
          size="icon"
          aria-label="Previous page"
          aria-disabled={previous || undefined}
          onClick={() => go(current - 1)}
          className={cn(pageButtonClass, compact && "size-6")}
        >
          <ChevronLeft aria-hidden="true" strokeWidth={1.75} className="size-3.5" />
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="icon"
          aria-label="Next page"
          aria-disabled={last || undefined}
          onClick={() => go(current + 1)}
          className={cn(pageButtonClass, compact && "size-6")}
        >
          <ChevronRight aria-hidden="true" strokeWidth={1.75} className="size-3.5" />
        </Button>
      </span>
    </nav>
  );
}
