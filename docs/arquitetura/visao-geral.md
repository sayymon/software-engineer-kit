# Architecture

The kit is a static site built from Markdown and YAML content, with shared TypeScript libraries used by the site and by the tools.

## Layers

| Folder | Role |
|---|---|
| `content/pt-BR/` | Source of truth. One file per entity, named by its stable id. |
| `content/en/` | Locale overlay. Same relative path as the pt-BR file, translatable fields only. |
| `content/guide/` | Engineering guide source: 15 YAML files copied verbatim from the frozen guide commit. Single source of the methodology (ADR 0001). Typed entities are derived from it at load time. |
| `content/data/` | Pure data (tool table rows, checklist base), validated 1:1 with the source rows. |
| `content/ids.lock.json` | Frozen ids. The validator fails when a locked id disappears. |
| `lib/` | Domain code, one folder per context (ADR 0008): `flows` (guide, graph, Mermaid, decisor), `catalog` (facets, prices), `journeys`, `experience` (home and Ecossistema), plus `common` (content, ids, wikilinks, routes, terms, stage) and `kit`, the composition root. `lib/flows/guide/` loads `content/guide/`, derives the typed guide entities and ports the artifact taxonomy. |
| `schema/` | JSON Schemas generated from Zod (`schema/json/`), the vendored guide schema and the frozen id seed. |
| `site/` | Astro project. `site/src/` has the same contexts as `lib/` (each with `index.ts`, `components/`, `client/`, `render/`), plus `common/`, `pages/` (routes only) and `layouts/`. |
| `tools/` | Scripts run with `tsx`: `validate`, `preview`, `schema`, `site`, plus `guide` (the guide command: validar, rastrear, decidir) and the `private` runner for migration tools that need the private folder. |
| `config/` | `public-terms.txt`, the public ruleset of the `terms` check. |
| `tests/` | Vitest suites. |

## Code organization

The code is organized by the contexts of the site navigation, with the same name as the URL: `flows` (the core), `catalog` and `journeys`, plus `experience` for the home and the Ecossistema (ADR 0008). Each context has a folder in `lib/` and one in `site/src/`, and exposes its API through an `index.ts`. `common` knows no context; only `lib/kit` and `site/src/notas.ts` join them. The ten rules in `.dependency-cruiser.cjs` enforce this as errors in `npm run validate`, and `tests/arquitetura/mapa-de-componentes.test.ts` fails when a folder is missing from the [component map](componentes.md). The README explains the structure with a Java analogy.

## Decisions

- **Astro 7, static output.** Islands (`client:only`, `client:visible`) keep JavaScript off content pages and give Wave B a place for three.js and 3d-force-graph. Pagefind builds an offline search index after `astro build`.
- **Own Markdown pipeline.** `unified` with `remark-parse`, `remark-gfm` and a wikilink plugin. Astro content collections cannot express the pt-BR source plus overlay merge or build-time resolution against a global id index.
- **Node and TypeScript only.** (Node 22.23.4 or newer, TypeScript 7.) One toolchain for CI, the schema, the validators and the site. The site build and the tools are Node only. The former Python reference of the guide was removed in stage 2.
- **Single root package.** One `package.json`, one lockfile, no workspaces. `lib/` is imported through the `@lib/*` path alias.
- **Backend readiness.** The site reads content through `lib/kit` (`ContentRepository` from `lib/common/content`, filesystem today). The build also emits static JSON (`/{locale}/api/index.json`, `graph.json`, `flows/<id>.json`). A later backend can replace those endpoints, and ids stay the keys for progress, accounts and retrieval.

## Mermaid

`lib/flows/graph` builds the Modelo_de_Grafo of each demand from the guide document (`gerarGrafo`). The graph is the source of the Mermaid text: `lib/flows/mermaid` renders it (`gerarDiagramaDoGrafo`) and the accessible text, the `api/flows/<id>.graph.json` endpoint and the diagrams all derive from the same graph. No build path reads the guide YAML straight into Mermaid; the former YAML-driven generator survives only as a test oracle in `tests/flow-graph/oraculo-antigo.ts`. `lib/flows/mermaid` ports the reference diagram generator (flow order, ids, Okabe-Ito colors, escapes, views `visao`, `raia:<id>` and `completo`). `tests/mermaid-parity` compares its output byte for byte with goldens produced by the reference. The browser renders diagrams with the vendored Mermaid bundle in `site/public/vendor/mermaid/`, loaded only on pages that contain a diagram, with the Mermaid source in a `<pre>` as the no-JavaScript fallback.

## Validation

`npm run validate` runs the registered checks in `tools/validate/checks/`: `schema`, `links`, `ids`, `ids-lock`, `duplicates`, `terms`, `licenses`. Checks that need the private folder (`manifest`) register only when `private/validate/checks.ts` exists. A check that has nothing to inspect yet reports `n/a`. `npm run validate -- --self-test` proves each check against planted good and bad content.

The guide has its own validation. The `flows` check merges `content/guide/` with `loadGuideDoc`, validates it against `schema/flows.schema.json` (Ajv 2020) and runs all 44 rule codes of the guide validator (`lib/flows/guide/validate/`, strict mode with warnings and completeness on, see `docs/operacao/paridade-das-regras-do-guia.md`). `lib/flows/guide/entities.ts` derives one typed entity per guide item (tipos listed in `docs/arquitetura/contrato-de-conteudo.md`), defined with Zod in `lib/flows/schema/` and registered by `lib/kit` like every other tipo, and the loader throws on an unresolved reference or an id collision. The `duplicates` check skips derived entities whose labels repeat across demands by design.

### Guide parity
The guide validator, loader, Mermaid generator, tracing and Decisor were ported from a Python reference (commit `7abed1c` of the guide repository). That reference was removed in stage 2, so the toolchain is Node and TypeScript only. Parity is proven by regression tests against outputs recorded once from it and stored in `tests/guide/expected/` (rules, planted defects, tracing, Decisor, CLI text, loaded document hashes), plus `tests/mermaid-parity`, which compares all 159 diagrams (default and with subtasks) against goldens. The stored files are the source of truth: regenerate one only on purpose, by hand, after reviewing the behavior change. Details in `docs/operacao/paridade-das-regras-do-guia.md`.

## Site build (FEAT-003)
- `npm run build` runs `tools/site/build.ts`: `astro build` (both locales into `site/dist`) followed by `pagefind --site site/dist`. `npm run build:pt-BR` and `npm run build:en` build one locale into `site/dist-<locale>` with its own Pagefind index. Env: `SITE_BASE` (path prefix for Pages), `SITE_URL` (canonical origin), `KIT_LOCALES`, `KIT_OUT_DIR`.
- Routing: one catch-all page `site/src/pages/[locale]/[...slug].astro` renders every entity (route equals the content path) plus the generated listings from `site/src/common/render/routes.ts` (layer pages, section pages, licenses hub, journeys). `/` redirects by `navigator.language`.
- Content access: pages call `site/src/common/kit.ts`, which reads only through `FsContentRepository` and `SiteIndex` (`lib/common/content/site.ts`, exposed by `lib/kit`). `SiteIndex` resolves wikilinks to real routes (build fails on an unresolved link), adds heading anchors, computes inverse relations and the typed edge list.
- Renderers (`site/src/<context>/render/*.ts` and `site/src/common/render/*.ts`) turn front matter into HTML strings: complexity tables, stack slots and setup checklist, guide diagrams, demand flows. A note page uses the Strategy pattern: `common/render/entity.ts` draws the skeleton, each context registers the facts, relations and body of its tipos in `render/notas.ts`, and `site/src/notas.ts` joins them. Every value passes through `esc`.
- Design tokens live in `site/src/common/styles/tokens.css`; Wave B restyles by changing those variables.

## Static API
| Path | Content |
|---|---|
| `/{locale}/api/index.json` | `items`: id, tipo, layer, nome, descricao, url, fallback |
| `/{locale}/api/graph.json` | `nodes` (id, tipo, layer, nome) and `edges` (source, target, kind). `kind` is the relation field name or `body` for wikilinks. Ready for 3d-force-graph |
| `/{locale}/api/flows/<id>.json` | demand flow: raias, decisoes, playbooks and the Mermaid `visao` and `completo` sources |

## Island convention (Wave B)
Interactive parts mount on elements that carry `data-island="<name>"` (plus `data-<name>` attributes for props). Today `data-island="mermaid"` marks each diagram figure; the loader in `site/src/common/components/Diagram.astro` runs only on pages that contain one and loads `vendor/mermaid/mermaid.min.js` from the local copy. Wave B adds `data-island="graph"` (3d-force-graph fed by `api/graph.json`) the same way: the page emits the placeholder and the data URL, a client script hydrates it, and pages without the attribute ship no extra JavaScript. Use Astro `client:only` or `client:visible` components for larger islands.

## Search
Pagefind indexes the built HTML after `astro build` (`main[data-pagefind-body]`, filter `layer` taken from `data-layer`). One index per `<html lang>`. The header search box submits to `/{locale}/search/?q=...`; `site/src/common/scripts/search.ts` loads `pagefind/pagefind.js` from the built files, so search works offline from the output folder.

## Preview smoke check
`npm run smoke` (`tools/preview/smoke.ts`) starts `astro preview` on a free port over `site/dist`, fetches the main page kinds in each built locale (home, tool, category, pattern, algorithm, stack, practical guide with the local Mermaid asset, certification, flow, journeys, search, licenses hub, the MIT note once it exists), checks the en fallback marker, the Pagefind files, the static API and every internal link of the built HTML, and exits non-zero on any failure.
## C4 diagrams
Mermaid C4 syntax. Level 1 shows the system in its surroundings, level 2 the containers, level 3 the components of the content and site layers.
### Level 1: System context
```mermaid
C4Context
  title software-engineer-kit: system context
  Person(eng, "Software engineer", "Primary persona. Looks up flows, tools and guides.")
  Person(sec, "QA, PM, Tech Lead, Eng Manager", "Secondary personas. Consult the roles and rituals of a demand.")
  Person(contrib, "Contributor", "Adds content and translations by Pull Request.")
  System(kit, "software-engineer-kit", "Static, bilingual, offline site with demand flows, catalog, guides and journeys.")
  System_Ext(gh, "GitHub", "Repository, Pull Requests, Actions and Pages.")
  System_Ext(agents, "AI agents (future)", "Consume the static API to run flows and measure kit quality.")
  Rel(eng, kit, "Navigates and reads")
  Rel(sec, kit, "Navigates and reads")
  Rel(contrib, gh, "Opens PRs")
  Rel(gh, kit, "Builds and publishes")
  Rel(agents, kit, "Reads api/*.json")
```
### Level 2: Containers
```mermaid
C4Container
  title software-engineer-kit: containers
  Person(contrib, "Contributor")
  Person(reader, "Reader")
  System_Boundary(kit, "software-engineer-kit") {
    Container(content, "Content", "Markdown + YAML", "content/pt-BR, content/en, content/guide, content/data, ids.lock.json")
    Container(lib, "Domain libraries", "TypeScript", "lib/: flows, catalog, journeys, experience, common, kit")
    Container(tools, "Tools", "tsx scripts", "tools/: validate, preview, schema, site, guide")
    Container(site, "Site", "Astro 7, static output", "Pages, islands, Pagefind index, static API")
  }
  System_Ext(gh, "GitHub Actions and Pages")
  Rel(contrib, content, "Edits")
  Rel(tools, content, "Validates")
  Rel(tools, lib, "Uses")
  Rel(site, lib, "Reads content through ContentRepository")
  Rel(lib, content, "Loads")
  Rel(gh, tools, "Runs validate and build")
  Rel(gh, site, "Publishes site/dist")
  Rel(reader, site, "Browses, offline")
```
### Level 3: Components of the content and site layers
```mermaid
C4Component
  title Content pipeline and site rendering
  Container_Boundary(libc, "lib/") {
    Component(schema, "kit", "Composition root", "Registers the Zod tipos of every context and the guide derivation")
    Component(repo, "common/content", "ContentRepository", "FsContentRepository merges pt-BR source and en overlay")
    Component(guide, "flows/guide", "Loader and validator", "44 rule codes, derives typed entities from content/guide")
    Component(wiki, "wikilinks and ids", "unified plugin", "Resolves links and enforces ids.lock.json")
    Component(fg, "flows/graph", "Graph model", "Modelo_de_Grafo per demand, source of the Mermaid text")
    Component(fm, "flows/mermaid", "Generator", "Renders the graph: views visao, raia and completo")
  }
  Container_Boundary(sitec, "site/") {
    Component(index, "SiteIndex", "kit.ts", "Routes, inverse relations, typed edges")
    Component(render, "Renderers", "<context>/render/*.ts", "Front matter to escaped HTML, note strategies per context")
    Component(page, "Catch-all page", "Astro", "[locale]/[...slug].astro")
    Component(api, "Static API", "JSON", "index, graph, flows/<id>")
    Component(islands, "Islands", "data-island", "Mermaid today, 3D graph in Wave B")
    Component(search, "Search", "Pagefind", "Offline index")
  }
  Rel(schema, repo, "Passes the tipo registry to")
  Rel(schema, guide, "Wires the guide derivation")
  Rel(repo, wiki, "Resolves links")
  Rel(index, repo, "Reads")
  Rel(page, index, "Asks for entity")
  Rel(page, render, "Renders")
  Rel(fg, guide, "Reads the guide document")
  Rel(fm, fg, "Renders the graph")
  Rel(render, fg, "Builds the graph")
  Rel(render, fm, "Diagram source")
  Rel(page, islands, "Mounts")
  Rel(index, api, "Feeds")
  Rel(page, search, "Indexed after build")
```
