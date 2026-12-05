"use client";

import { Fragment, useState } from "react";
import {
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableColumn,
  DataTableContent,
  DataTableEmpty,
  DataTableError,
  DataTableExpanded,
  DataTableHeader,
  DataTableLoading,
  DataTablePagination,
  DataTableRetry,
  DataTableRow,
  type DataTableSort,
  DataTableStateAction,
  DataTableStateDescription,
  DataTableStateTitle,
  type DataTableVariant,
} from "@/components/ui/uai/data-table";
import {
  DataTableToolbar,
  DataTableToolbarBulkActions,
  DataTableToolbarButton,
  DataTableToolbarClearSelection,
  DataTableToolbarExport,
  DataTableToolbarGroup,
  DataTableToolbarSearch,
  DataTableToolbarSelectionCount,
  type DataTableToolbarVariant,
} from "@/components/ui/uai/data-table-toolbar";

type Status = "Overdue" | "Open" | "Paid" | "Draft";
type Invoice = {
  id: string;
  customer: string;
  status: Status;
  due: string;
  dueOn: number;
  amount: number;
  contact: string;
  terms: string;
  items: string;
  activity: string;
};

const invoices: Invoice[] = [
  {
    id: "INV-2041",
    customer: "Northwind Logistics",
    status: "Overdue",
    due: "Sep 28",
    dueOn: 20260928,
    amount: 4820,
    contact: "ap@northwind.io",
    terms: "Net 30",
    items: "Freight audit, 3 lanes",
    activity: "Reminder sent Oct 2",
  },
  {
    id: "INV-2042",
    customer: "Lumen Studio",
    status: "Paid",
    due: "Oct 4",
    dueOn: 20261004,
    amount: 1260,
    contact: "billing@lumen.studio",
    terms: "Due on receipt",
    items: "Brand refresh, phase 2",
    activity: "Paid by card Oct 3",
  },
  {
    id: "INV-2043",
    customer: "Harbor & Pine",
    status: "Draft",
    due: "Oct 18",
    dueOn: 20261018,
    amount: 932.5,
    contact: "finance@harborpine.com",
    terms: "Net 15",
    items: "Menu photography",
    activity: "Edited Oct 1",
  },
  {
    id: "INV-2044",
    customer: "Atlas Robotics",
    status: "Open",
    due: "Oct 12",
    dueOn: 20261012,
    amount: 12400,
    contact: "payables@atlasrobotics.com",
    terms: "Net 30",
    items: "Fleet telemetry, 40 units",
    activity: "Viewed Sep 29",
  },
  {
    id: "INV-2045",
    customer: "Brightline Health",
    status: "Paid",
    due: "Oct 1",
    dueOn: 20261001,
    amount: 3075,
    contact: "ap@brightline.health",
    terms: "Net 30",
    items: "Patient intake forms",
    activity: "Paid by ACH Sep 30",
  },
  {
    id: "INV-2046",
    customer: "Kestrel Foods",
    status: "Overdue",
    due: "Sep 21",
    dueOn: 20260921,
    amount: 2148.4,
    contact: "accounts@kestrelfoods.co",
    terms: "Net 15",
    items: "Cold-chain sensors, 12 units",
    activity: "Second reminder sent Sep 29",
  },
  {
    id: "INV-2047",
    customer: "Monarch Legal",
    status: "Open",
    due: "Oct 15",
    dueOn: 20261015,
    amount: 6600,
    contact: "office@monarchlegal.com",
    terms: "Net 30",
    items: "Retainer, October",
    activity: "Sent Sep 15",
  },
  {
    id: "INV-2048",
    customer: "Fieldstone Labs",
    status: "Draft",
    due: "Oct 30",
    dueOn: 20261030,
    amount: 845,
    contact: "ops@fieldstonelabs.com",
    terms: "Net 30",
    items: "Sample storage, Q4",
    activity: "Created Sep 30",
  },
  {
    id: "INV-2049",
    customer: "Orbit Coffee Co.",
    status: "Paid",
    due: "Sep 30",
    dueOn: 20260930,
    amount: 410.75,
    contact: "hello@orbitcoffee.co",
    terms: "Due on receipt",
    items: "Espresso machine service",
    activity: "Paid by card Sep 30",
  },
];

const PAGE_SIZE = 6;

const statusTone: Record<Status, string> = {
  Overdue: "bg-destructive/14 text-destructive-ink",
  Open: "bg-primary/14 text-primary-ink",
  Paid: "bg-success/14 text-success-ink",
  Draft: "bg-muted text-muted-foreground",
};

const toolbarVariant: Record<DataTableVariant, DataTableToolbarVariant> = {
  card: "toolbar",
  plain: "stacked",
  compact: "compact",
};

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

function compare(a: Invoice, b: Invoice, column: string) {
  if (column === "amount") return a.amount - b.amount;
  if (column === "due") return a.dueOn - b.dueOn;
  if (column === "customer") return a.customer.localeCompare(b.customer);
  return a.id.localeCompare(b.id);
}

export function DataTablePreview({
  variant = "card",
  state = "ready",
}: {
  variant?: DataTableVariant;
  state?: "ready" | "loading" | "empty" | "error";
}) {
  const [status, setStatus] = useState(state === "empty" ? "ready" : state);
  const [search, setSearch] = useState(state === "empty" ? "Acme" : "");
  const [sort, setSort] = useState<DataTableSort | null>({ column: "due", direction: "ascending" });
  const [selected, setSelected] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [updates, setUpdates] = useState<Record<string, Partial<Invoice>>>({});

  const query = search.trim().toLowerCase();
  const matches = invoices
    .map((invoice) => ({ ...invoice, ...updates[invoice.id] }))
    .filter(
      (invoice) =>
        !query ||
        invoice.customer.toLowerCase().includes(query) ||
        invoice.id.toLowerCase().includes(query),
    );
  const sorted = sort
    ? [...matches].sort(
        (a, b) => compare(a, b, sort.column) * (sort.direction === "ascending" ? 1 : -1),
      )
    : matches;
  const pageCount = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const rows = sorted.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const first = (current - 1) * PAGE_SIZE + 1;

  // Bulk actions update the selected invoices and keep them selected, so focus stays on the bar.
  function update(change: Partial<Invoice>) {
    setUpdates((previous) => ({
      ...previous,
      ...Object.fromEntries(selected.map((id) => [id, { ...previous[id], ...change }])),
    }));
  }

  function retry() {
    setStatus("loading");
    window.setTimeout(() => setStatus("ready"), 900);
  }

  return (
    <div className="grid gap-3">
      <DataTableToolbar
        variant={toolbarVariant[variant]}
        search={search}
        onSearchChange={(next) => {
          setSearch(next);
          setPage(1);
        }}
        selectedCount={selected.length}
        onClearSelection={() => setSelected([])}
      >
        <DataTableToolbarSearch
          label="Search invoices"
          placeholder="Search customer or invoice…"
          className="placeholder:text-muted-foreground"
        />
        <DataTableToolbarGroup>
          <DataTableToolbarExport />
        </DataTableToolbarGroup>
        <DataTableToolbarBulkActions>
          <DataTableToolbarSelectionCount />
          <DataTableToolbarButton onClick={() => update({ activity: "Reminder sent just now" })}>
            Send reminder
          </DataTableToolbarButton>
          <DataTableToolbarButton
            onClick={() => update({ status: "Paid", activity: "Marked as paid just now" })}
          >
            Mark as paid
          </DataTableToolbarButton>
          <DataTableToolbarClearSelection />
        </DataTableToolbarBulkActions>
      </DataTableToolbar>

      <DataTable
        variant={variant}
        selectable
        expandable
        sort={sort}
        onSortChange={setSort}
        selected={selected}
        onSelectedChange={setSelected}
        defaultExpanded={["INV-2046"]}
      >
        <DataTableContent aria-label="Invoices" className="max-h-[288px]">
          <DataTableHeader selectAllLabel="Select all invoices on this page">
            <DataTableColumn value="id" sortable>
              Invoice
            </DataTableColumn>
            <DataTableColumn value="customer" sortable>
              Customer
            </DataTableColumn>
            <DataTableColumn value="status">Status</DataTableColumn>
            <DataTableColumn value="due" sortable>
              Due
            </DataTableColumn>
            <DataTableColumn value="amount" sortable align="end">
              Amount
            </DataTableColumn>
          </DataTableHeader>
          <DataTableBody>
            {status === "loading" ? (
              <DataTableLoading rows={PAGE_SIZE} label="Loading invoices" />
            ) : status === "error" ? (
              <DataTableError>
                <DataTableStateTitle>Couldn’t load invoices</DataTableStateTitle>
                <DataTableStateDescription>
                  The billing service timed out after 30 seconds. Your search and sort are kept.
                </DataTableStateDescription>
                <DataTableRetry onClick={retry} />
              </DataTableError>
            ) : rows.length === 0 ? (
              <DataTableEmpty>
                <DataTableStateTitle>No invoices match “{search.trim()}”</DataTableStateTitle>
                <DataTableStateDescription>
                  Search by customer name or invoice number, such as INV-2044.
                </DataTableStateDescription>
                <DataTableStateAction onClick={() => setSearch("")}>
                  Clear search
                </DataTableStateAction>
              </DataTableEmpty>
            ) : (
              rows.map((invoice) => (
                <Fragment key={invoice.id}>
                  <DataTableRow value={invoice.id} label={`${invoice.id}, ${invoice.customer}`}>
                    <DataTableCell className="text-[12px] text-subtle-foreground tabular-nums">
                      {invoice.id}
                    </DataTableCell>
                    <DataTableCell className="font-medium">{invoice.customer}</DataTableCell>
                    <DataTableCell>
                      <span
                        className={`inline-flex h-5 items-center rounded-full px-2 text-[11.5px] font-medium ${statusTone[invoice.status]}`}
                      >
                        {invoice.status}
                      </span>
                    </DataTableCell>
                    <DataTableCell className="text-muted-foreground tabular-nums">
                      {invoice.due}
                    </DataTableCell>
                    <DataTableCell align="end" className="font-medium">
                      {currency.format(invoice.amount)}
                    </DataTableCell>
                  </DataTableRow>
                  <DataTableExpanded value={invoice.id}>
                    <dl className="m-0 grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-x-6 gap-y-2.5">
                      {[
                        ["Billing contact", invoice.contact],
                        ["Terms", invoice.terms],
                        ["Line items", invoice.items],
                        ["Last activity", invoice.activity],
                      ].map(([term, detail]) => (
                        <div key={term} className="grid min-w-0 gap-0.5">
                          <dt className="text-[11.5px] text-subtle-foreground">{term}</dt>
                          <dd className="m-0 text-[12.5px] text-foreground wrap-anywhere">
                            {detail}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </DataTableExpanded>
                </Fragment>
              ))
            )}
          </DataTableBody>
        </DataTableContent>
        <DataTablePagination page={current} pageCount={pageCount} onPageChange={setPage}>
          {status === "loading"
            ? "Loading invoices…"
            : status === "error"
              ? "Invoices unavailable"
              : sorted.length === 0
                ? "No invoices"
                : `${first}–${first + rows.length - 1} of ${sorted.length} invoices`}
        </DataTablePagination>
      </DataTable>
    </div>
  );
}
