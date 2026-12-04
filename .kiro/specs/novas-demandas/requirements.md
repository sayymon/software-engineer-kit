# Novas demandas: apresentação, mentoria e proposta

Estado: rascunho em 2026-12-04, para revisão do dono. Nenhum conteúdo do guia foi escrito. Nasce da pergunta do dono sobre incluir no kit freelance, startup, consultoria, mentoria e apresentação de projeto ou tecnologia, depois de fechada a spec `fluxos-e-casos-de-uso` (as 12 demandas hoje têm o mesmo molde).

## Contexto

- O kit tem 12 demandas, todas do ciclo de quem constrói software dentro de uma empresa de produto: `feature`, `bug`, `incidente`, `chore`, `seguranca`, `spike`, `divida_tecnica`, `infraestrutura`, `teste_qa`, `documentacao`, `migracao` e `descontinuacao`. A ordem fica em `ordem_das_demandas` (`content/guide/comum.yaml`).
- Freelance, startup e consultoria não são demandas. São **contextos de atuação**: mudam quem decide, quem aprova e quanto processo cabe, mas as etapas de uma feature ou de um bug continuam as mesmas. Criar uma demanda "freelance" duplicaria os 12 fluxos.
- Já existe a variável `modelo_de_trabalho` (`produto_com_pm`, `plataforma`, `interno`, `squad_de_projeto`, `squad_de_problema`, `dados`, `sustentacao`), que descreve o time que atende a demanda. Ela cobre parte do assunto (`squad_de_projeto` se parece com consultoria), mas não diz quem acumula papéis nem se há cliente pagante.
- Três atividades do dia a dia de quem trabalha com software não cabem em nenhuma demanda atual e têm entrada, saída, artefatos e gates próprios: **apresentação** (de um projeto ou de uma tecnologia), **mentoria** e **proposta** (escopo, estimativa e preço de um serviço). O kit tem "construir, comprar ou assinar" (`com_dcs`, `com_frn`), que é a visão de quem compra; falta a de quem vende o serviço.
- Regras que valem: conteúdo abstrato é agnóstico (sem ferramenta, empresa ou versão); ferramenta entra por categoria (`cf_*`); um conceito, uma nota; novos papéis só com decisão do dono; trabalho novo segue spec primeiro.

## Requirements

### Requirement 1: Três demandas novas (Frente A)
1. THE guia SHALL ganhar as demandas `apresentacao`, `mentoria` e `proposta`, cada uma com raias, tarefas, subtarefas, gates, artefatos, playbooks e perguntas-chave no molde fechado pela spec `fluxos-e-casos-de-uso` (objetivo no `resumo`, 2 a 5 perguntas por tarefa com técnica e registro, "fazer" e "evitar", RACI, categorias de ferramenta).
2. THE demanda SHALL ser registrada em `ordem_das_demandas`, com `estrategia_de_branch` quando houver código ou documento versionado, e aparecer no site, na API estática e nos relatórios sem exceção de código.
3. THE tarefa SHALL declarar entradas e saídas de artefato; artefato novo SHALL nascer no catálogo com `tipo` e `subtipo`; o `npm run validate` SHALL passar sem lacuna de rastreabilidade.
4. THE conteúdo SHALL ser agnóstico: nenhuma ferramenta, empresa ou versão nas notas abstratas; a ferramenta vem pelas categorias.

### Requirement 2: Contextos de atuação como variante, não como demanda (Frente B)
1. THE kit SHALL tratar freelance, startup e consultoria como contexto de atuação, sem criar uma demanda por contexto.
2. THE contexto SHALL ser descrito em uma variável do guia (proposta: `contexto_de_atuacao`), com a diferença que ele faz: quem acumula papéis, quem aprova, se há cliente pagante e quanto processo cabe.
3. WHEN um gate depende do contexto (por exemplo, quem aprova o escopo), THE gate SHALL ler a variável em vez de ganhar um ramo por contexto.
4. THE jornadas SHALL poder se apoiar no contexto (por exemplo, "primeiro projeto como freelance"), reaproveitando as demandas existentes.

### Requirement 3: Papéis (Frente B)
1. THE demanda `mentoria` SHALL descrever quem orienta e quem é orientado; a decisão entre criar os papéis `mentor` e `mentorado` ou usar os existentes é do dono (ver D5 do design).
2. THE papel novo, se criado, SHALL seguir o molde de `papeis.yaml` (responsabilidades, `atuacao_de_agente`), e o RACI das tarefas SHALL passar sem `SEM_PAPEL`, `RACI_CONFLITO` ou `APROVA_FORA_DE_GATEWAY`.

### Requirement 4: Ordem e controle
1. THE trabalho SHALL entrar em PRs pequenos, uma demanda por vez, com `npm run validate`, `npm test` e `npm run relatorio:fluxos` verdes, e os resultados esperados regerados por `npm run guide:expected`.
2. THE gates novos SHALL entrar por tabela aprovada pelo dono antes do YAML, como na spec anterior.
3. THE texto editorial SHALL sair como rascunho; quem aprova é o dono.
