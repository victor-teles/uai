import { InstallCommand } from "@/components/install-command";
import { FeaturedTiles } from "@/components/showcase/featured-tiles";
import { LiveScene } from "@/components/showcase/live-scene";
import { getRegistryItemKind, registryCatalog, registryGroups } from "./catalog";
import { type CatalogItem, RegistryCatalog } from "./registry-catalog";

/** Only what the catalog cards and search need; the usage source stays on the server. */
const catalogItems: readonly CatalogItem[] = registryGroups.flatMap((group) =>
  group.items.map((item) => ({
    id: item.id,
    name: item.name,
    category: item.category,
    description: item.description,
    keywords: item.keywords,
    kind: getRegistryItemKind(item.id),
    group: group.slug,
  })),
);

const catalogGroups = registryGroups.map(({ name, slug }) => ({ name, slug }));

export function RegistryOverview() {
  return (
    <article className="uai-doc uai-overview" aria-labelledby="uai-overview-title">
      <header className="uai-overview__intro">
        <p className="uai-overview__pronounce">
          <span lang="pt-BR">Uai</span>
          <span>/waj/</span>
          <span>sounds like “why”, or “UI” said fast. The Minas Gerais word for surprise</span>
        </p>
        <h1 id="uai-overview-title">Components that feel finished.</h1>
        <p>
          {registryCatalog.length} shadcn components and blocks with real motion and
          micro-interactions built in. Copy them with the CLI and own every line.
        </p>
        <InstallCommand item="prompt-composer" />
      </header>

      <RegistryCatalog items={catalogItems} groups={catalogGroups} />

      <div className="uai-overview__scene">
        <LiveScene />
      </div>

      <FeaturedTiles />
    </article>
  );
}
