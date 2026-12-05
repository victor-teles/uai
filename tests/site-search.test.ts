import { describe, expect, test } from "bun:test";
import {
  blocksGroupName,
  getRegistryItemKind,
  registryCatalog,
  registryGroups,
  registryReadingOrder,
} from "../src/components/registry/catalog";
import { createCatalogSearch, foldText } from "../src/components/registry/search";

const items = registryReadingOrder.map((item) => ({
  ...item,
  kind: getRegistryItemKind(item.id),
}));
const search = createCatalogSearch(items);
const ids = (query: string) => search(query).map((item) => item.id);

describe("catalog search", () => {
  test("finds items by the need people type, not only by name", () => {
    expect(ids("login")[0]).toBe("sign-in-card");
    expect(ids("otp")).toContain("code-field");
    expect(ids("modal")[0]).toBe("confirmation-dialog");
    expect(ids("upload")[0]).toBe("file-upload");
    expect(ids("pagamento")).toEqual(expect.arrayContaining(["pix-payment", "boleto-payment"]));
  });

  test("ranks a name match above a keyword or description match", () => {
    expect(ids("table")[0]).toBe("data-table");
    expect(ids("data table").slice(0, 2)).toEqual(["data-table", "data-table-toolbar"]);
    expect(ids("stepper")[0]).toBe("step-indicator");
    // "auth" is a keyword of the sign-in items and only a prefix of "Author Card".
    expect(ids("auth")[0]).toBe("sign-in-card");
    expect(ids("auth").indexOf("author-card")).toBeGreaterThan(0);
  });

  test("ignores case, accents, and the hyphens of an id", () => {
    expect(foldText("Automático")).toBe("automatico");
    expect(ids("automatico")).toEqual(["pix-automatico"]);
    expect(ids("AUTOMÁTICO")).toEqual(["pix-automatico"]);
    expect(ids("datatable")[0]).toBe("data-table");
    expect(ids("file-upload")[0]).toBe("file-upload");
  });

  test("returns nothing for an empty query or a word no item carries", () => {
    expect(ids("")).toEqual([]);
    expect(ids("   ")).toEqual([]);
    expect(ids("zzzz")).toEqual([]);
    expect(ids("table zzzz")).toEqual([]);
  });

  test("puts every item first for its own name and its own id", () => {
    for (const item of items) {
      expect(ids(item.name)[0]).toBe(item.id);
      expect(ids(item.id)).toContain(item.id);
    }
  });
});

describe("catalog groups", () => {
  test("lists component categories alphabetically, then Blocks", () => {
    const names = registryGroups.map((group) => group.name);
    expect(names.at(-1)).toBe(blocksGroupName);
    const categories = names.slice(0, -1);
    expect(categories).toEqual(categories.toSorted((a, b) => a.localeCompare(b)));
  });

  test("puts every block under Blocks and every component under its category", () => {
    for (const group of registryGroups) {
      for (const item of group.items) {
        const block = getRegistryItemKind(item.id) === "block";
        expect(group.name).toBe(block ? blocksGroupName : item.category);
      }
    }
    const grouped = registryGroups.flatMap((group) => group.items);
    expect(grouped).toHaveLength(registryCatalog.length);
    expect(new Set(grouped.map((item) => item.id)).size).toBe(registryCatalog.length);
  });

  test("gives each group a slug that is safe in an id and a URL", () => {
    for (const group of registryGroups) expect(group.slug).toMatch(/^[a-z]+(-[a-z]+)*$/);
  });
});
