import { expect, mock, test } from "bun:test";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Fragment, useState } from "react";
import { DataTablePreview } from "@/components/registry/data-display/data-table-preview";
import { getPreviewControl } from "@/components/registry/registry-preview";
import {
  DATA_TABLE_VARIANTS,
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
  type DataTableProps,
  DataTableRetry,
  DataTableRow,
  DataTableStateTitle,
} from "@/registry/uai/components/data-table";

const people = [
  { id: "ada", name: "Ada Lovelace", runs: 12 },
  { id: "alan", name: "Alan Turing", runs: 30 },
  { id: "grace", name: "Grace Hopper", runs: 7 },
];

function Fixture({
  state = "ready",
  onRetry,
  ...props
}: Omit<DataTableProps, "children"> & {
  state?: "ready" | "loading" | "error" | "empty";
  onRetry?: () => void;
}) {
  return (
    <DataTable selectable expandable {...props}>
      <DataTableContent aria-label="Operators">
        <DataTableHeader>
          <DataTableColumn value="name" sortable>
            Name
          </DataTableColumn>
          <DataTableColumn value="runs" sortable align="end">
            Runs
          </DataTableColumn>
        </DataTableHeader>
        <DataTableBody>
          {state === "loading" ? (
            <DataTableLoading rows={3} label="Loading operators" />
          ) : state === "error" ? (
            <DataTableError>
              <DataTableStateTitle>Couldn’t load operators</DataTableStateTitle>
              <DataTableRetry onClick={onRetry} />
            </DataTableError>
          ) : state === "empty" ? (
            <DataTableEmpty>
              <DataTableStateTitle>No operators yet</DataTableStateTitle>
            </DataTableEmpty>
          ) : (
            people.map((person) => (
              <Fragment key={person.id}>
                <DataTableRow value={person.id} label={person.name}>
                  <DataTableCell>{person.name}</DataTableCell>
                  <DataTableCell align="end">{person.runs}</DataTableCell>
                </DataTableRow>
                <DataTableExpanded value={person.id}>Runbook for {person.name}</DataTableExpanded>
              </Fragment>
            ))
          )}
        </DataTableBody>
      </DataTableContent>
    </DataTable>
  );
}

test("cycles sort through ascending, descending, and none, and announces it", async () => {
  const user = userEvent.setup();
  const change = mock((_sort: unknown) => {});
  render(<Fixture onSortChange={change} />);
  const header = screen.getByRole("columnheader", { name: /Runs/ });
  const button = within(header).getByRole("button", { name: "Runs" });
  expect(header.getAttribute("aria-sort")).toBeNull();
  await user.click(button);
  expect(header.getAttribute("aria-sort")).toBe("ascending");
  expect(change).toHaveBeenLastCalledWith({ column: "runs", direction: "ascending" });
  expect(screen.getByRole("status").textContent).toBe("Sorted by Runs, ascending");
  await user.click(button);
  expect(header.getAttribute("aria-sort")).toBe("descending");
  await user.click(button);
  expect(header.getAttribute("aria-sort")).toBeNull();
  expect(change).toHaveBeenLastCalledWith(null);
  // Sorting one column moves aria-sort off the other.
  await user.click(within(screen.getByRole("columnheader", { name: /Name/ })).getByRole("button"));
  expect(screen.getByRole("columnheader", { name: /Name/ }).getAttribute("aria-sort")).toBe(
    "ascending",
  );
  expect(header.getAttribute("aria-sort")).toBeNull();
});

test("selects rows, reports a mixed select-all, and toggles every row on the page", async () => {
  const user = userEvent.setup();
  const change = mock((_selected: string[]) => {});
  render(<Fixture defaultSelected={["ada"]} onSelectedChange={change} />);
  const all = screen.getByRole("checkbox", { name: "Select all rows" });
  expect(all.getAttribute("aria-checked")).toBe("mixed");
  const row = screen.getByRole("checkbox", { name: "Select Ada Lovelace" }).closest("tr");
  expect(row?.getAttribute("data-state")).toBe("selected");

  await user.click(all);
  expect(change).toHaveBeenLastCalledWith(["ada", "alan", "grace"]);
  expect(all.getAttribute("aria-checked")).toBe("true");
  expect(screen.getByRole("status").textContent).toBe("All 3 rows selected");

  await user.click(screen.getByRole("checkbox", { name: "Select Alan Turing" }));
  expect(change).toHaveBeenLastCalledWith(["ada", "grace"]);
  expect(all.getAttribute("aria-checked")).toBe("mixed");

  await user.click(all);
  await user.click(all);
  expect(change).toHaveBeenLastCalledWith([]);
  expect(all.getAttribute("aria-checked")).toBe("false");
  expect(screen.getByRole("status").textContent).toBe("Selection cleared");
});

test("selection only tints the row, so nothing moves", async () => {
  const user = userEvent.setup();
  render(<Fixture />);
  const box = screen.getByRole("checkbox", { name: "Select Grace Hopper" });
  const row = box.closest("tr") as HTMLTableRowElement;
  const before = row.className;
  await user.click(box);
  expect(row.getAttribute("data-state")).toBe("selected");
  // The same classes apply; only the data-state-driven tone changes.
  expect(row.className).toBe(before);
  expect(row.className).toContain("data-[state=selected]:[--data-table-row:");
});

test("expands a row's details with a labelled disclosure kept out of the tab order", async () => {
  const user = userEvent.setup();
  render(<Fixture defaultExpanded={["alan"]} />);
  const toggle = screen.getByRole("button", { name: "Details for Ada Lovelace" });
  expect(toggle.getAttribute("aria-expanded")).toBe("false");
  const details = document.getElementById(toggle.getAttribute("aria-controls") ?? "");
  expect(details?.textContent).toBe("Runbook for Ada Lovelace");
  expect(details?.hasAttribute("inert")).toBe(true);
  await user.click(toggle);
  expect(toggle.getAttribute("aria-expanded")).toBe("true");
  expect(details?.getAttribute("data-state")).toBe("open");
  expect(details?.hasAttribute("inert")).toBe(false);
  // Every column, including select and disclosure, is spanned by the details cell.
  expect(details?.closest("td")?.colSpan).toBe(4);
  expect(
    screen.getByRole("button", { name: "Details for Alan Turing" }).getAttribute("aria-expanded"),
  ).toBe("true");
});

test("loading rows keep the real geometry and mark the table busy", () => {
  const view = render(<Fixture state="loading" />);
  const table = screen.getByRole("table", { name: "Operators" });
  expect(table.getAttribute("aria-busy")).toBe("true");
  expect(screen.getByRole("status").textContent).toBe("Loading operators");
  const rows = view.container.querySelectorAll("[data-slot=data-table-loading]");
  expect(rows.length).toBe(3);
  // A cell per column (select, disclosure, Name, Runs) at the loaded row height.
  const cells = rows[0]?.querySelectorAll("td") ?? [];
  expect(cells.length).toBe(4);
  for (const cell of cells) expect(cell.className).toContain("h-11");
  // Shimmer only plays when motion is allowed.
  const bar = rows[0]?.querySelector("[data-slot=skeleton]");
  expect(bar?.className).toContain("motion-safe:animate-skeleton-shimmer");
  expect(bar?.className).not.toContain("animate-pulse");
  expect(screen.getByRole("checkbox", { name: "Select all rows" })).toHaveProperty(
    "disabled",
    true,
  );
  view.rerender(<Fixture state="ready" />);
  expect(table.hasAttribute("aria-busy")).toBe(false);
});

test("an error is an alert, and Retry keeps focus in the table when it goes away", async () => {
  const user = userEvent.setup();
  function Retrying() {
    const [state, setState] = useState<"error" | "loading">("error");
    return <Fixture state={state} onRetry={() => setState("loading")} />;
  }
  render(<Retrying />);
  expect(screen.getByRole("alert").textContent).toContain("Couldn’t load operators");
  const retry = screen.getByRole("button", { name: "Retry" });
  retry.focus();
  await user.keyboard("{Enter}");
  expect(screen.queryByRole("button", { name: "Retry" })).toBeNull();
  expect(document.activeElement).toBe(screen.getByRole("region", { name: "Operators" }));
});

test("the empty state spans the table and is a polite status", () => {
  render(<Fixture state="empty" />);
  const empty = screen.getByText("No operators yet").closest("[data-slot=data-table-empty]");
  expect(empty?.getAttribute("role")).toBe("status");
  expect(empty?.closest("td")?.colSpan).toBe(4);
});

test("pagination stays focusable at the ends and announces page changes", async () => {
  const user = userEvent.setup();
  const change = mock((_page: number) => {});
  render(
    <DataTable>
      <DataTableContent aria-label="Runs">
        <DataTableHeader>
          <DataTableColumn value="name">Name</DataTableColumn>
        </DataTableHeader>
        <DataTableBody />
      </DataTableContent>
      <DataTablePagination pageCount={2} onPageChange={change}>
        1–6 of 9 runs
      </DataTablePagination>
    </DataTable>,
  );
  expect(screen.getByRole("navigation", { name: "Pagination" }).textContent).toContain(
    "Page 1 of 2",
  );
  const previous = screen.getByRole("button", { name: "Previous page" });
  const next = screen.getByRole("button", { name: "Next page" });
  expect(previous.getAttribute("aria-disabled")).toBe("true");
  await user.click(previous);
  expect(change).not.toHaveBeenCalled();
  await user.click(next);
  expect(change).toHaveBeenLastCalledWith(2);
  expect(screen.getByRole("status").textContent).toBe("Page 2 of 2");
  expect(next.getAttribute("aria-disabled")).toBe("true");
  expect(next.hasAttribute("disabled")).toBe(false);
  expect(document.activeElement).toBe(next);
});

test("renders every variant, with Compact's tonal header band", () => {
  for (const variant of DATA_TABLE_VARIANTS) {
    const view = render(<Fixture variant={variant} />);
    const root = view.container.querySelector("[data-slot=data-table]");
    expect(root?.getAttribute("data-variant")).toBe(variant);
    const head = view.container.querySelector("[data-slot=data-table-column]");
    expect(head?.className).toContain("sticky");
    expect(head?.className.includes("bg-muted")).toBe(variant === "compact");
    view.unmount();
  }
});

test("guards compound children", () => {
  expect(() => render(<DataTableRow value="a" />)).toThrow(
    "DataTableRow must be used within DataTable",
  );
  expect(() => render(<DataTablePagination pageCount={1} />)).toThrow(
    "DataTablePagination must be used within DataTable",
  );
});

test("the preview control offers every variant and its states", () => {
  expect(getPreviewControl("data-table")?.options.map((option) => option.id)).toEqual([
    ...DATA_TABLE_VARIANTS,
    "loading",
    "empty",
    "error",
  ]);
});

test("the preview filters through the toolbar and recovers from an error", async () => {
  const user = userEvent.setup();
  render(<DataTablePreview state="error" />);
  await user.click(screen.getByRole("button", { name: "Retry" }));
  expect(screen.getByRole("table", { name: "Invoices" }).getAttribute("aria-busy")).toBe("true");
  await act(() => new Promise((resolve) => setTimeout(resolve, 950)));
  expect(screen.getByRole("checkbox", { name: "Select INV-2046, Kestrel Foods" })).toBeTruthy();
  await user.type(screen.getByRole("searchbox", { name: "Search invoices" }), "zzz");
  expect(screen.getByText("No invoices match “zzz”")).toBeTruthy();
  const empty = screen.getByText("No invoices match “zzz”").closest("[data-slot=data-table-empty]");
  await user.click(within(empty as HTMLElement).getByRole("button", { name: "Clear search" }));
  expect(screen.getAllByRole("checkbox", { name: /^Select INV-/ }).length).toBe(6);
});

test("the preview's bulk action updates the selected invoices and keeps them selected", async () => {
  const user = userEvent.setup();
  render(<DataTablePreview />);
  const box = screen.getByRole("checkbox", { name: "Select INV-2046, Kestrel Foods" });
  await user.click(box);
  await user.click(screen.getByRole("button", { name: "Mark as paid" }));
  const row = box.closest("tr") as HTMLTableRowElement;
  expect(within(row).getByText("Paid")).toBeTruthy();
  expect(box.getAttribute("aria-checked")).toBe("true");
  expect(screen.getByText("Marked as paid just now")).toBeTruthy();
});
