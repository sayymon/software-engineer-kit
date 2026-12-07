# Hierarquia de demandas: demanda, projeto e programa

Estado: concluída em 2026-12-07 (PRs #162 a #164), com as decisões do dono (P1 a P5 no design): ligação `orquestra` no nó do pai, programa orquestra projetos e algumas demandas de execução, chips com link no site e entrega junto com a demanda `projeto`. Nasce da tarefa 8 da spec `novas-demandas` (R3C.4); as demandas `projeto` e `programa` (tarefa 9 de lá) já usam o modelo. Ficam fora: o mapa da hierarquia numa página própria (P4, opção B) e o diagrama aninhado, ambos com decisão do dono.

## Contexto

- O guia descreve processos, não casos reais: cada demanda (`content/guide/demandas/<id>.yaml`) é um fluxo modelo com raias, tarefas e gates. O kit não acompanha projetos de verdade.
- Hoje uma demanda se liga a outra de dois jeitos:
  - `ligacoes` num nó de fim (ou de tarefa), com `tipo: aciona` (o fluxo de origem dispara o de destino, 18 usos) ou `tipo: alimenta` (a saída de um vira entrada do outro, 1 uso). Exemplo: a apresentação termina e aciona `feature`, `spike` ou `documentacao`.
  - `chamada`, que só liga raias da mesma demanda ou da biblioteca `comum`; entre demandas a regra manda usar `ligacoes` (`lib/flows/guide/validate/rules.ts`).
- Nenhuma das duas diz que uma demanda é parte de outra. `aciona` é entre pares: a apresentação não "contém" a feature que ela gerou.
- A spec `novas-demandas` aprovou `projeto` e `programa` como demandas orquestradoras (R3C): elas não executam trabalho, acompanham as demandas filhas. O projeto chama `proposta`, `spike`, `feature`, `bug`, `chore`, `infraestrutura`, `seguranca`, `teste_qa`, `documentacao`, `migracao`, `descontinuacao` e as candidatas `formacao_de_time` e `sustentacao_de_produto`; o programa chama `apresentacao`, `projeto`, `formacao_de_time` e `criacao_de_unidade`.
- A ligação aparece em quatro lugares que esta spec precisa manter coerentes: o schema do guia (`schema/flows.schema.json` e `lib/flows/schema/guide.ts`), a validação, a API (`schema/api/flow.v1.json` e `flow-graph.v1.json`) e o site (página da demanda, modal da tarefa, seletor e home).

## Glossário

- **Demanda de execução**: a que faz trabalho (feature, bug, incidente, proposta, mentoria e as demais de hoje).
- **Demanda orquestradora**: a que não executa trabalho e acompanha demandas filhas (`projeto`, `programa`).
- **Nível da demanda**: execução, projeto ou programa.
- **Pai e filha**: a demanda orquestradora é pai das demandas que ela orquestra; uma demanda pode ter mais de um pai possível (uma feature pode ser parte de um projeto ou correr solta).

## Requirements

### Requirement 1: Nível da demanda
**User Story:** Como pessoa que lê o guia, quero saber se uma demanda executa trabalho ou organiza outras, para entender o lugar dela no processo.

1. THE demanda SHALL declarar o nível: execução (padrão, quando omitido), projeto ou programa.
2. THE demanda de execução SHALL continuar como está hoje: nenhuma das 15 demandas atuais precisa mudar para esta spec entrar.

### Requirement 2: Ligação de pai para filha
**User Story:** Como pessoa que lê um projeto, quero ver em que ponto ele aciona cada demanda filha e o que espera de volta.

1. THE modelo SHALL representar que uma demanda orquestradora orquestra uma demanda filha, no nó em que isso acontece (por exemplo, a raia de execução do projeto aciona `feature`).
2. THE ligação SHALL dizer o que a orquestradora espera de volta da filha (os retornos dela, como `feature_validada` ou `precisa_de_spike`), sem que a filha precise mudar.
3. THE relação inversa (de quais orquestradoras uma demanda pode ser filha) SHALL ser calculada, não declarada à mão.

### Requirement 3: Regras de validação
**User Story:** Como mantenedor, quero que o `npm run validate` recuse uma hierarquia que não faz sentido.

1. THE validação SHALL recusar uma demanda de execução que orquestra outra.
2. THE validação SHALL recusar um ciclo de orquestração (um projeto que, por algum caminho, orquestra a si mesmo).
3. THE validação SHALL limitar o alvo pelo nível: um projeto orquestra demandas de execução; um programa orquestra projetos e, quando o design permitir, demandas de execução (P3).
4. THE ligação `aciona` entre pares SHALL continuar valendo como hoje (por exemplo, `bug` aciona `incidente`).

### Requirement 4: API
**User Story:** Como consumidor da API do kit (site, servidor MCP), quero ler a hierarquia sem reconstruí-la.

1. THE API de fluxo SHALL expor, por demanda, o nível, as filhas que ela orquestra e os pais possíveis, como mudança aditiva do contrato.
2. THE contrato SHALL ser validado por `schema/api` no `npm run smoke`, como hoje.

### Requirement 5: Site
**User Story:** Como pessoa que navega no site, quero ir do projeto às demandas filhas e da demanda ao projeto que pode contê-la.

1. THE página da demanda orquestradora SHALL mostrar as demandas filhas, com link, no nó que as orquestra e no cabeçalho.
2. THE página da demanda de execução SHALL mostrar de quais orquestradoras ela pode fazer parte.
3. THE seletor de demanda SHALL separar as demandas de execução das orquestradoras (P4). Os chips da home e da página de Fluxos SHALL listar todas em um único grupo "Demandas" (decisão do dono em 2026-12-07, que substitui a separação nos chips).

### Requirement 6: Qualidade e entrega
1. THE entrega SHALL manter `npm run validate`, `npm test`, `npm run test:browser`, `npm run smoke` e `npm run guide:expected` verdes, com testes novos na área `fluxos`.
2. THE entrega SHALL vir num PR só com a demanda `projeto` (P5, decisão do dono); a demanda `programa` vem depois, no mesmo modelo.

## Fora de escopo

- Acompanhar projetos reais (instâncias): o kit descreve o processo; quem quiser registrar um projeto concreto usa a própria ferramenta de gestão.
- As demandas `projeto` e `programa` em si: entram na tarefa 9 da spec `novas-demandas`, usando este modelo.
- As candidatas `formacao_de_time`, `criacao_de_unidade` e `sustentacao_de_produto`.
- Diagrama aninhado (abrir a filha dentro do diagrama do pai): fica para depois, com decisão do dono.
