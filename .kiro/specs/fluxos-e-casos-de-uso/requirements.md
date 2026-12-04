a ideia # Fluxos de demanda e casos de uso enriquecidos

Estado: ativa desde 2026-12-03, aprovada pelo dono (objetivo no `resumo`, sem campo novo). Substitui o escopo de `conteudo-das-demandas` (as 9 demandas novas passam a ser a Frente A daqui) e entra no lugar do esforço de cobertura de preços, congelada em 76,0% por decisão do dono em 2026-12-03.

## Contexto

O dono pediu mudar o foco dos preços para o que mais enriquece o kit: os fluxos de demanda, a relação entre tarefa, artefato e ferramenta, e a reclassificação e revisão dos casos de uso e das funcionalidades. A medição de 2026-12-03 mostra:

- 12 demandas, 403 nós, 101 tarefas e 102 chamadas. Das 243 tarefas dos playbooks, todas têm resumo e exemplo, mas só 155 têm "fazer" e 93 têm "evitar". `seguranca` e `spike` têm 0 playbooks com "fazer"; `chore`, `descontinuacao`, `infraestrutura`, `migracao`, `teste_qa` e `documentacao` têm quase tudo vazio (de 1 a 7 perguntas por demanda, contra 126 em `feature`).
- Nenhum nó cita uma ferramenta concreta (`ferramentas`: 0). Só 45 nós têm categoria de ferramenta e 53 têm técnica. Entradas e saídas de artefato existem em 171 e 150 nós, mas as 9 demandas novas têm 2 a 9 nós com entrada.
- Só `feature` tem nós públicos (20); as 11 demandas restantes estão em rascunho.
- Perguntas-chave: são 244 no total, 188 com `responde_com` (técnica que ajuda a responder) e 214 com `registra_em` (artefato onde a resposta fica). 79 das 101 tarefas têm ao menos uma pergunta ligada, mas `feature` concentra 126 delas; as 9 demandas novas têm de 1 a 7 perguntas cada (33 tarefas, 26 perguntas, quase uma por tarefa), e só 145 dos 403 playbooks listam `perguntas_chave`. `seguranca` tem 5 de 8 tarefas com pergunta e `bug` 12 de 22.
- Objetivo: todas as 243 tarefas têm `resumo` no playbook, mas o resumo mistura objetivo, contexto e aviso; não há um campo ou uma convenção que diga "o objetivo desta tarefa é X, e ela terminou quando responde Y".
- Subtarefas: as 3 demandas calibradas têm 175 subtarefas (todas com `papel` e saída, 140 com entrada, 145 com categoria de ferramenta e 115 com técnica); as 9 demandas novas têm 33 tarefas e **nenhuma subtarefa**, com `papel` só no nível da tarefa.
- Gates (nós `bifurcacao`): 40 no total, todos com `papel`, mas só 20 com `apoio`, 17 com `consultado` e 11 com saída. `documentacao`, `infraestrutura`, `migracao` e `teste_qa` não têm nenhum gate; `chore`, `descontinuacao` e `divida_tecnica` têm um cada.
- RACI: `consultado` aparece em 5 das 33 tarefas das demandas novas e `informado` em 1; nas calibradas o RACI vive nas subtarefas.
- 75 casos de uso: 47 sem `funcionalidadesNecessarias` (27 funcionalidades distintas no total, 8 usadas uma vez) e 15 sem categorias. 32 casos são nomeados por setor e porte (`industria_media_empresa`), o que mistura dois eixos num mesmo tipo: o que se quer fazer e para quem.

## Requirements

### Requirement 1: Medir e publicar o estado dos fluxos
1. THE comando `npm run relatorio:fluxos` SHALL listar, por demanda, nós, tarefas, perguntas, playbooks com cada campo preenchido, nós com entrada, saída, técnica, categoria de ferramenta e ferramenta concreta, e nós públicos.
2. THE relatório SHALL ser a prova de fechamento de cada frente (antes e depois no PR).

### Requirement 2: Playbooks e perguntas completos nas 12 demandas (Frente A)
1. WHEN uma demanda for fechada, ENTÃO todo nó de tarefa SHALL ter objetivo e resumo, "fazer" e "evitar", e perguntas-chave nos termos do Requirement 2A.
2. THE texto SHALL seguir o molde das demandas calibradas (`feature`, `bug`, `incidente`) e as regras do repositório (português, sem travessões, sem emojis, agnóstico no abstrato).
3. THE demanda SHALL continuar `publico: false` até a revisão humana registrada em `docs/reviews/`.

### Requirement 3: Tarefa, artefato, técnica e ferramenta ligados (Frente B)
1. THE tarefa e a subtarefa SHALL declarar o que consomem e o que produzem (artefato) e quais técnicas aplicam; quando o artefato existe no catálogo, a referência SHALL ser por id; artefato novo SHALL nascer no catálogo de artefatos com `tipo` e `subtipo`.
2. THE tarefa SHALL apontar categorias de ferramenta; as ferramentas concretas SHALL vir pelas categorias e pelos casos de uso, nunca por lista copiada no nó (uma nota, um tipo).
3. WHEN um artefato for produzido por uma tarefa e não for consumido por nenhuma, ou consumido sem ser produzido, o `validate` SHALL avisar (rastreabilidade quebrada), sem bloquear no começo.
4. A página da tarefa SHALL mostrar a cadeia entrada, técnica, ferramenta e saída a partir desses elos.

### Requirement 2A: Objetivo e perguntas-chave por tarefa (Frente A)
1. THE tarefa SHALL ter um objetivo em uma frase, no começo do `resumo` do playbook ("Objetivo: ..."), dizendo o resultado que ela entrega e para quem; a pergunta de abertura SHALL ser derivada dele.
2. THE tarefa SHALL ter de 2 a 5 perguntas-chave, que, respondidas, mostram que o objetivo foi cumprido; a tarefa que faz menos de 2 perguntas SHALL ser revista (talvez seja subtarefa) e a que faz mais de 5 SHALL ser dividida.
3. EACH pergunta SHALL ser fechada o bastante para ter resposta (sim, não, valor ou escolha), SHALL apontar `registra_em` (o artefato onde a resposta fica) e, quando houver técnica que ajuda, `responde_com`; o `registra_em` SHALL ser saída da tarefa ou da subtarefa que a faz.
4. THE perguntas SHALL cobrir o RACI da tarefa: quem responde (`papel`), quem é consultado e o que é preciso saber antes de aprovar, quando houver gate.
5. THE gate SHALL ter a pergunta de decisão como `condicao`, com os ramos respondendo a ela, e perguntas de apoio sobre a evidência que ele consulta.
6. THE `playbook` SHALL listar as `perguntas_chave` da tarefa, e `npm run relatorio:fluxos` SHALL contar tarefas sem objetivo, com menos de 2 ou mais de 5 perguntas e perguntas sem `registra_em`.

### Requirement 3A: Subtarefas e RACI completos (Frente B)
1. WHEN uma demanda for fechada, ENTÃO toda tarefa SHALL ter subtarefas, e toda subtarefa SHALL declarar `papel` (responsável), as entradas e saídas de artefato e as categorias de ferramenta possíveis (ou `sem_ferramenta` com o motivo).
2. THE subtarefa SHALL ser a menor unidade que um papel executa em uma sentada; a tarefa que couber em uma só fica sem subtarefa extra, para não inflar.
3. THE RACI SHALL seguir `docs/content-contract.md`: `papel` (R), `apoio`, `consultado`, `informado` (vindo das comunicações, sem outra letra no mesmo item) e `aprova` só em gate de qualidade; os avisos `SEM_PAPEL`, `RACI_CONFLITO`, `APROVA_FORA_DE_GATEWAY` e `APROVA_REDUNDANTE` SHALL ficar zerados nas demandas fechadas.
4. THE categorias de ferramenta da subtarefa SHALL ser as que o catálogo realmente tem; WHEN faltar categoria para uma tarefa real, o gap SHALL ser registrado para a spec `expandir-catalogo-ferramentas`, e a ferramenta concreta nunca entra no nó.

### Requirement 3B: Gates que faltam (Frente B)
1. THE revisão SHALL procurar, em cada demanda, decisões que o fluxo hoje assume sem gate: aprovação de escopo, prontidão (DoR), qualidade e segurança antes de entregar, janela crítica, rollback e orçamento.
2. EACH gate novo SHALL ter pergunta clara, `papel` que decide, `apoio` e `consultado`, entradas (a evidência que a decisão consulta), saída quando o resultado vira artefato, `aprova` quando for gate de qualidade e o que acontece em cada ramo (inclusive o retorno).
3. THE proposta de gate SHALL ser uma tabela (demanda, onde entra, pergunta, papéis, evidência, ramos, motivo) aprovada pelo dono antes de entrar no YAML, porque gate muda o fluxo.
4. THE demandas sem gate (`documentacao`, `infraestrutura`, `migracao`, `teste_qa`) SHALL ser avaliadas primeiro, e a conclusão "não precisa de gate" SHALL ser registrada com motivo.

### Requirement 4: Casos de uso reclassificados (Frente C)
1. THE caso de uso SHALL descrever o que se quer fazer; setor e porte SHALL ser atributos (`segmentos`, `porte`), não parte do nome nem do id.
2. THE reclassificação SHALL ser proposta em tabela (id atual, id e nome propostos, destino, motivo) e aprovada antes de mover; ids mudam só com redirecionamento no `ids.lock.json`.
3. THE caso de uso SHALL ter funcionalidades necessárias e categorias; os 47 sem funcionalidade e os 15 sem categoria SHALL ser tratados um a um.
4. THE funcionalidades SHALL ser revisadas como conjunto: nomes duplicados ou muito próximos fundidos, as usadas uma vez avaliadas (manter, fundir ou promover), e cada uma com definição.

### Requirement 5: Ordem e controle
1. THE trabalho SHALL entrar em PRs pequenos, uma demanda ou um grupo de casos por vez, com o relatório antes e depois e `npm run validate` e `npm test` verdes.
2. THE dono SHALL aprovar o molde da primeira demanda de cada tipo de enriquecimento e a tabela de reclassificação antes do restante, porque o texto e a classificação são editoriais.

## Fora de escopo
- Preços: seguem no ponto atual; a rotina semanal continua rodando.
- Novas demandas além das 12 e novas ferramentas no catálogo (spec `expandir-catalogo-ferramentas`).
