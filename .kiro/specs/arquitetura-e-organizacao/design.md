# Design: arquitetura e organização do projeto

## Visão geral

```
content/ ──► lib/ (domínio) ──► site/src/<área>/ ──► site/dist + api/*.json ──► GitHub Pages
                  ▲                    │
                  └──── tools/ ◄───────┘ (validate, build, smoke, guide, specs)
```

Três camadas com uma direção só: `content` é dado, `lib` é o domínio puro (roda em Node e no navegador, sem DOM nem `node:*` fora de `lib/content`), `site` e `tools` consomem `lib`. Dentro do site, a unidade de organização é a **área**, não o tipo de arquivo.

## 1. Specs e backlog

### Estado de cada spec
A linha `Estado:` já existe em algumas specs (por exemplo `telas-largas`). Formato:

```
Estado: concluída em 2026-11-30 (PR #25).
Estado: ativa.
Estado: pausada em 2026-12-01: <motivo>.
Estado: superada por `<spec>` em <data>.
Estado: abandonada em <data>: <motivo>.
Estado: rascunho em <data>: <de onde veio>.
```

### Índice gerado
`tools/specs/indice.ts` lê a linha `Estado:` de cada `.kiro/specs/*/requirements.md` e escreve `.kiro/specs/README.md`, agrupado por estado, com o detalhe de cada spec. O progresso das tarefas (`[x]` sobre o total, riscadas à parte) sai só no terminal: se fosse para o arquivo, todo PR que marca uma tarefa teria de regenerá-lo, e dois PRs em paralelo sempre conflitariam nele (decisão de 2026-12-01, depois do primeiro CI do PR #35).

`npm run specs` regenera; o check `specs` do `validate` gera em memória e falha se o arquivo for diferente, ou se uma spec não tiver `Estado:`.

### Reclassificação (proposta, confirmada tarefa a tarefa na Fase 0)

| Spec | Proposta |
|---|---|
| `rbac` | concluída: marcar as tarefas com a evidência |
| `expandir-catalogo-ferramentas`, `seguranca-ofensiva-e-confiavel`, `security-context-catalog` | conferir row a row; o que existe vira `[x]`; o resto fica e a spec segue `ativa` ou `pausada` |
| `experiencia-fluxos-catalogo`, `experiencia-ecossistema-3d`, `experiencia-home-imersiva` | marcar o entregue; tarefas trocadas por specs posteriores (`fluxo-de-demanda`, `home-cenas-e-mapas`, `palco-nas-paginas`) ficam riscadas com `superada por`; spec concluída quando só sobrar isso |
| `certificacoes-jornadas-competencias` | `pausada` (nada entregue) |
| `revisao-editorial-agnostica` | `ativa` |
| demais com 100% | `concluída` com o PR |

| Backlog | Destino |
|---|---|
| `3-12-decisor-…` | spec nova em rascunho `decisor-no-site`, com o que já foi feito marcado |
| `fase-4-conteudo-…` | spec nova em rascunho `conteudo-das-demandas`, começando pela medição |
| `fase-7-readme-do-guia` | tarefa desta spec (Fase 3: `docs/operacao/guia-de-engenharia.md`) |
| `fases-6-4-a-6-6-…` | spec em rascunho `monetizacao-e-divulgacao`, pausada, com links patrocinados, SEO e anúncios (decisão do dono 2) |

## 2. Regras checadas (fitness functions)

- **Tipos:** paga a DT-04 (tipos de `d3-force-3d`, `ids` em `EngineDoCatalogo`, `IntersectionObserver`) e adiciona `tsc --noEmit -p site` e `-p .` como check `tipos` do `validate`.
- **Linter:** Biome (decisão do dono 4) com formatação, `noUnusedImports` e `useImportType`. Primeiro PR só formata, sem mudar lógica, para o diff ser revisável.
  Regras do conjunto recomendado desligadas, por serem idiomas do projeto e não defeitos: `noAssignInExpressions` (`(x ??= []).push(...)` e memo com `map.set(k, (v = ...))`) e `useIterableCallbackReturn` (`forEach((x) => set.add(x))` em uma linha). Também `noNonNullAssertion`, `useTemplate` e `noExplicitAny`. Uso proposital de uma regra ligada leva `biome-ignore` com o motivo, como o regex que remove caracteres de controle em `lib/flow-mermaid`. Na CI, erro falha e aviso só anota.
- **Dependências:** `dependency-cruiser` com `.dependency-cruiser.cjs`:

| Regra | De | Para | Proibido |
|---|---|---|---|
| `lib-puro` | `^lib/` | `^(site\|tools)/` | sempre |
| `navegador-sem-node` | `^site/src/[^/]+/client/`, `^site/src/experience/[^/]+/client/` | `^node:` | sempre |
| `contexto-por-api` | `^(lib\|site/src)/<contexto>/` | outro contexto fora do `index.ts` | sempre |
| `common-sem-contexto` | `^lib/common/` | um contexto de `lib` ou `lib/kit` | sempre (erro desde a tarefa 4.2b) |
| `site-common-sem-contexto` | `^site/src/common/` | um contexto de `site/src` | sempre |
| `contexto-sem-kit` | `lib/flows`, `lib/catalog`, `lib/journeys` ou `lib/common` | `^lib/kit/` | sempre (a experiência pode usar o `kit`: decisão do dono, 2026-12-03) |
| `lib-por-alias` | `^site/` | caminho relativo para `lib/` | sempre (lint de import) |
| `sem-ciclo` | qualquer | qualquer | ciclos |

  A regra entra primeiro como relatório (estado atual), depois como erro, quando a Fase 4 terminar. Desde a tarefa 4.6 (2026-12-04), todas as regras, inclusive `sem-ciclo-de-tipo`, são erro. Regra que já é cumprida entra direto como erro: `lib-puro`, `lib-por-alias` e `sem-ciclo`. O ciclo foi dividido: `sem-ciclo` (erro) olha só imports que existem em tempo de execução, e `sem-ciclo-de-tipo` (aviso) conta ciclos feitos de `import type`, que somem na compilação mas acoplam os módulos.
  O TypeScript 7.0 nativo não tem a API de compilador que o `dependency-cruiser` usa, então a configuração usa o parser `swc` (`@swc/core`). Quando o TypeScript 7.1 sair, dá para voltar ao parser padrão e remover o `@swc/core`.
- **Preview:** `package.json` passa a chamar o preview como o smoke faz (`KIT_ROOT`, `--root` absoluto e `--host`), isolando qual falta (DT-03); o smoke encerra com `astro preview stop` (DT-02).

## 3. Template de HTML seguro

`site/src/shared/html.ts`:

```ts
export type Html = { readonly __html: string };
export function html(partes: TemplateStringsArray, ...valores: Valor[]): Html; // escapa string e número
export function raw(confiavel: string, origem: 'markdown' | 'mermaid' | 'svg-proprio'): Html;
export function juntar(itens: Html[], separador?: string): Html;
type Valor = Html | Html[] | string | number | null | undefined | false; // null, undefined e false somem
```

- `html` escapa `& < > " '` em todo valor que não for `Html`. Atributos usam o mesmo escape (aspas incluídas).
- `raw` exige a origem, para o review achar todo HTML confiável com um `grep`.
- Na fronteira com o Astro, `set:html={pagina.__html}`.
- Migração arquivo a arquivo: `util.ts` primeiro (`dl`, `label`, `inline`), depois `entity.ts`, `layers.ts`, `flow.ts`, `api.ts`. Para cada arquivo, o build antes e depois é comparado (`diff -r` em `site/dist`), e toda diferença é revisada.
- No fim, um teste da área `arquitetura` falha se `esc(` aparecer fora de `shared/html.ts`.

Como ficou (2026-12-04):
- **Lugar:** `site/src/common/render/html.ts`, porque `shared/` virou `common/` no ADR 0008. `Html` é uma classe com `toString()`. Na fronteira com o Astro, as rotas convertem com `String(...)`.
- **Apóstrofo:** escapado já na migração (`&#39;`), por decisão do dono. A comparação do build normaliza `&#39;` para `'` nos dois lados antes do `diff`, para provar que nada além disso mudou.
- **Origens do `raw`:** `markdown` (saída do pipeline de Markdown), `svg-proprio` (marcação escrita no código, sem valor de conteúdo) e `json-em-script` (JSON com `<` como `\u003c` dentro de `<script type="application/json">`). A lista é fechada: uma origem nova é decisão de review.
- **Parâmetros de marcação são `Html`, nunca `string`:** `section(titulo, inner: Html)`, as células de `table` e o valor de `dl`. Assim, uma string de HTML antiga não é escapada de novo sem aviso, e o compilador aponta cada chamador.
- **Ícones SVG:** passam pelo `html` com o `path` escapado, que não muda nada nos dados de caminho, em vez de `raw`.

## 4. Pastas por contexto

### Alvo

Revisto pelo ADR 0008 e confirmado com o dono em 2026-12-03 (tarefa 4.1). O mapa arquivo por arquivo está em `docs/arquitetura/componentes.md`.

```
lib/
  common/     content/ (carregador genérico, Markdown)  schema/ (peças comuns e o contrato Registro)  ids/ routes/ terms/ wikilinks/
  flows/      guide/  graph/  mermaid/  schema/          # núcleo: o guia é dos fluxos
  catalog/    facets/  precos/  decisor.ts  schema/
  journeys/   schema/  jornadas.ts
  experience/ home/  ecosystem/                          # lógica pura da home e do Ecossistema
  kit/        # raiz de composição: registro de tipos, Entity, loadContent, SiteIndex
site/src/
  pages/      # só rotas
  common/     components/ i18n/ styles/ render/ som/ kit.ts
  flows/  catalog/  journeys/   index.ts components/ client/ render/ styles.css
  experience/ home/  ecosystem/
```

Regra de dependência: `common` ◄ contextos ◄ `kit` ◄ experiência, páginas, ferramentas e testes. Os schemas são divididos por contexto (decisão do dono): cada contexto exporta seus tipos com schema e campos traduzíveis, e `common/content` recebe o registro e os derivadores como parâmetro, em vez de importar `TYPES` e o guia (inversão de dependência).

### Mapa de componentes
`docs/arquitetura/componentes.md` tem uma tabela por camada:

| Componente | Responsabilidade | API pública | Usado por | Testes |
|---|---|---|---|---|

Ele nasce do levantamento da Fase 4 e é mantido à mão. O teste da área `arquitetura` lista `lib/*`, `lib/experience/*`, `site/src/*` e `site/src/experience/*` e falha se algum não aparecer no mapa.

### Movimentação sem quebra
1. Antes de mover: build de referência (`site/dist` guardado em `private/`), suíte completa verde.
2. Uma área por commit, com `git mv`, atualizando imports, `tests/areas.ts` e o mapa.
3. Depois de cada área: build comparado com a referência (mesmo HTML e mesmos JSON), `test:area` da área.
4. `lib/flow-graph` e `lib/flow-mermaid` viram `lib/flows/{graph,mermaid}` num commit só, porque muitos arquivos importam.
5. A inversão do carregador (`lib/kit` e `common/content` com registro) vem antes de mover os contextos, com o build comparado.
6. Os arquivos de preços movem por último, combinado com o trabalho em preços.

### Arquivos grandes
- `render/entity.ts`: o `SPEC` por tipo vira uma estratégia por tipo registrada por cada contexto (`site/src/<contexto>/render/tipos/<grupo>.ts`) (ferramenta, padrão, guia, certificação…), cada um exportando `{ fatos, relacoes }`, escolhidos por um mapa `tipo → estratégia`.
- `catalog-app/island.ts`: separar montagem, filtros, lista e URL.
- `ecossistema/main.ts`: separar carregamento, cena e interação.
- `lib/flow-mermaid/index.ts`: separar por vista (`visao`, `raia`, `completo`) e escape.

## 5. Documentação

```
docs/
  README.md                 # índice: o que tem em cada pasta
  produto/      prd.md  casos-de-uso.md  mapa-do-site.md
  arquitetura/  visao-geral.md (C4, atual)  componentes.md  modelo-de-dominio.md
                contrato-de-conteudo.md  i18n.md  api.md (contrato da API estática)
                adr/ 0001 … 0009
  operacao/     publicacao.md  github-pages.md  governanca.md  testes-no-navegador.md
                paridade-das-regras-do-guia.md  guia-de-engenharia.md
  registros/    dividas-tecnicas.md  reviews/  spikes/ (desempenho dos fluxos e os JSON)
                decisor-conflito.md
```

ADRs a escrever, curtos e com data da decisão original (achada no `git log`). Cada ADR é escrito com o dono: o agente pergunta o contexto e as opções, mede o que der para medir, o dono escreve a Decisão e o agente revisa. Modelo: [0010](../../../docs/arquitetura/adr/0010-biome-como-formatador-e-linter.md).

| ADR | Decisão |
|---|---|
| 0002 | Astro estático com ilhas (`data-island`) (escrito em 2026-12-02, com o dono, com a regra `sem-framework-de-ui`) |
| 0003 | Pipeline de Markdown próprio em vez de content collections (escrito em 2026-12-02, com o dono) |
| 0004 | Mermaid servido pelo próprio site e carregado só onde há diagrama (escrito em 2026-12-02, com o dono; título atualizado, porque a build ESM dos fluxos não é vendorizada) |
| 0005 | API estática como contrato, com schema versionado e a versão anterior publicada até a próxima versão maior (escrito em 2026-12-02, revisado pelo dono) |
| 0006 | Testes por área (`tests/areas.ts`) (escrito em 2026-12-02, revisado pelo dono) |
| 0007 | Release por tag `vX.Y.Z` com guarda de dono e `main`, testes de navegador na verificação e critério de versão (escrito em 2026-12-02, revisado pelo dono) |
| 0008 | Código organizado por contexto: `flows`, `catalog`, `journeys` e `common` em `lib/` e `site/src/` (escrito em 2026-12-02, com o dono; substitui o alvo por áreas de tela da seção 4) |
| 0009 | Estratégia de i18n: overlay com `source_hash`, interface em inglês, conteúdo traduzido na spec de i18n e página sem tradução com `canonical` para o pt-BR (escrito em 2026-12-02, revisado pelo dono) |
| 0010 | Biome como formatador e linter (escrito em 2026-12-02, com o dono) |
| 0011 | Conteúdo e URLs seguem a navegação, com redirecionamento das URLs antigas (escrito em 2026-12-02, com o dono; spec própria depois da Fase 4) |
| 0012 | Conteúdo legível por modelos de linguagem: `llms.txt` com fluxos e hubs, caminho-fonte na API e servidor MCP, sem `.md` por página (escrito em 2026-12-03, com o dono; MCP na spec `servidor-mcp`) |

`AGENTS.md`, os READMEs e os steering são atualizados para os caminhos novos. Um teste da área `arquitetura` resolve todo link relativo de Markdown em `docs/`, `.kiro/`, `AGENTS.md` e `README*.md`.

## 6. Contrato da API

`schema/api/<endpoint>.v1.json` (JSON Schema 2020, gerado do Zod que o renderizador já usa quando possível). O smoke valida cada JSON de `site/dist/*/api/` contra o schema com o Ajv que já está nas dependências. `docs/arquitetura/api.md` lista os endpoints, a versão e a política de quebra.

Decisões do dono (2026-12-04):
- **Zod é a fonte.** Cada endpoint tem um schema Zod no contexto dono do dado (`lib/<contexto>/api.ts` ou junto do construtor que já existe, como `lib/experience/ecosystem/payload.ts`). O tipo TypeScript da função que monta o JSON vem dele (`z.infer`), e o JSON Schema é gerado por `npm run schema:gen`. Não há dependência nova.
- **Schemas fechados.** O JSON Schema é gerado com `io: 'output'`, e todo objeto sai com `additionalProperties: false`. Um campo novo atualiza a v1 no mesmo PR, porque não quebra quem consome. Remover, renomear ou mudar o tipo de um campo cria a v2.

O `tools/schema/api.ts` junta os endpoints (nome, padrão do caminho e schema). A lista não fica no `lib/kit` porque a experiência usa o `kit` e também tem endpoints: o `kit` importar a experiência fecharia um ciclo. O smoke mapeia cada arquivo de `site/dist/<locale>/api/` para um endpoint pelo padrão: arquivo sem endpoint falha, e arquivo fora do schema também. Um teste falha quando `schema/api/` não bate com o que o Zod gera.

Endpoints: `index`, `graph`, `catalog`, `facets`, `flow` (`flows/<id>.json`), `flow-graph` (`flows/<id>.graph.json`), `home-jornadas`, `ecossistema`, `ecossistema-detalhe` e `ecossistema-fatos`.

## Testes

Área nova `arquitetura` em `tests/areas.ts`, unitária:
- índice das specs atualizado e toda spec com `Estado:`;
- `esc(` só no módulo do template;
- mapa de componentes cobre `lib/*`, áreas e compartilhados;
- links relativos de Markdown resolvem.

Os checks `tipos`, `deps` e `specs` rodam no `validate`. A suíte de navegador inteira e o smoke rodam em cada PR de fase, e a comparação do `site/dist` garante que a movimentação não mudou o que é publicado.

## Riscos
- **Conflitos com branches abertas:** a Fase 4 move centenas de arquivos. Ela fica por último e só começa sem branch de feature aberta.
- **Diferenças de escape:** o template novo pode escapar algo que hoje sai cru (por exemplo um `'`). A comparação do build mostra cada caso, e cada um é revisado.
- **Linter no histórico:** a formatação inicial gera um diff grande. Ela vai num commit isolado, listado em `.git-blame-ignore-revs`.
