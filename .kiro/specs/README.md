# Specs

Índice gerado por `npm run specs` a partir da linha `Estado:` de cada `requirements.md` e das tarefas de cada `tasks.md`. Não edite à mão: o `npm run validate` falha quando este arquivo não bate com as specs.

Estados: `ativa`, `rascunho`, `pausada`, `concluída`, `superada`, `abandonada`. Tarefa riscada (`- [x] ~~...~~`) saiu do plano e não conta no progresso.

## Ativa (2)

| Spec | Tarefas | Detalhe |
|---|---|---|
| [arquitetura-e-organizacao](arquitetura-e-organizacao/) | 5/28 | Aprovada em 2026-12-01 com as quatro decisões do dono. |
| [revisao-editorial-agnostica](revisao-editorial-agnostica/) | 9/12 |  |

## Rascunho (2)

| Spec | Tarefas | Detalhe |
|---|---|---|
| [conteudo-das-demandas](conteudo-das-demandas/) | sem tasks.md | em 2026-12-01, vindo do backlog (Fase 4 do guia). Começa pela medição do item 1. |
| [decisor-no-site](decisor-no-site/) | sem tasks.md | em 2026-12-01, vindo do backlog (checkpoint 3.12 do guia). Já feito: `content/data/matriz.json` saiu e `lib/decisor.ts` lê o bloco do guia; falta a revisão dos pesos e a decisão sobre o HTML. |

## Pausada (2)

| Spec | Tarefas | Detalhe |
|---|---|---|
| [certificacoes-jornadas-competencias](certificacoes-jornadas-competencias/) | 0/13 | em 2026-12-01: nenhuma tarefa começou. |
| [monetizacao-e-divulgacao](monetizacao-e-divulgacao/) | sem tasks.md | em 2026-12-01: links patrocinados, sistema de patrocínio, SEO, anúncios e o post de divulgação começam depois do sistema de links e patrocínio (decisão do dono). |

## Concluída (18)

| Spec | Tarefas | Detalhe |
|---|---|---|
| [atributos-e-filtros](atributos-e-filtros/) | 13/13 | em 2026-11-29 (PRs #13, #14 e #17). |
| [authorization-techniques](authorization-techniques/) | 11/11 | em 2026-11-28 (PR #12, v2.0.0). |
| [catalogo-visual](catalogo-visual/) | 5/5 | em 2026-11-28 (PR #12, v2.0.0). |
| [engenharia-reversa](engenharia-reversa/) | 7/7 | em 2026-11-30 (PR #18). |
| [expandir-catalogo-ferramentas](expandir-catalogo-ferramentas/) | 28/28 | em 2026-11-28 (PR #10, v1.0.0). |
| [experiencia-ecossistema-3d](experiencia-ecossistema-3d/) | 19/22 (3 fora do plano) | em 2026-11-27 (PR #9), com pendências: "Ver no ecossistema" nas páginas (5.5), orçamento completo no CI (6.2) e medição de quadros (6.3). |
| [experiencia-fluxos-catalogo](experiencia-fluxos-catalogo/) | 78/86 (14 fora do plano) | em 2026-11-30 (PRs #9 a #20); catálogo da demanda e matriz RACI superados por `fluxo-de-demanda`. Pendências de teste e CI nas tarefas 10 e 11. |
| [experiencia-home-imersiva](experiencia-home-imersiva/) | 14/15 (2 fora do plano) | em 2026-11-27 (PR #9) e refeita por `home-cenas-e-mapas`. Pendência: orçamento de desempenho no CI (4.3). |
| [fluxo-de-demanda](fluxo-de-demanda/) | 18/18 | em 2026-11-30 (PR #20, v2.1.0). Aprovada em 2026-11-29 com todos os diagramas do Requisito 4 e a revisão dos elos das 12 demandas. |
| [home-cenas-e-mapas](home-cenas-e-mapas/) | 4/4 | em 2026-11-29 (PR #17). |
| [nucleo-do-engenheiro](nucleo-do-engenheiro/) | 34/34 | em 2026-11-28 (PR #12, v2.0.0). |
| [palco-nas-paginas](palco-nas-paginas/) | 12/12 | em 2026-11-29 (PR #17). |
| [porte-guia-typescript](porte-guia-typescript/) | 36/36 | em 2026-11-25 (PR #8). |
| [rbac](rbac/) | 9/9 | em 2026-11-28 (PR #12, v2.0.0). |
| [security-context-catalog](security-context-catalog/) | 21/24 (1 fora do plano) | em 2026-11-28 (PR #12, v2.0.0), com pendências: testes estruturais (3.6 e 4.1) e revisão humana (4.4). |
| [seguranca-ofensiva-e-confiavel](seguranca-ofensiva-e-confiavel/) | 27/27 | em 2026-11-30 (PR #19). |
| [telas-largas](telas-largas/) | 9/9 | em 2026-12-01 (PR #25, v2.2.0). Aprovada em 2026-11-30 com tipografia fluida, som gerado + rádio e as três melhorias visuais. |
| [testes-por-area](testes-por-area/) | 6/6 | em 2026-11-29 (PR #17). |

## Superada (1)

| Spec | Tarefas | Detalhe |
|---|---|---|
| [precos-e-planos](precos-e-planos/) | sem tasks.md | em parte por `revisao-editorial-agnostica` (tarefa 7: planos em arquivos de preço, PR #27). Seguem abertos o Requirement 2 (preço vencido) e o 3 (exibição dos planos). |
