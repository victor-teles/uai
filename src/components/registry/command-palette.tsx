"use client";

import { CornerDownLeft, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";

import { getRegistryItemKind, registryReadingOrder } from "./catalog";
import { createCatalogSearch, searchSuggestions } from "./search";

const paletteItems = registryReadingOrder.map((item) => ({
  ...item,
  kind: getRegistryItemKind(item.id),
}));
const searchCatalog = createCatalogSearch(paletteItems);

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const listId = useId();

  const searching = query.trim().length > 0;
  const results = useMemo(() => (query.trim() ? searchCatalog(query) : paletteItems), [query]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setQuery("");
      setActiveIndex(0);
      dialog.showModal();
      inputRef.current?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  const search = (next: string) => {
    setQuery(next);
    setActiveIndex(0);
  };

  const go = (index: number) => {
    const item = results[index];
    if (!item) return;
    onClose();
    router.push(`/components/${item.id}`);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const last = results.length - 1;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => Math.min(index + 1, last));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
    } else if (event.key === "Home" && results.length > 0) {
      event.preventDefault();
      setActiveIndex(0);
    } else if (event.key === "End" && results.length > 0) {
      event.preventDefault();
      setActiveIndex(last);
    } else if (event.key === "Enter") {
      event.preventDefault();
      go(activeIndex);
    }
  };

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: backdrop clicks are pointer-only; Escape closes the native dialog.
    <dialog
      ref={dialogRef}
      className="uai-palette"
      aria-label="Search components and blocks"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
    >
      <div className="uai-palette__panel">
        <div className="uai-palette__field">
          <Search aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded={results.length > 0}
            aria-controls={listId}
            aria-activedescendant={results[activeIndex] ? `${listId}-${activeIndex}` : undefined}
            aria-autocomplete="list"
            placeholder="Search by name or need: login, table, upload"
            value={query}
            onChange={(event) => search(event.target.value)}
            onKeyDown={onKeyDown}
          />
          <kbd>esc</kbd>
        </div>
        <p className="sr-only" role="status">
          {searching ? `${results.length} ${results.length === 1 ? "result" : "results"}` : ""}
        </p>
        <div
          ref={listRef}
          id={listId}
          role="listbox"
          aria-label="Components and blocks"
          className="uai-palette__list"
          hidden={results.length === 0}
        >
          {results.map((item, index) => {
            const Icon = item.icon;
            return (
              // biome-ignore lint/a11y/useKeyWithClickEvents: keyboard selection is handled by the combobox input.
              <div
                key={item.id}
                id={`${listId}-${index}`}
                role="option"
                tabIndex={-1}
                aria-selected={index === activeIndex}
                data-index={index}
                className="uai-palette__option"
                onMouseMove={() => setActiveIndex(index)}
                onClick={() => go(index)}
              >
                <Icon aria-hidden="true" />
                <span className="uai-palette__name">{item.name}</span>
                <span className="uai-palette__description">{item.description}</span>
                <span className="uai-palette__meta">
                  {item.category}
                  {item.kind === "block" ? " · Block" : ""}
                </span>
                <CornerDownLeft aria-hidden="true" className="uai-palette__enter" />
              </div>
            );
          })}
        </div>
        {results.length === 0 ? (
          <div className="uai-palette__empty">
            <p>Nothing matches “{query.trim()}”. Try a need instead of a name:</p>
            <div className="uai-palette__try">
              {searchSuggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => {
                    search(suggestion);
                    inputRef.current?.focus();
                  }}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </dialog>
  );
}
