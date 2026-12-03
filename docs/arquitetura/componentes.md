# Mapa de componentes

Estado atual e destino do código de `lib/` e `site/src/`, pela organização em contextos do [ADR 0008](../adr/0008-codigo-organizado-por-contexto.md). Levantado em 2026-12-03 sobre a `main` (`55219060`), com o dono (tarefa 4.1 da spec `arquitetura-e-organizacao`). Este arquivo é mantido à mão e muda no mesmo PR que move ou cria um componente.

## Regra de dependência

```
common  ◄──  flows, catalog, journeys, experience  ◄──  kit  ◄──  site/src (pages), tools, tests
```

- `common` não importa nenhum contexto nem o `kit`.
- Um contexto importa `common` e, de outro contexto, só o `index.ts`. Uma entidade de outro contexto é referenciada pelo id (`[[id]]`), não pelo schema.
- Só o `kit` (raiz de composição) importa todos os contextos: junta os tipos de cada um num registro, liga o derivador do guia e monta o `SiteIndex`.
- `common/content` recebe o registro de tipos e os derivadores como parâmetro (inversão de dependência). Hoje ele importa o `TYPES` de `lib/schema` e o `lib/guide` diretamente.

As regras entram no `.dependency-cruiser.cjs` como aviso e passam a erro na tarefa 4.6.

## `lib/`

| Hoje | Destino | Observação |
|---|---|---|
| `content/index.ts` (carregador, overlay, `source_hash`) | `common/content/` | Recebe `Registro` e `Derivador[]` em vez de importar `TYPES` e o guia (tarefa 4.2b). |
| `content/site.ts` (pipeline de Markdown e `SiteIndex`) | dividir: `common/content/` (Markdown para HTML) e `kit/` (montagem do `SiteIndex`) | A montagem importa planos, tabela e o guia, por isso fica no `kit`. |
| `content/*precos*.ts`, `classificacao-preco.ts`, `fila-precos.ts`, `sinais-precos.ts` (7 arquivos) | `catalog/precos/` | Último a mover, por conflito com o trabalho em preços (PR #90 aberto em 2026-12-03). |
| `schema/common.ts`, `schema/index.ts` (funções `sourceHash`, `canonicalJson`, `validateEntity`) | `common/schema/` | Ganha `registro.ts` com `TipoRegistrado`, `Registro` e `Derivador`. O `TYPES` e a união `Entity` vão para o `kit`. |
| `schema/tools.ts`, `fundamentals.ts`, `skills.ts`, `licenca.ts`, `planos.ts`, `tabela.ts`, `destaques.ts` | `catalog/schema/` | Tipos na tabela abaixo. |
| `schema/guide.ts`, `flows.ts`, `grafo.ts` | `flows/schema/` | `grafo.ts` é o modelo de grafo dos fluxos. |
| `schema/catalog.ts` (8 tipos de origens diferentes) | dividir pelos donos da tabela abaixo | O nome engana: tem jornada, competência e tipos do guia. |
| `schema/stacks.ts`, `guides.ts` | `catalog/schema/` | |
| `guide/` (YAML das demandas, entidades derivadas, validação) | `flows/guide/` | Decisão do dono: o guia é dos fluxos. |
| `flow-graph/`, `flow-mermaid/` | `flows/graph/`, `flows/mermaid/` | `flow-mermaid/index.ts` é dividido por vista na tarefa 4.5. |
| `flows/index.ts` (reexport legado) | removido | Os chamadores passam a usar `@lib/flows`. |
| `facets/`, `decisor.ts` | `catalog/facets/`, `catalog/decisor.ts` | |
| `home/jornadas.ts` | `journeys/` | Dados de jornadas, competências e certificações. |
| `home/` (layouts, cenas, progresso, qualidade) | `experience/home/` | Lógica pura da home imersiva. |
| `ecossistema/` | `experience/ecosystem/` | A URL segue `/ecossistema/` até a spec do ADR 0011. |
| `ids/`, `routes/`, `terms/`, `wikilinks/` | `common/` | Feito na tarefa 4.2. |
| (novo) | `kit/` | Raiz de composição: `TYPES`, `Tipo`, `Entity`, `loadContent(root, locale)` e o `SiteIndex`. |

## Tipos de entidade por contexto

Um tipo tem um dono só. Os casos ambíguos foram decididos pelo dono em 2026-12-03.

| Contexto | Tipos | Origem |
|---|---|---|
| `flows` | `demanda`, `raia`, `tarefa`, `decisao`, `no`, `subtarefa`, `playbook`, `pergunta`, `celula`, `artefato`, `variavel`, `papel`, `rito`, `categoria-ferramenta`, `fonte-guia`, `padrao-guia`, `tipo-de-artefato`, `tecnica`, `requisito`, `estrategia` | YAML do guia (`content/guide`) |
| `catalog` | `ferramenta`, `categoria`, `caso-de-uso`, `empresa`, `modelo`, `benchmark`, `funcionalidade`, `padrao`, `algoritmo`, `estrutura-de-dados`, `skill`, `licenca` | `content/pt-BR/tools`, `ai`, `fundamentals` |
| `journeys` | `jornada`, `competencia` | `content/pt-BR/journeys` |
| `catalog` | `abordagem` | Notas em `fundamentals/`; também derivada do YAML do guia, validada pelo registro do `kit`. |
| `catalog` | `stack`, `guia-pratico`, `hub` | `content/pt-BR/stacks`, `guides`, `hubs`. Os guias práticos vão ganhar uma versão em skill de agente, para quem vê o fluxo delegar o passo a passo (direção do dono, 2026-12-03). |
| `journeys` | `certificacao` | `content/pt-BR/certifications`, listada na cena de jornadas e competências. |

## `site/src/`

| Hoje | Destino |
|---|---|
| `flow-app/` (21 arquivos), `fluxos/palco.ts`, `components/FlowIsland.astro`, `components/FluxosPalco.astro`, `render/flow.ts` | `flows/` |
| `catalog-app/`, `components/CatalogIsland.astro`, `render/catalog-api.ts`, `render/preco.ts`, `styles/catalog.css` | `catalog/` |
| `jornadas-app/`, `components/JourneysIsland.astro`, `renderJourneys` de `render/layers.ts` | `journeys/` |
| `home/`, `scripts/hero-title.ts`, `styles/home.css` | `experience/home/` |
| `ecossistema/`, `styles/ecossistema.css` | `experience/ecosystem/` |
| `layouts/Base.astro` | `common/layouts/` |
| `components/Header.astro`, `Footer.astro`, `PalcoDeFundo.astro`, `Diagram.astro`, `ListaBusca.astro`, `SomAmbiente.astro` | `common/components/` |
| `i18n/`, `kit.ts`, `som/`, `erro/`, `nota/`, `lista/`, `scripts/search.ts` | `common/` (feito na tarefa 4.2) |
| `styles/tokens.css`, `global.css`, `glass.css`, `stage.css`, `som.css` | `common/styles/` |
| `render/util.ts`, `routes.ts`, `api.ts`, `areas.ts`, `layers.ts`, `entity.ts` | `common/render/`; `entity.ts` é dividido por tipo na tarefa 4.5, com cada contexto registrando a sua estratégia |
| `pages/` | fica: só rotas, que chamam os contextos |

Dentro de um contexto de `site/src/`: `index.ts` (API pública), `components/` (`.astro`), `client/` (código de navegador, sem `node:*`), `render/` (HTML do build) e `styles.css`.

## Testes

As áreas de `tests/areas.ts` passam a seguir os contextos (tarefa 4.5b, ADR 0006): `flows`, `catalog`, `journeys`, `experience` (home e Ecossistema), `common` e `arquitetura`. `telas-largas` é distribuída nas áreas a que cada spec pertence.
