# Design: arrumação pós-arquitetura

## 1. Marcador "não verificado"

`lib/common/verificacao.ts`:

```ts
/** A value nobody confirmed at its source: shown as such, never guessed (AGENTS.md, "Dados com fonte e data"). */
export const NAO_VERIFICADO = 'não verificado' as const;
```

- `lib/common/schema/common.ts`: `numberOrUnverified = z.union([z.number(), z.literal(NAO_VERIFICADO)])`.
- `lib/catalog/schema/tools.ts`: os enums que listam o valor passam a usar a constante.
- `CRITERIO_NAO_VERIFICADO`, `UNVERIFIED` e os dois `NAO_VERIFICADO` saem, e quem os importava passa a importar de `lib/common/verificacao.ts`. No site, `site/src/common/render/util.ts` deixa de definir `UNVERIFIED`.
- O código de navegador pode importar a constante: o módulo não traz Zod nem `node:*`, então a regra `navegador-sem-node` continua valendo.
- Prova: `git grep "'não verificado'" -- lib site/src tools` mostra só a constante. O build sai idêntico.

## 2. Regra de atributos

- `tools/migrate-attrs/rules.ts` vai para `lib/catalog/atributos.ts` com `git mv` (histórico preservado). Exporta `REGRAS`, `Regra` e `regrasDoTipo`, e entra no `lib/catalog/index.ts`.
- `tools/validate/checks/atributos.ts` importa de `@lib/catalog`.
- `tools/migrate-attrs/index.ts` e `migrar.ts` saem.
- `tests/governance/atributos.test.ts`: os casos de `migrarNota` saem, e os que conferem a tabela e o check ficam. Se não sobrar nenhum, o check continua coberto pelo `validate -- --self-test`.
- Prova: o check `atributos` falha com uma nota plantada que use um nome antigo (`precoMedio`).

## 3. Código morto da Home antiga e o endpoint

Remoção, sem substituto:

| O quê | Onde |
|---|---|
| Rota do endpoint | `site/src/pages/[locale]/api/home/jornadas.json.ts` (a pasta `home/` some) |
| Construtor | `jornadasHomeJson` em `site/src/common/render/api.ts`; `construirJornadas` e `JornadasHomeSchema` em `lib/journeys/jornadas.ts` |
| Contrato | `schema/api/home-jornadas.v1.json` e a entrada em `tools/schema/api.ts` |
| Leitores mortos | `carregarCatalogo` e `carregarJornadas` em `site/src/experience/home/dados.ts` |
| Layouts mortos | `layoutCatalogo` e `layoutJornadas` em `lib/common/palco/` |
| Decisor antigo | `matrizTable` em `site/src/flows/render/flow.ts` |
| Testes | `tests/home/jornadas.test.ts` e os casos de `layoutCatalogo`/`layoutJornadas` em `tests/home/qualidade-layouts.test.ts` |

Antes de remover, cada símbolo é procurado com `git grep` em `lib`, `site`, `tools` e `tests`. O que tiver outro uso fica, e o motivo entra nesta seção.

Achado na execução: `site/src/experience/home/dados.ts` não tinha nenhum importador, então saiu inteiro, com o `carregarFluxo`. Em `lib/common/palco/layouts-cena.ts`, os desenhos da cena antiga de jornadas (cérebro, livros, bots, `COR_AREA`, `AreaCert` e `NivelCert`) eram usados só pelo `layoutJornadas` e saíram com ele.

- O `lib/journeys/jornadas.ts` perde o construtor. Se sobrar só o `NAO_VERIFICADO` (requisito 1), o arquivo sai, e o `lib/journeys/index.ts` exporta só os schemas.
- `docs/arquitetura/api.md`: a linha do endpoint sai da tabela, e uma nota em "Política de versões" registra a exceção: removido em 2026-12-04, sem leitor no site, por decisão do dono.
- O smoke e o teste `schemas-gerados` acompanham sozinhos: o endpoint sai da lista, e um arquivo `home/jornadas.json` que voltasse ao build falharia por não ter endpoint.

## 4. Endpoints do Ecossistema

- Novo `site/src/experience/render/api.ts`, com `ecossistemaJson`, `ecossistemaShards` e `ecossistemaFatos`. As três rotas em `site/src/pages/[locale]/api/ecossistema/` importam dali.
- `site/src/common/render/api.ts` fica com `indexJson` e `graphJson`.
- `docs/arquitetura/componentes.md` ganha a linha de `experience/render/`.
- A regra `site-common-sem-contexto` já impede o caminho inverso. Nenhuma regra nova.

## 5. Dívidas

- A DT-20 aberta (referências `tabela:`) vira DT-27, e a tarefa 9.5 de `lacunas-do-catalogo-e-fundamentos` passa a citar DT-27.
- A DT-10 vai para "Pagas" com o PR do requisito 3.

## Verificação

Para cada PR: `npm run validate`, `npm test`, `npm run build` com `diff -rq` contra a `main`, `npm run smoke` e a área de navegador afetada. A única diferença de build esperada é a ausência de `pt-BR/api/home/jornadas.json` e `en/api/home/jornadas.json`.
