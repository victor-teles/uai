"use client";

import { Search, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import { createCatalogSearch, type SearchableItem, searchSuggestions } from "./search";

export type CatalogItem = SearchableItem & {
  /** Slug of the group the item is browsed under: a component category, or `blocks`. */
  group: string;
};

export type CatalogGroup = { name: string; slug: string };

const ALL = "all";

/** Reads the filters a link such as `/?category=forms&q=upload` carries. */
function readFilters(groups: readonly CatalogGroup[]) {
  const params = new URLSearchParams(window.location.search);
  const category = params.get("category") ?? ALL;
  return {
    query: params.get("q") ?? "",
    category: groups.some((group) => group.slug === category) ? category : ALL,
  };
}

function Card({ item, tag }: { item: CatalogItem; tag?: string }) {
  return (
    <li>
      <Link href={`/components/${item.id}`} className="uai-overview__card">
        <span className="uai-overview__stage" aria-hidden="true">
          {/* Both themes ship; CSS shows one, and the hidden one never loads. */}
          {(["light", "dark"] as const).map((theme) => (
            // biome-ignore lint/performance/noImgElement: prebuilt static thumbnails; the site also ships as a static export without an image optimizer.
            <img
              key={theme}
              className={`uai-overview__thumb uai-overview__thumb--${theme}`}
              src={`/thumbs/${item.id}-${theme}.webp`}
              alt=""
              loading="lazy"
              decoding="async"
            />
          ))}
        </span>
        <span className="uai-overview__name">
          {item.name}
          {tag ? <span className="uai-overview__tag">{tag}</span> : null}
        </span>
        <span className="uai-overview__description">{item.description}</span>
      </Link>
    </li>
  );
}

/**
 * The overview's index: one search field that understands needs as well as names, a
 * category filter (Blocks is a category of its own), and a card with a thumbnail for
 * every item. With no filter the cards are grouped by category.
 */
export function RegistryCatalog({
  items,
  groups,
}: {
  items: readonly CatalogItem[];
  groups: readonly CatalogGroup[];
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(ALL);
  const rootRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [restored, setRestored] = useState(false);
  const searchCatalog = useMemo(() => createCatalogSearch(items), [items]);

  // The page is prerendered without filters; restore them from the URL after mount.
  useEffect(() => {
    const filters = readFilters(groups);
    setQuery(filters.query);
    setCategory(filters.category);
    setRestored(true);
  }, [groups]);

  // Keep the filters in the URL, so a filtered catalog can be linked and reloaded.
  useEffect(() => {
    if (!restored) return;
    const params = new URLSearchParams();
    if (category !== ALL) params.set("category", category);
    if (query.trim()) params.set("q", query.trim());
    const search = params.toString();
    const url = `${window.location.pathname}${search ? `?${search}` : ""}`;
    if (url !== `${window.location.pathname}${window.location.search}`) {
      window.history.replaceState(null, "", url);
    }
  }, [restored, query, category]);

  const trimmed = query.trim();
  const inCategory = (item: CatalogItem) => category === ALL || item.group === category;
  const matches = (trimmed ? searchCatalog(trimmed) : items).filter(inCategory);
  const activeGroup = groups.find((group) => group.slug === category);
  const blocks = (item: CatalogItem) => item.kind === "block";

  // Grouped when browsing everything; one flat list for a category or a search.
  const sections =
    trimmed || activeGroup
      ? [{ group: activeGroup, items: matches }]
      : groups.map((group) => ({
          group,
          items: matches.filter((item) => item.group === group.slug),
        }));

  const tagFor = (item: CatalogItem) => {
    if (trimmed) return blocks(item) ? "Block" : item.category;
    return blocks(item) ? item.category : undefined;
  };

  /** After a filter change, bring the first result back under the sticky search field. */
  const showResults = () => {
    const root = rootRef.current;
    if (root && root.getBoundingClientRect().top < 0) root.scrollIntoView({ block: "start" });
  };

  const search = (next: string) => {
    setQuery(next);
    showResults();
  };

  const choose = (next: string) => {
    setCategory(next);
    showResults();
  };

  const scope = activeGroup ? ` in ${activeGroup.name}` : "";
  const count = (slug: string) => items.filter((item) => item.group === slug).length;

  return (
    <section ref={rootRef} className="uai-catalog" aria-label="Catalog">
      <div className="uai-catalog__find">
        <div className="uai-catalog__field">
          <Search aria-hidden="true" className="uai-catalog__icon" />
          <input
            ref={inputRef}
            type="text"
            autoComplete="off"
            spellCheck={false}
            aria-label="Search components and blocks"
            placeholder="Search by name or need: login, table, upload"
            value={query}
            onChange={(event) => search(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape" && query) {
                event.preventDefault();
                search("");
              }
            }}
          />
          {query ? (
            <button
              type="button"
              className="uai-catalog__clear"
              aria-label="Clear search"
              onClick={() => {
                search("");
                inputRef.current?.focus();
              }}
            >
              <X aria-hidden="true" className="uai-catalog__icon" />
            </button>
          ) : null}
        </div>
      </div>

      <fieldset className="uai-catalog__filters">
        <legend className="sr-only">Category</legend>
        <button
          type="button"
          className="uai-catalog__chip"
          aria-pressed={category === ALL}
          onClick={() => choose(ALL)}
        >
          All <span className="uai-catalog__chip-count">{items.length}</span>
        </button>
        {groups.map((group) => (
          <button
            key={group.slug}
            type="button"
            className="uai-catalog__chip"
            aria-pressed={category === group.slug}
            onClick={() => choose(group.slug)}
          >
            {group.name} <span className="uai-catalog__chip-count">{count(group.slug)}</span>
          </button>
        ))}
      </fieldset>

      <p className="uai-catalog__status" role="status">
        {trimmed ? (
          <>
            <strong>
              {matches.length} {matches.length === 1 ? "result" : "results"}
            </strong>{" "}
            for “{trimmed}”{scope}
          </>
        ) : (
          <>
            <strong>
              {matches.length} {matches.length === 1 ? "item" : "items"}
            </strong>
            {scope}
          </>
        )}
      </p>

      {matches.length === 0 ? (
        <div className="uai-catalog__empty">
          <h2>
            Nothing matches “{trimmed}”{scope}.
          </h2>
          <p>
            Search covers names, categories, descriptions, and common words for each item. Try one
            of these, or clear the search to browse everything.
          </p>
          <div className="uai-catalog__try">
            {searchSuggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                className="uai-catalog__chip"
                onClick={() => {
                  setCategory(ALL);
                  search(suggestion);
                  inputRef.current?.focus();
                }}
              >
                {suggestion}
              </button>
            ))}
            {activeGroup ? (
              <button type="button" className="uai-catalog__chip" onClick={() => choose(ALL)}>
                Search all categories
              </button>
            ) : null}
            <button
              type="button"
              className="uai-catalog__chip"
              onClick={() => {
                search("");
                inputRef.current?.focus();
              }}
            >
              Clear search
            </button>
          </div>
        </div>
      ) : (
        sections
          .filter((section) => section.items.length > 0)
          .map((section) => {
            const headed = !trimmed && !activeGroup && section.group;
            const headingId = section.group ? `uai-group-${section.group.slug}` : undefined;
            return (
              <section
                key={section.group?.slug ?? "results"}
                className="uai-catalog__group"
                aria-labelledby={headed ? headingId : undefined}
                aria-label={headed ? undefined : "Results"}
              >
                {headed ? (
                  <div className="uai-doc__section-head">
                    <h2 id={headingId}>{section.group?.name}</h2>
                    <span className="uai-doc__count">{section.items.length}</span>
                  </div>
                ) : null}
                <ul className="uai-overview__grid">
                  {section.items.map((item) => (
                    <Card key={item.id} item={item} tag={tagFor(item)} />
                  ))}
                </ul>
              </section>
            );
          })
      )}
    </section>
  );
}
