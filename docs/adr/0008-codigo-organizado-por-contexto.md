# ADR 0008: Código organizado por contexto

- Status: aceita, a executar na Fase 4 da spec `arquitetura-e-organizacao`
- Data da decisão: 2026-12-02
- Escrito por: dono do projeto, com o agente

## Contexto

O código segue três eixos ao mesmo tempo: `lib/` por módulo, `site/src/` misturando papel técnico (`render`, `components`, `styles`) com funcionalidade (`flow-app`, `catalog-app`), e nomes diferentes para o mesmo conceito (`flows`, `fluxos`, `flow-app`, `demandas`; `catalog` e `catalogo`; `guide` e `guia`). "Fluxo de demanda" mora em 9 pastas: `content/guide/demandas`, `lib/guide`, `lib/flows`, `lib/flow-graph`, `lib/flow-mermaid`, `site/src/flow-app`, `site/src/fluxos`, `site/src/render/flow.ts` e `site/src/pages/[locale]/api/flows`. A navegação do produto já é por domínio (Fluxos, Catálogo e Jornadas), e o código traduz entre os dois eixos com as tabelas `AREA_DE_TIPO` e `AREA_DE_CAMADA` (`site/src/render/routes.ts`).

O núcleo do kit, onde está o valor, é a metodologia: demandas, raias, tarefas, perguntas, decisor e as 44 regras do guia. O DDD estratégico (linguagem ubíqua e contextos delimitados) resolve esse desalinhamento. O tático (agregados, eventos) não se paga num site de conteúdo estático, e fica só onde já existe regra.

## Decisão

O código é organizado pelos contextos da navegação, com o mesmo nome em inglês da URL: `flows` (núcleo), `catalog` e `journeys`. Cada contexto tem uma pasta em `lib/` (domínio, usado pelo site e pelas ferramentas) e uma em `site/src/` (componentes, ilhas e render do contexto). O que é compartilhado fica em `common/` nas duas camadas, e a experiência sobre os três contextos (home e Ecossistema) tem pasta própria em `site/src/`. `site/src/pages/` só tem as rotas do Astro, que chamam os contextos. Cada contexto expõe sua API por um `index.ts`. Os componentes seguem SOLID (uma responsabilidade por arquivo, estratégia por tipo em vez de `switch`), e cada contexto tem testes de regressão em `tests/<contexto>/`.

## Opções consideradas

| Opção | Resultado |
|---|---|
| A. Áreas por tela (`site/src/areas/{home, fluxos, catalogo, som, busca…}`), o plano original da Fase 4 | Descartada: mistura domínio e tela, e o fluxo continuaria em 3 ou 4 lugares. |
| B. O mesmo contexto no topo de cada camada (`lib/flows`, `site/src/flows`) | Escolhida: um conceito em 3 lugares com o mesmo nome (conteúdo, domínio e site), sem quebrar as fronteiras `lib`/`site`/`tools`. |
| C. Um módulo vertical por contexto (`contextos/flows/{dominio,site,…}`) | Descartada: briga com o Astro (as páginas ficam em `site/src/pages`) e com as regras de dependência, e muda tudo de uma vez. |

Alvo, para referência (o detalhe fica no design da spec):

```
lib/        flows/  catalog/  journeys/  common/   (conteúdo, ids, wikilinks, schema, termos)
site/src/   pages/  flows/  catalog/  journeys/  home/  ecossistema/  common/   (template HTML, i18n, estilos, Header, Footer, palco base)
```

## Consequências

- "Fluxo de demanda" passa de 9 pastas para 3, com o mesmo nome em todas.
- A movimentação é de mão dupla: cada contexto vai num commit, com o build comparado byte a byte.
- As regras `area-por-api` e `navegador-sem-node` do `dependency-cruiser` mudam para os novos caminhos e passam de aviso para erro no fim da Fase 4.
- Os ciclos de `import type` (DT-20) se resolvem com os tipos de cada contexto num arquivo próprio.
- A tradução de nomes de domínio em português que restarem no código fica para a spec de i18n.
- O conteúdo segue a mesma organização, em decisão separada por ser de mão única (ADR 0011).
