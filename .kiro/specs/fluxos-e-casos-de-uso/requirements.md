# Fluxos de demanda e casos de uso enriquecidos

Estado: rascunho em 2026-12-03, a revisar com o dono. Substitui o escopo de `conteudo-das-demandas` (as 9 demandas novas passam a ser a Frente A daqui) e entra no lugar do esforço de cobertura de preços, congelada em 76,0% por decisão do dono em 2026-12-03.

## Contexto

O dono pediu mudar o foco dos preços para o que mais enriquece o kit: os fluxos de demanda, a relação entre tarefa, artefato e ferramenta, e a reclassificação e revisão dos casos de uso e das funcionalidades. A medição de 2026-12-03 mostra:

- 12 demandas, 403 nós, 101 tarefas e 102 chamadas. Das 243 tarefas dos playbooks, todas têm resumo e exemplo, mas só 155 têm "fazer" e 93 têm "evitar". `seguranca` e `spike` têm 0 playbooks com "fazer"; `chore`, `descontinuacao`, `infraestrutura`, `migracao`, `teste_qa` e `documentacao` têm quase tudo vazio (de 1 a 7 perguntas por demanda, contra 126 em `feature`).
- Nenhum nó cita uma ferramenta concreta (`ferramentas`: 0). Só 45 nós têm categoria de ferramenta e 53 têm técnica. Entradas e saídas de artefato existem em 171 e 150 nós, mas as 9 demandas novas têm 2 a 9 nós com entrada.
- Só `feature` tem nós públicos (20); as 11 demandas restantes estão em rascunho.
- 75 casos de uso: 47 sem `funcionalidadesNecessarias` (27 funcionalidades distintas no total, 8 usadas uma vez) e 15 sem categorias. 32 casos são nomeados por setor e porte (`industria_media_empresa`), o que mistura dois eixos num mesmo tipo: o que se quer fazer e para quem.

## Requirements

### Requirement 1: Medir e publicar o estado dos fluxos
1. THE comando `npm run relatorio:fluxos` SHALL listar, por demanda, nós, tarefas, perguntas, playbooks com cada campo preenchido, nós com entrada, saída, técnica, categoria de ferramenta e ferramenta concreta, e nós públicos.
2. THE relatório SHALL ser a prova de fechamento de cada frente (antes e depois no PR).

### Requirement 2: Playbooks e perguntas completos nas 12 demandas (Frente A)
1. WHEN uma demanda for fechada, ENTÃO todo nó de tarefa SHALL ter resumo, "fazer" e "evitar", e toda raia SHALL ter ao menos uma pergunta-chave.
2. THE texto SHALL seguir o molde das demandas calibradas (`feature`, `bug`, `incidente`) e as regras do repositório (português, sem travessões, sem emojis, agnóstico no abstrato).
3. THE demanda SHALL continuar `publico: false` até a revisão humana registrada em `docs/reviews/`.

### Requirement 3: Tarefa, artefato, técnica e ferramenta ligados (Frente B)
1. THE tarefa SHALL declarar o que consome e o que produz (artefato) e quais técnicas aplica; quando o artefato existe no catálogo, a referência SHALL ser por id.
2. THE tarefa SHALL apontar categorias de ferramenta; as ferramentas concretas SHALL vir pelas categorias e pelos casos de uso, nunca por lista copiada no nó (uma nota, um tipo).
3. WHEN um artefato for produzido por uma tarefa e não for consumido por nenhuma, ou consumido sem ser produzido, o `validate` SHALL avisar (rastreabilidade quebrada), sem bloquear no começo.
4. A página da tarefa SHALL mostrar a cadeia entrada, técnica, ferramenta e saída a partir desses elos.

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
