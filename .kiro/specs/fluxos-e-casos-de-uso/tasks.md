# Implementation Plan

- [x] 1. `npm run relatorio:fluxos` com a medição de 2026-12-03 como linha de base _(R1)_
- [x] 2. Elos tarefa, artefato, técnica e categoria de ferramenta: aviso de rastreabilidade no `validate` e cadeia na página da tarefa _(R3)_ . A rastreabilidade (`LACUNA_DE_DADOS`, `ENTRADA_SEM_PRODUTOR`, elos da tarefa) já roda no check `flows`; o cartão da subtarefa passou a mostrar a cadeia Recebe, Técnicas, Ferramentas e Entrega
- [x] 2a. `relatorio:fluxos` mede objetivo, quantidade de perguntas por tarefa (2 a 5) e `registra_em` que não é saída do nó _(R2A.6, D15)_
- [x] 2b. `relatorio:fluxos` passa a medir também subtarefas por tarefa, RACI (`papel`, `apoio`, `consultado`, `informado`, `aprova`) e gates por demanda _(R1, R3A, R3B)_
- [x] 2c. Varredura de gates que faltam nas 12 demandas, com as categorias de ferramenta e os artefatos que faltam. As 4 sem nenhum gate (11 gates) estão em `docs/registros/reviews/gates-propostos-demandas-sem-gate.md`, aprovada pelo dono em 2026-12-03 com 2 perguntas reescritas; as outras 8 (21 gates, 19 categorias de ferramenta e 15 artefatos) estão em `docs/registros/reviews/gates-propostos-demais-demandas.md`, aprovada pelo dono em 2026-12-03 _(R3A, R3B)_
- [x] 3. Molde: enriquecer `seguranca` (objetivo, playbooks, perguntas-chave, subtarefas com artefato de entrada e saída, RACI e categorias de ferramenta, e os gates aprovados) e aprovar com o dono (tom, tamanho, exemplo) _(R2, R2A, R3A, R5.2)_
  - Feito em `seguranca`: 10 tarefas e gates reescritos, 6 nós novos (4 gates e 2 tarefas), 3 artefatos novos, 25 perguntas-chave, 22 subtarefas. Falta a aprovação do dono sobre tom e tamanho, A separação de `cf_seguranca_de_codigo` e `cf_documentacao_e_diagramas` foi feita no PR seguinte.
- [x] 4. Enriquecer `spike` _(R2)_
- [x] 5. Enriquecer `chore`, `infraestrutura` e `teste_qa` _(R2)_
  - `chore`, `infraestrutura` e `teste_qa` feitas.
- [x] 6. Enriquecer `documentacao`, `descontinuacao`, `migracao` e `divida_tecnica` _(R2)_
  - As 4 demandas feitas.
- [x] 7. Fechar `feature`, `bug` e `incidente` (campos "fazer" e "evitar" que faltam) _(R2)_ . `bug` feito: objetivo e perguntas em todas as tarefas, gates `bug_tri_g6`, `bug_tri_g7` (retorno para segurança), `bug_tri_g8`, `bug_cor_g1`, tarefas `bug_tri_t8`, `bug_tri_t9`, `bug_cor_t3`; `incidente` feito (gates `inc_tri_g2` com acionamento paralelo de segurança, `inc_mit_g3`, `inc_com_g2`, `inc_enc_g1`); `feature` feito (gates `feat_cls_g1` e `feat_spc_g3`, tarefas `feat_cls_t2` e `feat_spc_t6`); tarefa 7 concluída
- [x] 8. Tabela de reclassificação dos 75 casos de uso e das 27 funcionalidades, para o dono aprovar _(R4.2, R4.4)_ . Proposta em `reclassificacao.md`, aguardando aprovação do dono
- [x] 9. Aplicar a reclassificação aprovada (renomeação com redirecionamento no `ids.lock.json`) _(R4.1, R4.2)_ . 32 cenários e 2 macros renomeados; `redirecionamentos` no `ids.lock.json` e páginas de redirecionamento no site
- [x] 10. Completar funcionalidades e categorias dos casos sem elas, e definir cada funcionalidade _(R4.3, R4.4)_ . 32 casos com funcionalidades das variações; 7 definições reescritas, com a fronteira entre `tool_use_funcionalidade`, `mcp` e `integracao_de_apis` e entre `orquestracao_de_fluxos` e `automacao_de_workflow`
- [x] 10b. Categorias de ferramenta que o catálogo não tinha: 16 criadas em `ferramentas.yaml` (3 das 19 propostas foram reusadas), de 17 para 33 _(R3A.4, D12)_
- [x] 11. Transformar o aviso de rastreabilidade em erro nas demandas fechadas _(R3.3, D5)_ . Já valia para todas as demandas: `guideProblems` roda com `avisos` e `completude` e qualquer lacuna falha o `npm run validate`; os 12 fluxos passam sem lacuna
