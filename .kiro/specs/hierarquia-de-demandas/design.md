# Design: hierarquia de demandas

## Decisões do dono (2026-12-05)

| # | Decisão |
|---|---|
| P1 | Opção C: `tipo: orquestra` em `ligacoes`, no nó do pai, com `espera` (os retornos da filha que o pai trata). A filha não muda; filhas e pais são calculados |
| P2 | Opção A, a recomendação do rascunho (não foi perguntada em separado): campo `nivel` na demanda, padrão `execucao`. O dono pode revê-la na revisão do PR |
| P3 | Opção B: o programa orquestra projetos e demandas de execução; o projeto orquestra só demandas de execução; nenhum ciclo |
| P4 | Opção A: chips com link no cabeçalho, ligação no nó e grupos "Demandas" e "Projeto e programa" no seletor e na home (em 2026-12-07 o dono desfez a separação nos chips; o seletor continua separado) |
| P5 | Opção B: o modelo entra junto com a demanda `projeto`, num PR só, testado pelos dados reais (e por casos de validação no `tests/guide`) |

## Perguntas que estavam abertas

Cada pergunta traz as opções, o que cada uma custa e a recomendação do rascunho.

### P1. Onde mora a ligação de pai para filha

| Opção | Como fica | Prós | Contras |
|---|---|---|---|
| A. A filha declara `pertence_a: [projeto]` | Cada demanda de execução lista as orquestradoras de que pode ser parte | Lê-se na própria filha | Muda as 15 demandas; a filha passa a conhecer o pai; não diz em que ponto do projeto ela entra |
| B. A orquestradora declara `orquestra: [feature, bug, ...]` no topo | Lista simples no cabeçalho do projeto | Simples de validar e de mostrar | Não diz em que nó a filha entra nem o que volta dela |
| C. Novo `tipo: orquestra` em `ligacoes`, no nó do pai (recomendada) | O nó da raia de execução do projeto ganha `ligacoes: [{demanda_destino: feature, para: feat_orq_s0, tipo: orquestra, espera: [feature_validada, fora_dos_objetivos, precisa_de_spike]}]` | Reaproveita o mecanismo de hoje (schema, validação, grafo e modal já leem `ligacoes`); diz onde a filha entra e o que volta; a filha não muda | Lista de filhas no topo vira um cálculo, não um campo |

Recomendação: C. O pai declara, como a empresa declara o cargo na spec `cargos-e-carreira`; a lista de filhas e a de pais possíveis saem do cálculo. O campo `espera` lista os retornos da filha que o pai trata; a validação confere que eles existem nos fins da orquestradora da filha.

### P2. Nível da demanda

| Opção | Como fica |
|---|---|
| A. Campo `nivel: execucao \| projeto \| programa` na demanda, padrão `execucao` (recomendada) | Explícito, barato de validar, permite agrupar no seletor |
| B. Nível calculado: quem tem ligação `orquestra` é orquestradora | Sem campo novo, mas não distingue projeto de programa |

Recomendação: A, com a regra de que só `projeto` e `programa` podem ter ligação `orquestra`.

### P3. O que o programa pode orquestrar

| Opção | Alvo permitido |
|---|---|
| A. Só projetos | Mais rígido; o programa que quer uma apresentação precisa de um projeto em volta |
| B. Projetos e algumas demandas de execução, como `apresentacao` e as candidatas de estrutura (recomendada) | Segue a tabela aprovada em `novas-demandas`, em que o programa chama `apresentacao`, `formacao_de_time` e `criacao_de_unidade` |

Recomendação: B. Regra: o programa orquestra projetos e demandas de execução; o projeto orquestra só demandas de execução; nenhum ciclo.

### P4. Como o site mostra a hierarquia

| Opção | O que muda |
|---|---|
| A. Chips com link (recomendada) | Cabeçalho do projeto: "Orquestra: feature, bug, ..."; cabeçalho da feature: "Pode fazer parte de: projeto"; no diagrama, o nó com `orquestra` mostra a filha como as ligações de hoje; o seletor e a home ganham dois grupos, "Demandas" e "Projeto e programa" |
| B. A e um mapa da hierarquia (programa, projetos, demandas) numa página própria | Mais visual; pede desenho novo |
| C. Diagrama aninhado | Abre a filha dentro do pai; caro e fora do escopo |

Recomendação: A agora; B fica como candidata depois que `projeto` e `programa` existirem.

### P5. Ordem de entrega

| Opção | PRs |
|---|---|
| A. Modelo primeiro (recomendada) | PR1: `nivel`, `tipo: orquestra` com `espera`, validação, API e testes com uma demanda de teste (fixture); PR2: `projeto` com o site (chips e grupos); PR3: `programa` |
| B. Tudo junto com o projeto | Um PR grande, com o modelo testado só por dados reais |

Recomendação: A. O PR1 não muda o site nem as demandas reais; o PR2 é o primeiro que o usuário vê.

## Modelo proposto (com as recomendações)

```yaml
# content/guide/demandas/projeto.yaml (tarefa 9 de novas-demandas)
demandas:
  - id: projeto
    nivel: projeto
    ...
decisoes:
  - id: prj_exe_t1
    raia: prj_exe
    tipo: tarefa
    rotulo: "Acionar e acompanhar as demandas do marco"
    ligacoes:
    - demanda_destino: feature
      para: feat_orq_s0
      tipo: orquestra
      espera: [feature_validada, fora_dos_objetivos, precisa_de_spike]
      condicao: "o marco pede uma funcionalidade nova"
      rotulo: "Projeto orquestra feature"
```

- Schema do guia: `Demanda.nivel` (enum, opcional) e `Ligacao.tipo` ganha `orquestra`, com `espera` (lista de retornos) só quando `tipo: orquestra`.
- Validação (`lib/flows/guide/validate`): nível de quem orquestra; alvo permitido pelo nível; `espera` existe nos fins da orquestradora da filha; sem ciclo; `para` é o início da orquestradora da filha.
- Cálculo: `filhas(demanda)` e `pais(demanda)` em `lib/flows`, usados pela API e pelo site.
- API: `flow.v1` ganha `nivel`, `filhas` e `pais` (aditivo); `flow-graph.v1` aceita `tipo: orquestra` nas ligações dos nós.
- Site: chips no cabeçalho, ligação no nó como as de hoje, grupos no seletor e na home.

## Riscos

- A palavra "orquestradora" já existe na raia (`orquestradora: true`, a raia que chama as outras dentro de uma demanda). Mitigação: no texto do site, "demanda orquestradora" vira "projeto e programa", e o campo da demanda se chama `nivel`, não `orquestradora`.
- `tests/guide/expected` muda a cada demanda nova. Mitigação: `npm run guide:expected` em cada PR, como hoje.
- O seletor com grupos mexe em testes de browser que contam as demandas. Mitigação: as contagens passam a ser por grupo no PR2.
