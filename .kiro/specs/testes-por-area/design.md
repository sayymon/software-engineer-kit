# Design: testes por área

## Mapa

`tests/areas.ts` exporta `AREAS_DE_TESTE`: para cada área, `unit` (caminhos ou pastas com `/` final, filtros do Vitest) e `browser` (nomes de arquivo em `tests/browser`). `MEDICAO` lista os specs de medição.

| Área | Vitest | Playwright |
|---|---|---|
| home | `tests/home/`, `tests/ecossistema/` | home, ecossistema |
| catalogo | `tests/catalog-app/`, `tests/facets/`, catalog-api, decisor | catalogo-area |
| fluxos | `tests/flow-app/`, `tests/flow-graph/`, `tests/flows/`, mermaid (parity, vendor, esm), flow-api, cena dos Fluxos | diagrama, ilha, modal, views, perspectiva, subtarefas, núcleo, cena |
| jornadas | `tests/jornadas-app/`, jornadas | jornadas |
| navegacao | áreas, rotas, listagens, mapas, 404 | menu das áreas, listagens |
| conteudo | conteúdo, esquemas, ids, guia, governança, licenças, termos, wikilinks, i18n, validate, `private/tests/` | nenhum |

## Peças

- `playwright.config.ts`: `projects` gerados do mapa; `testIgnore` de `MEDICAO` salvo com `KIT_MEDIR=1`, quando entra o projeto `medicao`.
- `tools/test-area/index.ts`: lê o mapa e chama `vitest run <filtros>` e `playwright test --project=<área>`. Falha com a saída do primeiro que falhar.
- `tests/areas.test.ts`: lista os arquivos de `tests/**/*.test.ts`, `private/tests/**/*.test.ts` e `tests/browser/**/*.spec.ts` e exige exatamente uma área (ou `MEDICAO`) para cada um.
- Divisão: `palco-nas-paginas` vira `listagens` (navegacao), `fluxos-cena` (fluxos) e os testes de jornadas vão para os arquivos de jornadas.
