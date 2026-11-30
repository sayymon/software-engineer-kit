# Design: página de demanda, raias e mapa da tarefa

## Peças existentes

- `site/src/render/flow.ts` monta a página (cabeçalho, figura do diagrama, texto acessível); `site/src/flow-app/` é a ilha (abas de raia, Mermaid, zoom, modal).
- `site/src/render/api.ts` publica `api/flows/<demanda>.json`: nós com RACI, entradas, saídas, técnicas, categorias e subtarefas; perguntas com `respondeCom` e `registraEm`; playbooks.
- `lib/flow-mermaid` gera o fluxograma por vista (visão geral, raia, completo).
- O Mermaid 12.4.0 inteiro é publicado em `vendor/mermaid-esm` e carregado por chunk sob demanda.

## Fase 1: palco e raias

- `Base.astro`: a demanda passa a usar o palco `demanda` (cabeçalho `palco-topo`). Sem o circuito em WebGL de `PalcoDeFundo`: a página já desenha o maior diagrama do site, e o laço de animação disputava CPU com o Mermaid (a área `fluxos` dos testes foi de 3 para 41 minutos). O fundo é uma grade estática em CSS. O diagrama fica num quadro claro dentro do palco: as faixas das raias têm fundo claro e texto preto definidos no gerador (e fixados pelos goldens de `tests/mermaid-parity`), e o tema escuro do Mermaid apagaria as setas.
- Controles da ilha (seletor de demanda, abas, zoom, tela expandida) recebem os estilos do Catálogo em `stage.css`, no escopo `body.palco-demanda`.
- `lib/flow-mermaid`: o rótulo do nó deixa de levar o id. O id continua em `data-id` (os testes de navegador o usam).
- Resumo da raia: acima do diagrama de cada aba, a responsabilidade da raia, os papéis (R, A, C) somados dos nós e as entradas e saídas que cruzam a fronteira da raia. Calculado em `lib/flow-graph` e publicado na API (`raias[].resumo`).

## Fase 2: mapa da tarefa

- API: subtarefas passam a levar `rotulo`, `porque`, `quando` (texto de `descreverCondicao`), `semFerramenta`; cada categoria de ferramenta leva até 3 ferramentas do Catálogo (`ferramentas: [{nome, url}]`, ordem do Catálogo por relevância editorial, sem inventar).
- Modal: novo bloco "Mapa da tarefa" logo após o resumo, em tabela: pergunta | técnicas | registra em | ferramentas. As ferramentas da linha são as categorias das subtarefas que usam aquelas técnicas; sem elo, a célula diz "não mapeado". Abaixo, as subtarefas como cartões (rótulo, quando, papel, técnicas, saídas, categorias). Os blocos soltos de técnicas e categorias saem do modal (ficam no mapa).

## Fase 3: diagramas a partir dos dados

- **Por papel** (`swimlane-beta`): em cada aba de raia, botão "Por papel". Faixas = papéis R dos nós da raia, na ordem do RACI; nós e arestas da raia. Gerado em `lib/flow-mermaid/papel.ts`.
- **Linha da demanda** (`timeline`): na visão geral, as raias na ordem da orquestração, cada uma com seus artefatos de saída. `lib/flow-mermaid/linha.ts`.

## Fase 4: diagramas a partir de conteúdo novo

Campos novos, validados por esquema, com fonte e "porquê" como o resto do guia:

- `demandas[].estrategia_de_branch`: lista de passos (`commit`, `branch`, `checkout`, `merge`, `tag`, com `rotulo`) e `porque`. Gera `gitGraph` na visão geral. Uma por demanda (12).
- `tarefa.diagrama`: um dos três:
  - `ishikawa`: `problema` e `categorias: [{nome, causas: []}]` — tarefas de causa raiz de bug e incidente.
  - `cynefin`: `itens: [{dominio, rotulo}]` com o que muda em cada domínio — tarefas que classificam o contexto.
  - `agentflow`: `agente` (papel), `passos: [{rotulo, forma: input|task|tool|decision}]` — tarefas com atuação de agente.
- O modal mostra o diagrama da tarefa abaixo do mapa. Geração em `lib/flow-mermaid/tarefa.ts`; rótulos com acento vão entre aspas.

## Fase 5: elos

- Check `elos-da-tarefa` em `tools/validate/checks/`: aviso, nunca falha. Conta por demanda: pergunta sem `responde_com`, sem `registra_em`, técnica de pergunta fora da tarefa e subtarefa sem `categorias_ferramenta` nem `sem_ferramenta`.
- Regra extra `tecnica-sem-ferramenta`: a técnica que responde a uma pergunta precisa estar num passo com categoria de ferramenta ou `sem_ferramenta`, senão a coluna "Ferramentas" do mapa ficaria vazia.
- Resultado da revisão (2026-11-29): 531 avisos zerados. 110 perguntas ganharam técnica e registro; 119 técnicas citadas por perguntas entraram nas tarefas (15 delas na subtarefa que as aplica); 258 passos ganharam categoria ou `sem_ferramenta`; a pergunta genérica "Qual artefato esta tarefa entrega?", copiada em vários playbooks das raias comuns, ficou só no de E2E. No mapa publicado, 0 das 511 linhas de pergunta mostram "não mapeado".
- Revisão demanda a demanda até zerar o aviso. Cada pergunta ganha técnica e artefato que a tarefa já usa (ou a técnica entra na subtarefa certa com `porque`); cada subtarefa ganha categoria ou `sem_ferramenta: true`. Categoria só quando existe no catálogo de categorias.

## Testes

Área `fluxos`: unitários para os geradores (`papel`, `linha`, `branch`, `tarefa`) e para o check; navegador para palco, rótulo sem id, resumo da raia, mapa da tarefa e os diagramas novos renderizando sem erro.
