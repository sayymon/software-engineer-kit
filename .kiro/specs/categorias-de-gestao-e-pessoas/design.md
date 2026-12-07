# Design: categorias de ferramenta de gestão e de pessoas

## Decisões do dono (2026-12-07)

| # | Decisão |
|---|---|
| C1 | Entram as quatro famílias: apresentações e propostas, projeto e portfólio, pessoas e times, privacidade |
| C2 | Spec própria, em vez de reabrir `expandir-catalogo-ferramentas` (concluída) ou registrar só como dívida |
| C3 (P1) | Recrutamento fica dentro da categoria de RH do catálogo (`rh_folha`); no guia a categoria se chama "Recrutamento e seleção". O id do catálogo não muda |
| C4 (P2) | Primeiro um PR que só liga o guia às categorias que já existem no catálogo; depois as categorias novas, uma família por PR |

## Mapa proposto

| Família | Categoria do guia (proposta) | Categoria do catálogo | Existe no catálogo? | Demandas e subtarefas |
|---|---|---|---|---|
| Apresentações e propostas | `cf_slides_e_apresentacoes` | nova: `slides_apresentacoes` | não | apresentação (material, ensaio) |
| Apresentações e propostas | `cf_assinatura_eletronica` | `assinatura_eletronica` | sim | proposta (acordo), descontinuação (contratos) |
| Apresentações e propostas | `cf_relacionamento_com_cliente` | `crm` | sim | proposta (entendimento do cliente, negociação) |
| Projeto e portfólio | já coberta por `cf_rastreio_de_tarefas` | `gestao_projetos` | sim | projeto e programa já apontam `cf_rastreio_de_tarefas`, ligada a `gestao_projetos`; cada categoria do catálogo tem uma categoria do guia só, então não entra outra |
| Pessoas e times | `cf_recrutamento_e_selecao` | `rh_folha` (C3) | sim | formação de time (composição) |
| Projeto e portfólio | `cf_gestao_de_projetos_e_portfolio` | `gestao_projetos` | sim | projeto (planejamento, status), programa (plano do incremento, roadmap) |
| Pessoas e times | `cf_recrutamento_e_selecao` | `rh_folha` ou nova `recrutamento_selecao` (P1) | em parte | formação de time (composição) |
| Pessoas e times | `cf_engajamento_e_1on1` | nova: `engajamento_times` | não | mentoria (encontros, feedback), formação de time (estabilização) |
| Pessoas e times | `cf_cursos_e_trilhas` | `aprendizado_cursos` | sim | mentoria (plano), jornadas |
| Privacidade | `cf_gestao_de_privacidade` | nova: `gestao_privacidade` | não | segurança (divulgação e notificação), descontinuação (retenção) |

## Perguntas respondidas

- P1 e P2 viraram C3 e C4 em 2026-12-07.
## Perguntas abertas

- P1. Recrutamento entra como categoria nova ou como parte de `rh_folha` (hoje "gestão de pessoas, folha de pagamento, ponto e contratação")?
- P2. Ordem de entrega: primeiro as categorias do guia que só ligam ao catálogo existente (sem pesquisa de preço), depois as categorias novas, uma família por PR?

## Riscos

- Categoria nova sem plano de preço quebra o `npm run validate`. Mitigação: pesquisa em fonte primária antes, ou o motivo em `tools/precos/sem-plano.json`.
- Trocar a categoria genérica pela específica pode tirar opções úteis do passo. Mitigação: manter as duas quando servem (R1.2).
