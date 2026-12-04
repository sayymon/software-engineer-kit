# Fluxos de demanda e casos de uso enriquecidos

Estado: concluída em 2026-12-04 (PRs #114 a #145), aprovada pelo dono (objetivo no `resumo`, sem campo novo). Substitui o escopo de `conteudo-das-demandas` (as 9 demandas novas passam a ser a Frente A daqui) e entra no lugar do esforço de cobertura de preços, congelada em 76,0% por decisão do dono em 2026-12-03.

## Contexto

O dono pediu mudar o foco dos preços para o que mais enriquece o kit: os fluxos de demanda, a relação entre tarefa, artefato e ferramenta, e a reclassificação e revisão dos casos de uso e das funcionalidades. A medição de 2026-12-03 mostra:

- Linha de base medida por `npm run relatorio:fluxos` em 2026-12-03 (tabelas completas em `linha-de-base.md`): 12 demandas mais o grupo `comum` (raias compartilhadas), com 544 nós, **151 tarefas** (101 nas demandas e 50 no `comum`) e 70 gates. Todas as tarefas têm `resumo`, mas só 73 têm "fazer" e 85 têm "evitar". `seguranca`, `spike`, `chore`, `divida_tecnica`, `infraestrutura`, `teste_qa`, `documentacao`, `migracao` e `descontinuacao` têm 0 tarefas com "fazer", e quase todas têm 0 com "evitar".
- Nenhum nó cita uma ferramenta concreta, por desenho (D4). Das 151 tarefas, 138 têm categoria de ferramenta, 142 têm técnica e 136 têm entrada de artefato (somando a tarefa e as subtarefas); os buracos estão nas 9 demandas novas, que têm de 0 a 7 tarefas com entrada.
- Tarefas públicas: 70 (as 20 da `feature` e as 50 do `comum`); as outras 11 demandas estão em rascunho.
- Perguntas-chave: são 244 no total, 188 com `responde_com` (técnica que ajuda a responder) e 214 com `registra_em` (artefato onde a resposta fica). Ligadas às tarefas (direto ou pela subtarefa) são 227, e **84 das 151 tarefas ficam fora da faixa de 2 a 5**: 30 sem nenhuma pergunta, 53 com uma só e 1 com mais de 5. As 9 demandas novas têm 31 perguntas para 33 tarefas. Há 5 perguntas sem `registra_em` e 2 cujo `registra_em` não é saída da tarefa.
- Objetivo: as 151 tarefas têm `resumo` no playbook e **nenhuma começa com "Objetivo:"**; o resumo mistura objetivo, contexto e aviso, e não há convenção que diga "o objetivo desta tarefa é X, e ela terminou quando responde Y".
- Subtarefas: são 293, em 111 das 151 tarefas. As 3 demandas calibradas e o `comum` as têm quase todas (a `feature` 68, a `bug` 51, o `incidente` 56, o `comum` 118); as 9 demandas novas têm 33 tarefas e **nenhuma subtarefa**, com `papel` só no nível da tarefa.
- Gates (nós `bifurcacao`): 70 (40 nas demandas e 30 no `comum`), todos com `papel`; 34 com `apoio`, 25 com `consultado`, 67 com entrada, 11 com saída e 14 com `aprova`. `documentacao`, `infraestrutura`, `migracao` e `teste_qa` não têm nenhum gate; `chore`, `descontinuacao` e `divida_tecnica` têm um cada.
- RACI das tarefas: `papel` em 151, `apoio` em 123, `consultado` em 10 e `informado` em 2; nas demandas novas o RACI vive no nível da tarefa e `consultado` aparece em 5 das 33.
- 75 casos de uso: 47 sem `funcionalidadesNecessarias` (27 funcionalidades distintas no total, 8 usadas uma vez) e 15 sem categorias. 32 casos são nomeados por setor e porte (`industria_media_empresa`), o que mistura dois eixos num mesmo tipo: o que se quer fazer e para quem.

## Requirements

### Requirement 1: Medir e publicar o estado dos fluxos
1. THE comando `npm run relatorio:fluxos` SHALL listar, por demanda, nós, tarefas, perguntas, playbooks com cada campo preenchido, nós com entrada, saída, técnica, categoria de ferramenta e ferramenta concreta, e nós públicos.
2. THE relatório SHALL ser a prova de fechamento de cada frente (antes e depois no PR).

### Requirement 2: Playbooks e perguntas completos nas 12 demandas (Frente A)
1. WHEN uma demanda for fechada, ENTÃO todo nó de tarefa SHALL ter objetivo e resumo, "fazer" e "evitar", e perguntas-chave nos termos do Requirement 2A.
2. THE texto SHALL seguir o molde das demandas calibradas (`feature`, `bug`, `incidente`) e as regras do repositório (português, sem travessões, sem emojis, agnóstico no abstrato).
3. THE demanda SHALL continuar `publico: false` até a revisão humana registrada em `docs/registros/reviews/`.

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
3. THE RACI SHALL seguir `docs/arquitetura/contrato-de-conteudo.md`: `papel` (R), `apoio`, `consultado`, `informado` (vindo das comunicações, sem outra letra no mesmo item) e `aprova` só em gate de qualidade; os avisos `SEM_PAPEL`, `RACI_CONFLITO`, `APROVA_FORA_DE_GATEWAY` e `APROVA_REDUNDANTE` SHALL ficar zerados nas demandas fechadas.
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
