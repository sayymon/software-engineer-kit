# Implementation Plan

- [x] 1. Revisão do rascunho com o dono em 2026-12-04: ordem, papéis `mentor` e `mentorado` (opção A), cargo como conceito, projeto e programa como orquestradoras, tabela de gates aprovada _(R1, R2, R3, R3C)_
- [x] 2. Aprovar com o dono as demandas candidatas (`formacao_de_time`, `criacao_de_unidade`, `sustentacao_de_produto`) e a tabela de gates de `projeto` e `programa` (as três candidatas e a tabela aprovadas em 2026-12-05) _(R3C.3, R4.2)_
- [x] 3. Variáveis de contexto do fluxo (D14: `porte`, `ponto_de_partida`, `jurisdicao`, `estrutura_do_time`, mais `relacao_com_cliente`) e leitura nos gates de aprovação de escopo e de entrega, pelo campo `por_contexto` do gateway (opção B, aprovada pelo dono em 2026-12-05) _(R2)_
- [x] 4. Demanda `proposta`: raias, tarefas, subtarefas, playbooks, perguntas, artefatos, RACI e categorias; registro em `ordem_das_demandas`; ligação com `spike` e `feature` (decisões do dono de 2026-12-05 no design) _(R1)_
- [x] 5. Demanda `apresentacao`, no mesmo molde (decisões do dono de 2026-12-05 no design) _(R1)_
- [x] 6. Conceito de cargo: passou para a spec `cargos-e-carreira` (decisão do dono de 2026-12-05); fechada com o catálogo de 85 cargos (#156) _(R3.3 a R3.5)_
- [x] 7. Papéis `mentor` e `mentorado` e demanda `mentoria`, no mesmo molde (decisões do dono de 2026-12-05 no design) _(R1, R3.1, R3.2)_
- [x] 8. Spec de implementação da hierarquia demanda, projeto e programa: spec `.kiro/specs/hierarquia-de-demandas/`, aprovada pelo dono em 2026-12-05; o modelo entra junto com a demanda `projeto` _(R3C.4)_
- [x] 9. Demandas `projeto` e `programa` (orquestradoras) e as candidatas aprovadas _(R3C)_
  - [x] 9.1 `projeto` no modelo da spec `hierarquia-de-demandas` (tarefa 2 de lá): iniciação, planejamento, execução e encerramento; a execução orquestra feature, bug, chore, infraestrutura, segurança, teste e qualidade, documentação e migração; a iniciação aciona proposta e spike e o encerramento aciona descontinuação. Gates aprovados pelo dono em 2026-12-05. A chamada a `formacao_de_time` e a `sustentacao_de_produto` espera essas candidatas existirem
  - [x] 9.2 `programa` (tarefa 3 de `hierarquia-de-demandas`), com os gates aprovados pelo dono em 2026-12-05 e a variação `papeis_acumulados` no gate de capacidade; orquestra `projeto` e `apresentacao`. Faltam as ligações com `formacao_de_time` e `criacao_de_unidade`, que entram quando essas demandas existirem
  - [x] 9.3 Candidatas aprovadas
    - [x] 9.3.1 `sustentacao_de_produto`, com os gates aprovados pelo dono em 2026-12-07 e a variação `uma_pessoa`; o encerramento do `projeto` a orquestra, e ela aciona `incidente`, `bug`, `feature`, `divida_tecnica`, `projeto` e `descontinuacao`
    - [x] 9.3.2 `formacao_de_time`, com os gates aprovados pelo dono em 2026-12-07 e a variação `agentes_com_revisao` no gate de composição; o planejamento do `projeto` e o do `programa` a orquestram, e ela aciona `mentoria`. No gate de prontidão, o gerente de engenharia saiu do apoio porque é quem aprova
    - [x] 9.3.3 `criacao_de_unidade`, com os gates aprovados pelo dono em 2026-12-07 e a variável `tipo_de_unidade` (departamento, área, business unit, tribo); o planejamento do `programa` a orquestra, e ela aciona `formacao_de_time`. No gate de implantação, o gerente de engenharia saiu do apoio porque é quem aprova
- [x] 10. Jornada de exemplo por contexto de atuação: `jornada_primeiro_projeto_freelance`, que explica o contexto (porte, estrutura do time e relação com o cliente) e liga proposta, spike, feature, bug, projeto, apresentação, sustentação e incidente. Sem cargo de destino: o contexto não é cargo, e o teste dos destinos passou a exigir destino só nas seis jornadas de carreira _(R2.4)_
- [ ] 11. Categorias de ferramenta que faltarem entram na spec `expandir-catalogo-ferramentas` _(D7)_
- [ ] 12. Fechamento: `relatorio:fluxos` sem lacuna, `npm run guide:expected`, `npm run validate` e `npm test` verdes, spec concluída _(R4.1)_
