# Novas demandas: proposta, apresentação, mentoria, projeto e programa

Estado: concluída em 2026-12-07 (demandas de proposta a criação de unidade, jornada de freelance e spec filha `categorias-de-gestao-e-pessoas`). Ativa desde 2026-12-05, quando o dono aprovou as candidatas `formacao_de_time`, `criacao_de_unidade` e `sustentacao_de_produto` e a tabela de gates de projeto e programa. Rascunho de 2026-12-04, revisado com o dono no mesmo dia (papéis mentor e mentorado aprovados, conceito de cargo, projeto e programa como demandas orquestradoras). Nenhum conteúdo do guia foi escrito. Nasce da pergunta do dono sobre incluir no kit freelance, startup, consultoria, mentoria e apresentação de projeto ou tecnologia, depois de fechada a spec `fluxos-e-casos-de-uso` (as 12 demandas hoje têm o mesmo molde).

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
2. THE contexto SHALL ser descrito pelas variáveis de contexto do fluxo da decisão D14 (`porte`, `ponto_de_partida`, `jurisdicao`, `estrutura_do_time`) e por `relacao_com_cliente`, com a diferença que fazem: quem acumula papéis, quem aprova, se há cliente pagante e quanto processo cabe. Freelance, startup e consultoria são combinações desses valores.
3. WHEN um gate depende do contexto (por exemplo, quem aprova o escopo), THE gate SHALL ler a variável em vez de ganhar um ramo por contexto.
4. THE jornadas SHALL poder se apoiar no contexto (por exemplo, "primeiro projeto como freelance"), reaproveitando as demandas existentes.

### Requirement 3: Papéis e cargos (Frente B)
1. THE kit SHALL criar os papéis `mentor` e `mentorado` (decisão do dono, opção A); a demanda `mentoria` SHALL usá-los.
2. THE papel novo SHALL seguir o molde de `papeis.yaml` (responsabilidades, `atuacao_de_agente`), e o RACI das tarefas SHALL passar sem `SEM_PAPEL`, `RACI_CONFLITO` ou `APROVA_FORA_DE_GATEWAY`.

3. THE kit SHALL ganhar o conceito de **cargo** (catálogo `cargos.yaml`): o que a pessoa é na empresa, com a lista dos papéis que ela pode exercer (por exemplo, um staff engineer ou um gerente de engenharia pode ser mentor).
4. THE cargo SHALL descrever pessoas e jornadas; SHALL NOT aparecer no RACI. O papel não referencia o cargo; só o cargo aponta para papéis. Os cargos SHALL ser genéricos (senioridade e trilha), sem a nomenclatura de uma empresa, para manter o conteúdo agnóstico.
5. THE cargo SHALL poder ser destino de uma jornada (por exemplo, `jornada_staff`).

### Requirement 3C: Projeto e programa como demandas orquestradoras (Frente C)
1. THE guia SHALL ganhar as demandas `projeto` e `programa`. Elas não executam trabalho: orquestram, chamando as demais demandas por `chamada`.
2. THE `projeto` SHALL cobrir iniciação (objetivo, escopo, orçamento), planejamento (marcos, riscos, dependências), execução (acompanhar as demandas filhas) e encerramento (balanço e lições); THE `programa` SHALL cobrir o objetivo de negócio, a escolha e a priorização de projetos, a coordenação de dependências entre eles e a medição do benefício.
3. THE projeto e o programa SHALL poder acionar praticamente todas as demais demandas mapeadas, incluindo criar um time ou squad, criar uma unidade organizacional (departamento, área, business unit) para cuidar dos projetos de um programa e sustentar um novo produto. As demandas que faltarem para isso (por exemplo, `formacao_de_time` e `sustentacao_de_produto`) SHALL ser listadas como candidatas para o dono aprovar, sem entrar sem aprovação.
4. THE modelo SHALL representar a hierarquia: uma demanda pode pertencer a um projeto, e um projeto a um programa. Este é o ponto novo de design (hoje uma demanda não pertence a outra).
5. THE papéis naturais SHALL ser o RTE, o gerente de engenharia, o PM e o tech lead; o engenheiro SHALL conhecer essas demandas para entender os processos e as responsabilidades de quem organiza o trabalho de engenharia.

### Requirement 4: Ordem e controle
1. THE trabalho SHALL entrar em PRs pequenos, uma demanda por vez, com `npm run validate`, `npm test` e `npm run relatorio:fluxos` verdes, e os resultados esperados regerados por `npm run guide:expected`.
2. THE gates novos SHALL entrar por tabela aprovada pelo dono antes do YAML, como na spec anterior.
3. THE texto editorial SHALL sair como rascunho; quem aprova é o dono.
