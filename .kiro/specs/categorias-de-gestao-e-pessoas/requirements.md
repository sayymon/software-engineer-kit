# Categorias de ferramenta de gestão e de pessoas

Estado: ativa desde 2026-12-07, com as decisões C1 a C4 do dono no design. Nasce da tarefa 11 da spec `novas-demandas` (D7): o dono aprovou as quatro famílias de categorias candidatas (apresentações e propostas, projeto e portfólio, pessoas e times, privacidade) e pediu uma spec própria, porque `expandir-catalogo-ferramentas` está concluída.
Estado: rascunho de 2026-12-07. Nasce da tarefa 11 da spec `novas-demandas` (D7): o dono aprovou as quatro famílias de categorias candidatas (apresentações e propostas, projeto e portfólio, pessoas e times, privacidade) e pediu uma spec própria, porque `expandir-catalogo-ferramentas` está concluída. Nenhum conteúdo foi escrito.

## Contexto

- Cada subtarefa do guia aponta para categorias de ferramenta do guia (`cf_*`, em `content/guide/catalogos/ferramentas.yaml`), e cada uma delas se liga a uma categoria do catálogo (`categoria_catalogo`, em `content/pt-BR/tools/categories/`). O nó nunca cita ferramenta concreta (D7).
- As demandas criadas depois da spec `novas-demandas` (proposta, apresentação, mentoria, projeto, programa, sustentação de produto, formação de time e criação de unidade) só encontram categorias genéricas: documentação, comunicação da equipe, base de conhecimento e rastreio de tarefas. Algumas subtarefas ficaram sem categoria (`sem_ferramenta: true`) porque a categoria certa não existe.
- Parte das categorias que faltam já existe no catálogo, sem categoria do guia apontando para ela: `assinatura_eletronica`, `gestao_projetos`, `aprendizado_cursos`, `rh_folha` e `crm`. Outra parte não existe em lugar nenhum: slides e apresentações, gestão de privacidade, recrutamento e engajamento do time.

## Requirements

### Requirement 1: Categorias do guia para o que já existe no catálogo
**User Story:** Como pessoa que segue uma demanda, quero ver no passo a categoria de ferramenta certa, para achar opções no catálogo sem procurar.

1. THE guia SHALL ganhar categorias `cf_*` ligadas às categorias do catálogo que já existem e que as demandas novas usam: assinatura eletrônica (proposta), gestão de projetos e portfólio (projeto e programa), cursos e trilhas (mentoria e jornadas), recrutamento dentro de RH (formação de time) e CRM (proposta).
2. THE subtarefas que hoje usam uma categoria genérica no lugar da específica SHALL passar a apontar a específica, sem perder a genérica quando as duas servem.

### Requirement 2: Categorias novas no catálogo
**User Story:** Como pessoa que monta o ferramental de um time, quero opções com preço para apresentar, proteger dados pessoais, recrutar e acompanhar o time.

1. THE catálogo SHALL ganhar as categorias que faltam: slides e apresentações, gestão de privacidade (inventário de dados, consentimento e notificação de incidente), recrutamento e seleção (se não couber em `rh_folha`) e engajamento do time (pesquisa de clima e 1:1).
2. Cada categoria nova SHALL nascer com ferramentas pesquisadas em fonte primária, plano de preço em `content/data/precos` ou motivo em `tools/precos/sem-plano.json`, como manda a regra do repositório.

### Requirement 3: Cobertura
1. THE subtarefas com `sem_ferramenta: true` SHALL ser revistas: as que dependem de uma das categorias novas passam a apontá-la; as que são raciocínio puro (escrever uma hipótese, dar feedback) continuam sem categoria.
2. THE `relatorio:fluxos` SHALL seguir sem lacuna na coluna de categorias de ferramenta.

## Fora de escopo

- Ferramentas de outras áreas que não aparecem nas demandas do guia.
- Mudar o modelo de categoria (`cf_*` e `categoria_catalogo`).
