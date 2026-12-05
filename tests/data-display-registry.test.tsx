import { expect, test } from "bun:test";
import { render } from "@testing-library/react";
import { dataDisplayCatalog } from "@/components/registry/data-display/catalog";
import { DataDisplayCompositionFixture } from "./data-display-composition.fixture";

test("publishes every data display source without drift and keeps examples executable", async () => {
  // Derived, not counted: every preview file in the group has a catalog entry and the reverse.
  const previews = Array.from(
    new Bun.Glob("*-preview.tsx").scanSync("src/components/registry/data-display"),
  )
    .map((file) => file.replace(/-preview\.tsx$/, ""))
    .sort();
  expect(dataDisplayCatalog.map((item): string => item.id).sort()).toEqual(previews);
  for (const item of dataDisplayCatalog) {
    const source = await Bun.file(`src/registry/uai/components/${item.id}.tsx`).text();
    const mirror = await Bun.file(`src/components/ui/uai/${item.id}.tsx`).text();
    const output = await Bun.file(`public/r/${item.id}.json`).json();
    const preview = await Bun.file(
      `src/components/registry/data-display/${item.id}-preview.tsx`,
    ).text();
    expect(item.category).toBe("Data Display");
    expect(mirror).toBe(`export * from "@/registry/uai/components/${item.id}";\n`);
    expect(output.files[0].content).toBe(source);
    expect(item.usage).toBe(preview);
    expect(item.accessibility.length).toBeGreaterThanOrEqual(3);
    expect(source).not.toContain("@/registry/");
  }
});

test("composes every example together with unique identifiers", () => {
  const view = render(<DataDisplayCompositionFixture />);
  const ids = Array.from(view.container.querySelectorAll("[id]")).map((element) => element.id);
  expect(new Set(ids).size).toBe(ids.length);
  expect(view.container.querySelectorAll("[data-variant]").length).toBeGreaterThanOrEqual(
    dataDisplayCatalog.length,
  );
  view.unmount();
});
