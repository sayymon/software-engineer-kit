# Implementation Plan

Uma fase por PR. Cada PR roda `validate`, `npm test`, a suíte de navegador inteira e o smoke.

## Tasks

### Fase 0: specs e backlog no estado real (só documentação)
- [x] 0.1 Conferir tarefa a tarefa as specs com tarefas abertas contra a `main` e marcar `[x]` com a evidência, ou riscar com o motivo (`superada por`, `não se aplica`). _Requirement 1_
- [x] 0.2 Linha `Estado:` em todas as specs, com a proposta do design confirmada pelo dono. _Requirement 1_ (proposta aplicada, aguardando a confirmação do dono no PR)
- [x] 0.3 `tools/specs/indice.ts`, `npm run specs`, `.kiro/specs/README.md` e o check `specs` no `validate`. _Requirement 1_
- [x] 0.4 Esvaziar `docs/backlog/`: specs em rascunho `decisor-no-site` e `conteudo-das-demandas`, o README do guia vira a tarefa 3.4, o rascunho do post vai para a spec em rascunho `monetizacao-e-divulgacao`, pausada (decisão do dono 2). _Requirement 1_ (o texto original do README do guia está em guia-de-engenharia-origem.md)
- [x] 0.5 Área `arquitetura` em `tests/areas.ts` com o teste do índice. _Requirement 7_

### Fase 1: regras checadas
- [x] 1.1 Corrigir os erros de `tsc` (DT-04) e adicionar o check `tipos` ao `validate`. _Requirement 2_
- [x] 1.2 Biome (decisão do dono 4): configuração, commit só de formatação em `.git-blame-ignore-revs`, job no CI. _Requirement 2_
  - Evidência: 2026-12-02. Configuração no #37, formatação no #47 (215 arquivos, `site/dist` idêntico byte a byte) e, neste PR, `.git-blame-ignore-revs` com o #47, `biome ci` no job `build-test` e zero erros de lint. Os 96 avisos (a maioria `noUnusedVariables` e `noUnusedImports`) ficam visíveis como anotação no PR.
- [x] 1.3 Imports de `lib` só por `@lib/` (hoje `flow-app/` usa caminho relativo), com a regra no linter. _Requirement 2_ (273 imports em 130 arquivos; a regra é um teste da área arquitetura)
- [x] 1.4 `dependency-cruiser` com as regras do design, em modo relatório, e check `deps` no `validate`. _Requirement 2_
  - Evidência: 2026-12-02, `npm run deps` e check `deps` (378 módulos). `lib-puro`, `lib-por-alias` e `sem-ciclo` (ciclo em tempo de execução) já são erro, com zero violações; violações plantadas falham. As regras de área ficam em aviso até a Fase 4. Os 5 ciclos achados são só de `import type` e foram para a DT-20.
- [x] 1.5 Pagar a DT-02 e a DT-03 (preview e smoke em sequência) e movê-las para "Pagas". _Requirement 2_
- [x] 1.6 Lock de ids obrigatório: o check `ids-lock` falha com id fora do lock e `npm run ids:lock` acrescenta os que faltam. _Requirement 2_

### Fase 2: HTML seguro por padrão
- [x] 2.1 `html`, `raw` e `juntar` com testes (escape de texto e atributo, valores vazios, listas, origem do `raw`). _Requirement 3_
- [x] 2.2 Migrar `render/util.ts` e `render/entity.ts`, comparando o `site/dist` antes e depois. _Requirement 3_
- [x] 2.3 Migrar `layers.ts`, `flow.ts`, `api.ts`, `catalog-api.ts`, `areas.ts` e `routes.ts`, com a mesma comparação. _Requirement 3_
- [x] 2.4 Teste que falha com `esc(` fora do template. _Requirement 3_
  - Evidência: 2026-12-04. `site/src/common/render/html.ts` (`html`, `raw`, `juntar`, `vazio`) com 13 testes; os 9 renderizadores migrados (310 `esc(` a menos); `tests/arquitetura/template-html.test.ts` falha com `esc(` ou `raw` de origem desconhecida plantados. Build: 98 páginas mudam no bruto, 0 depois de normalizar `&#39;` para `'` nos dois lados (decisão do dono: escapar o apóstrofo); API e índice da busca idênticos. A origem temporária `legado` não foi usada.

### Fase 3: documentação
- [x] 3.1 Reorganizar `docs/` nas quatro pastas com `git mv`, criar `docs/README.md`, atualizar `AGENTS.md`, READMEs e steering. _Requirement 5_
  - Evidência: 2026-12-04. 37 arquivos movidos com `git mv` (`produto/`, `arquitetura/` com `adr/`, `operacao/`, `registros/`) e referências atualizadas em 85 arquivos, inclusive os testes de medição que gravam em `docs/registros/spikes/fluxos/`. Achado: `pages.md` é a configuração do GitHub Pages, não as páginas do produto, e foi para `operacao/github-pages.md`. Índice em `docs/README.md`.
- [x] 3.2 Reescrever a visão geral (`architecture`, em inglês por enquanto, decisão do dono 3) com o estado atual. _Requirement 5_
  - Evidência: 2026-12-04. `docs/arquitetura/visao-geral.md` reescrita: tecnologias e porquês, caminho do conteúdo ao site (diagrama), contextos, checks e C4 níveis 1 e 2, sem as partes velhas (Wave B, FEAT-003, caminhos antigos). A pedido do dono, o README trocou a tabela de analogias com Java por uma explicação direta.
- [x] 3.3 ADRs 0002 a 0009. _Requirement 5_
  - Evidência: escritos em 2026-12-02 e 2026-12-03 com o dono (0002 a 0012), em `docs/arquitetura/adr/`.
- [x] 3.4 `docs/operacao/guia-de-engenharia.md`, executando cada comando do texto (antigo `fase-7-readme-do-guia`). _Requirement 5_
  - Evidência: 2026-12-04. `docs/operacao/guia-de-engenharia.md` e `docs/operacao/como-trabalhar-no-kit.md`, com ensaio de cada fluxo: nota de ferramenta nova (validate apontou ids-lock e precos, `ids:lock` e o plano resolveram), `build:pt-BR` em ~15 s, preview servindo a página, smoke do build pt-BR e en, rótulo de tarefa editado com `guide -- validar --estrito`, `proximo` quebrado plantado (11 erros) e os 4 testes de paridade que reagem a uma edição do guia. O ensaio foi desfeito.
- [x] 3.5 Teste dos links relativos de Markdown na área `arquitetura`. _Requirement 5_
  - Evidência: 2026-12-04. `tests/arquitetura/links-markdown.test.ts` confere todo link relativo de `docs/`, `.kiro/`, `.agents/` e dos `.md` da raiz; falhou com um link plantado.

### Fase 4: pastas por domínio (sem branch de feature aberta)

> Alvo revisto pelo ADR 0008 (2026-12-02): contextos `flows`, `catalog` e `journeys` mais `common` em `lib/` e `site/src/`, no lugar de `site/src/areas/<área de tela>`. A seção 4 do design foi atualizada na tarefa 4.1. O conteúdo e as URLs seguem depois, pelo ADR 0011.
- [x] 4.1 Levantar o mapa de componentes (`docs/arquitetura/componentes.md`) do estado atual e confirmar o alvo com o dono, incluindo a regra de nomes (decisão do dono 1). _Requirement 4_
  - Evidência: 2026-12-03, mapa escrito com o dono. Decisões: o guia é de `flows`; schemas divididos por contexto com `lib/kit` como raiz de composição; `experience/{home,ecosystem}`; preços movem por último; `abordagem`, `stack`, `guia-pratico` e `hub` são de `catalog`, `certificacao` é de `journeys`.
- [x] 4.2 Build de referência e criação de `lib/common/` e `site/src/common/` (carregador, ids, rotas, termos, wikilinks, i18n, estilos de base, componentes comuns, `kit.ts`, base do palco). _Requirement 4_
  - Evidência: 2026-12-03, 34 arquivos movidos com `git mv` e imports reescritos em 72 arquivos; build idêntico ao de referência (0 diferenças em `site/dist`, que é determinístico); 1.624 testes e `validate` passam. Regras `contexto-por-api`, `common-sem-contexto` e `contexto-sem-kit` em aviso; os 2 avisos de `common-sem-contexto` (`kit.ts` e `render/util.ts` usam `lib/flows`) somem na 4.2b. O carregador e o schema comum ficam para a 4.2b.
- [x] 4.2b `lib/kit` como raiz de composição: `common/content` recebe o registro de tipos e os derivadores, cada contexto exporta seus tipos, `TYPES` e `Entity` montados no `kit`, build comparado. _Requirement 4_
  - Evidência: 2026-12-03. `lib/common/content` recebe `Registro` e `Derivador[]`; `flows`, `catalog` e `journeys` exportam `TIPOS_*`; `flows/derivador.ts` lê o guia; `lib/kit` monta `TYPES`, `Entity`, `loadContent` e `FsContentRepository`. Preços em `lib/catalog/precos`. Build idêntico à referência (0 diferenças; a primeira tentativa achou o formato conceitual dentro do JavaScript dos fluxos, corrigido com um arquivo próprio). `common-sem-contexto` vira erro, com zero violações.
- [x] 4.3 Mover um contexto por commit (`journeys`, `experience/ecosystem`, `experience/home`, `catalog`, `flows`), em `lib/` e `site/src/`, com `index.ts` e comparação do build. Preços por último. _Requirement 4_
  - Evidência: 2026-12-03, PRs #98 (`journeys`, `catalog`, `flows`) e o da experiência. Build idêntico ao de referência em todos os contextos, menos o `catalog`, onde só os nomes de 4 arquivos JS mudam (o `normalizarTexto` saiu das facetas para `lib/common/texto`). Achados: o decisor é de `flows`; o motor do palco é de `common`; a experiência é um contexto só e pode usar o `kit` (decisão do dono); `lib/catalog/navegador.ts` é a entrada leve para código de navegador. Resta 1 aviso de `site-common-sem-contexto`, resolvido na 4.5.
- [x] 4.4 `lib/flow-graph` e `lib/flow-mermaid` em `lib/flows/{graph,mermaid}`. _Requirement 4_
  - Evidência: 2026-12-03, feito junto com o contexto `flows` na 4.3, com o build idêntico.
- [x] 4.5 Dividir `render/entity.ts` (estratégia por tipo), `catalog-app/island.ts`, `ecossistema/main.ts` e `flow-mermaid/index.ts`. _Requirement 4_
  - Parte 1 (feita em 2026-12-03): a nota por estratégia. `site/src/common/render/entity.ts` ficou com o esqueleto da nota e recebe as estratégias por tipo (`Notas`); cada contexto registra as suas em `render/notas.ts` (`NOTAS_CATALOG`, `NOTAS_JOURNEYS`, `NOTAS_FLOWS`) e `site/src/notas.ts` junta, como o `lib/kit`. A API de um fluxo saiu de `common/render/api.ts` para `site/src/flows/render/api.ts`, e o `preco.ts` foi para `site/src/catalog/render/`. Build idêntico ao de referência (0 diferenças), 1.630 testes, `validate` e smoke passam. Sem nenhum aviso de `site-common-sem-contexto`.
  - Parte 2: dividir `catalog/client/island.ts`, `experience/ecosystem/main.ts` e `lib/flows/mermaid/index.ts`.
    - `catalog/client/island.ts` feito em 2026-12-03: de 941 para 351 linhas. O controlador (carga, estado na URL, pilha de desfazer, busca) fica no `island.ts`; a tela vai para `facetas.ts` (menu de filtros), `categorias.ts` (sidebar e detalhe da categoria com as faixas), `lista.ts` (resultados em janelas e dobras) e `modal.ts` (resumo do item), com textos e rótulos em `base.ts`. HTML igual ao de referência, menos o nome do script da ilha; o script cresceu de 8.579 para 9.023 bytes com gzip (+444 B, só na página do catálogo). 54 testes da ilha, 1.631 da suíte e os 4 de navegador da área `catalogo` passam.
    - `lib/flows/mermaid/index.ts` feito em 2026-12-04: de 769 linhas para um `index.ts` de reexportação, com `texto.ts` (limpeza, escapes e ids), `cores.ts`, `pecas.ts` (nós, classes, legenda e arestas), `montar.ts` (uma vista), `grafo.ts` (vistas de uma demanda e `gerarTodos`), `expandido.ts` (expansão progressiva) e `guia.ts` (guias práticos). Saiu a função `orquestradora`, que ninguém chamava. HTML igual ao de referência, menos o nome do script da ilha de fluxo (+23 bytes). Os 775 testes de diagrama, entre eles a paridade byte a byte com o gerador Python, e os 140 de navegador da área `fluxos` passam.
    - `experience/ecosystem/main.ts` feito em 2026-12-04: de 649 para 296 linhas. O `main.ts` fica com dados, estado na URL, filtros, foco, barra, teclado e histórico; o painel lateral vai para `painel.ts`, a legenda para `legenda.ts`, a busca de nós para `busca.ts`, e o modelo, os textos e o chip de nó para `base.ts`. HTML igual ao de referência, menos o nome do script (+288 bytes com gzip, só na página do Ecossistema). Os 31 testes de navegador da área `home` passam.
- [x] 4.5b Áreas de teste com os nomes dos contextos (`flows`, `catalog`, `journeys`) e `telas-largas` distribuída nas áreas a que pertence (ADR 0006). _Requirements 4, 7_
  - Evidência: 2026-12-04. Áreas `experience` (era `home`), `catalog` (`catalogo`), `flows` (`fluxos`), `journeys` (`jornadas`) e `common`, que junta `navegacao` e `telas-largas`: os testes de telas largas cobrem a nota, o palco e o som, todos de `common`. `arquitetura` e `conteudo` ficam: cobrem o repositório e o conteúdo, não um contexto. `npm run test:area` aceita os nomes antigos (`NOMES_ANTIGOS`), porque specs anteriores os citam. As pastas de `tests/` não mudaram de nome. 1.639 testes; `test:area common --browser` 20 de 20.
- [x] 4.6 Regras de dependência do modo relatório para erro, mais o teste do mapa de componentes. _Requirements 2, 4_
  - Evidência: 2026-12-04. Os 5 ciclos de tipo saíram: `lib/flows/guide/validate/dados.ts` importa `GuideDoc` de `load.ts` em vez do `index.ts` da pasta; no cliente dos fluxos, o contrato das perspectivas foi para `contrato.ts` e o cache de SVG para `cache-svg.ts` (o `renderer.ts` e o `expansao.ts` reexportam, então os imports de fora não mudaram). As 10 regras do `.dependency-cruiser.cjs` são erro, com 0 violações em 445 módulos; um import plantado de `site/src/common` para `site/src/flows` faz o `validate` falhar. `tests/arquitetura/mapa-de-componentes.test.ts` cobre 18 componentes e falha com uma pasta nova fora do mapa (testado com `lib/novo-contexto` e `site/src/experience/novo`).
- [x] 4.7 ADR 0008 e visão geral atualizados com a estrutura final. _Requirement 5_
  - Incluir nos docs de arquitetura e no README a explicação da estrutura com a analogia de Java pedida pelo dono: `lib/` como módulo de domínio de um projeto multi-módulo, contextos como *package by feature*, `index.ts` como API pública do pacote, `lib/kit` como composition root (o `@Configuration` do Spring) e o dependency-cruiser como o ArchUnit.
  - Evidência: 2026-12-04. ADR 0008 com status executada e a seção Resultado (estrutura final, desvios do alvo e garantias); `docs/arquitetura/visao-geral.md` com a seção Code organization, os caminhos novos e os diagramas C4 nível 2 e 3 atualizados; `README.pt-BR.md` e `README.en.md` com a estrutura e a tabela da analogia com Java; caminhos de `lib/` corrigidos em `docs/arquitetura/contrato-de-conteudo.md` e `docs/operacao/paridade-das-regras-do-guia.md`; DT-20 movida para as pagas.

### Fase 5: contrato da API
- [x] 5.1 Schemas `schema/api/*.v1.json`, validação no smoke e `docs/arquitetura/api.md`. _Requirement 6_
  - [x] 5.1a Base: `tools/schema/api.ts`, geração em `schema/api/`, validação no smoke, teste de schema atualizado e `docs/arquitetura/api.md`; endpoints que já têm Zod (`ecossistema`, `ecossistema-detalhe`, `ecossistema-fatos`, `flow-graph`, `home-jornadas`) mais `index` e `graph`.
    - Evidência: 2026-12-04. 7 schemas em `schema/api/`; o smoke validou 70 arquivos do build (pt-BR e en) e avisou dos 30 que ainda não têm schema (`catalog`, `facets`, `flow`); build idêntico byte a byte ao da `main`. `tests/arquitetura/schemas-gerados.test.ts` falhou com um schema velho e com um arquivo sem fonte plantados; `contrato-da-api.test.ts` planta campo extra, tipo errado, campo ausente, caminho sem endpoint e JSON inválido. Achado: `schema/json` estava desatualizado (4 tipos do guia sem `diagrama` e `estrategia_de_branch`, mais a forma de escapar 100 padrões); regenerado, sem mudar o build. O tipo do `index` pegou que `descricao` não era garantidamente string.
  - [x] 5.1b `catalog` e `facets`: os tipos de `site/src/catalog/render/catalog-api.ts` passam a vir do Zod.
    - Evidência: 2026-12-04. `lib/catalog/api.ts` com o contrato; os tipos da ilha vêm dele por `z.infer` e o TypeScript aceitou os construtores sem mudança; o smoke valida `catalog.json` e `facets.json` nos dois idiomas; build idêntico ao da `main`.
  - [x] 5.1c `flow` (`flows/<id>.json`): o maior, com raias, decisões e playbooks do guia.
    - Evidência: 2026-12-04. `lib/flows/api.ts` com o contrato; `raias`, `decisoes` e `playbooks` apontam para os `$defs` de `schema/flows.schema.json`, então o enriquecimento do guia (spec `fluxos-e-casos-de-uso`) não precisa mexer no contrato da API. O smoke valida os 10 endpoints (100 arquivos em pt-BR e en). Testes plantados: campo fora do guia numa raia e campo novo numa parte calculada falham.

### Verificação
- [x] 6.1 Em cada fase: suíte completa, smoke e build comparado com a referência. No fim, `Estado: concluída` e índice das specs atualizado.
  - Evidência: 2026-12-04. Cada PR das fases 2, 4 e 5 trouxe a suíte completa, o smoke e o build comparado com a referência da `main` (byte a byte, ou com a diferença explicada, como o `&#39;` da Fase 2). As 30 tarefas têm evidência. `Estado: concluída` no requirements e índice regenerado com `npm run specs`.
