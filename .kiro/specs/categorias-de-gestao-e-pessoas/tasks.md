# Implementation Plan

- [x] 1. Escolha das famílias com o dono em 2026-12-07 (C1, C2) _(R1, R2)_
- [x] 2. Revisão do mapa e das perguntas P1 e P2 com o dono (C3 e C4, 2026-12-07)
- [x] 3. Categorias do guia ligadas às categorias do catálogo que já existem: `cf_assinatura_eletronica`, `cf_relacionamento_com_cliente`, `cf_cursos_e_trilhas` e `cf_recrutamento_e_selecao`, nas subtarefas de proposta, mentoria e formação de time; gestão de projetos já estava ligada por `cf_rastreio_de_tarefas` _(R1)_
- [x] 4. Categorias novas no catálogo, uma família por PR, com ferramentas pesquisadas em fonte primária e preços _(R2)_
  - [x] 4.1 Slides e apresentações: a categoria já existia na área de IA do catálogo (`apresentacoes_slides`, com as ferramentas e os destaques); entrou só `cf_slides_e_apresentacoes`, nas subtarefas de material e de fala da apresentação e na apresentação da proposta
  - [x] 4.2 Gestão de privacidade: categoria nova `gestao_privacidade` com 11 opções (3 com nota: Termly, AdOpt e OneTrust), preços lidos na página oficial em 2026-12-07 (pesquisa em `docs/registros/pesquisas/ferramentas-de-privacidade.md`) e `cf_gestao_de_privacidade` nas subtarefas de dados pessoais da segurança e no aviso da descontinuação
  - [x] 4.3 Engajamento do time: categoria nova `engajamento_time` com 10 opções (3 com nota: Fellow, Lattice e Culture Amp; o Formbricks, que já estava na tabela, ganhou a categoria), preços lidos na página oficial em 2026-12-07 (pesquisa em `docs/registros/pesquisas/ferramentas-de-engajamento-do-time.md`) e `cf_engajamento_do_time` nas metas de 90 dias, na escuta do time e no feedback individual da formação de time
- [ ] 5. Revisão das subtarefas com `sem_ferramenta: true` _(R3.1)_
- [ ] 6. Fechamento: `relatorio:fluxos` sem lacuna, `npm run validate` e `npm test` verdes, spec concluída _(R3.2)_
