/**
 * Catalog search shared by the ⌘K palette and the overview. People search by need
 * ("login", "otp", "pagamento") more often than by an item's exact name, so each item
 * also matches on its id and on the keywords its catalog entry lists.
 */
export type SearchableItem = {
  id: string;
  name: string;
  category: string;
  description: string;
  keywords?: readonly string[];
  kind: "component" | "block";
};

/** Lowercase and strip accents, so "automatico" finds "Pix Automático". */
export function foldText(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

const tokens = (text: string) =>
  foldText(text)
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

type Entry<T> = {
  item: T;
  name: string;
  nameWords: readonly string[];
  /** The id with its hyphens removed: "datatable" finds `data-table`. */
  joined: string;
  keywords: readonly string[];
  category: readonly string[];
  description: readonly string[];
};

/** A name match outranks a keyword match, which outranks a description match. */
function scoreWord<T>(entry: Entry<T>, word: string) {
  if (entry.nameWords.includes(word)) return 100;
  if (entry.keywords.includes(word) || entry.joined === word) return 90;
  if (entry.nameWords.some((part) => part.startsWith(word))) return 70;
  if (entry.joined.startsWith(word)) return 65;
  if (entry.keywords.some((keyword) => keyword.startsWith(word))) return 50;
  if (entry.category.some((part) => part.startsWith(word))) return 30;
  if (entry.description.some((part) => part.startsWith(word))) return 15;
  return 0;
}

/**
 * Builds a search over `items`. The returned function ranks the items that match every
 * word of the query, best first; an empty query returns no results.
 */
export function createCatalogSearch<T extends SearchableItem>(items: readonly T[]) {
  const index: readonly Entry<T>[] = items.map((item) => ({
    item,
    name: tokens(item.name).join(" "),
    nameWords: tokens(item.name),
    joined: item.id.replaceAll("-", ""),
    keywords: (item.keywords ?? []).flatMap(tokens),
    category: tokens(`${item.category} ${item.kind}`),
    description: tokens(item.description),
  }));

  return (query: string): T[] => {
    const words = tokens(query);
    if (words.length === 0) return [];
    const phrase = words.join(" ");

    return index
      .flatMap((entry) => {
        let total = 0;
        if (entry.name === phrase) total += 200;
        else if (words.length > 1 && entry.name.startsWith(phrase)) total += 60;
        for (const word of words) {
          const score = scoreWord(entry, word);
          if (score === 0) return [];
          total += score;
        }
        return [{ item: entry.item, total }];
      })
      .sort((a, b) => b.total - a.total || a.item.name.length - b.item.name.length)
      .map((result) => result.item);
  };
}

/** Offered when a search finds nothing, so the empty state is never a dead end. */
export const searchSuggestions = ["login", "table", "upload", "checkout"] as const;
