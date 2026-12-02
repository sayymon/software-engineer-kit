# Requirements: página de demanda, raias e mapa da tarefa

## Objetivo

Dar à página de cada demanda (`/pt-BR/flows/<demanda>/`) o palco escuro do site, tornar a leitura das raias mais clara e mostrar, dentro de cada tarefa, como as perguntas-chave, as técnicas, os artefatos e as categorias de ferramenta se ligam. Usar os diagramas do Mermaid 12 onde eles explicam melhor que o fluxograma.

Estado: concluída em 2026-11-30 (PR #20, v2.1.0). Aprovada em 2026-11-29 com todos os diagramas do Requisito 4 e a revisão dos elos das 12 demandas.

## Diagnóstico (2026-11-29)

- A página de demanda é a única da Área Fluxos ainda no visual claro (`Base.astro` exclui `tipo: demanda` do palco).
- Os nós do diagrama mostram o id técnico (`feat_lev_t1`) acima do rótulo.
- O modal da tarefa lista perguntas, entradas, saídas, técnicas, categorias de ferramenta e papéis em blocos separados, sem dizer qual técnica responde qual pergunta, onde a resposta fica registrada ou que ferramenta apoia cada passo.
- Nos dados das 12 demandas (101 tarefas): de 137 perguntas-chave, 98 não têm `responde_com` (técnica) e 88 não têm `registra_em` (artefato); 19 apontam técnicas que a tarefa não usa; 127 das 153 técnicas usadas não respondem a nenhuma pergunta; 107 das 175 subtarefas não têm `categorias_ferramenta` nem `sem_ferramenta`.
- O Mermaid 12.4.0 publicado pelo site renderiza, além do fluxograma: `swimlane-beta`, `gitGraph`, `ishikawa-beta`, `cynefin-beta`, `timeline`, `kanban`, `mindmap`, `agentflow-beta`, `eventmodeling` e `sankey` (rótulos com acento entre aspas). Conferido no navegador com o build do site.

## Requisitos

### 1. Palco na página de demanda
- THE página de demanda SHALL usar o palco escuro (cabeçalho `palco-topo`, fundo estático de trilhas), com o diagrama num quadro claro que preserva as cores das raias.
- THE seletor de demanda, as abas de raia, o zoom e a tela expandida SHALL manter o comportamento e ganhar o visual dos controles do Catálogo.

### 2. Raias
- THE nó SHALL mostrar só o rótulo; o id fica no `data-id` e no painel da tarefa.
- THE aba de cada raia SHALL abrir com um resumo: objetivo, papéis (responsável, apoio, consultado), entradas e saídas da raia.

### 3. Mapa da tarefa
- THE painel da tarefa SHALL mostrar o mapa: para cada pergunta-chave, as técnicas que a respondem, os artefatos onde a resposta fica registrada e as categorias de ferramenta que apoiam essas técnicas (com até 3 ferramentas do Catálogo por categoria e o link para a categoria).
- THE subtarefas SHALL aparecer com a condição em que entram (`quando`), papel, técnicas, saídas e categorias de ferramenta.
- WHEN um elo está faltando nos dados THE mapa SHALL mostrar "não mapeado", nunca inventar a ligação.
- THE mapa SHALL ter versão em tabela acessível; o diagrama é complemento.

### 4. Diagramas novos
Todos entram nesta entrega:
- **Por papel** (`swimlane-beta`): quem faz cada passo da raia. Requisito 2.
- **Linha da demanda** (`timeline`): as raias em ordem, com os artefatos que cada uma entrega.
- **Estratégia de branch** (`gitGraph`): como o código anda em cada demanda (feature branch e PR, correção de bug, hotfix de incidente, migração com release). Pede conteúdo novo por demanda.
- **Causa raiz** (`ishikawa-beta`): modelo de espinha de peixe nas tarefas de causa raiz de bug e incidente.
- **Contexto** (`cynefin-beta`): onde a demanda cai, na tarefa que classifica o contexto (incerteza e complexidade).
- **Agente** (`agentflow-beta`): o fluxo de uma tarefa delegada a um agente de papel (entrada, passos, ferramentas, verificação).

### 5. Revisão dos elos
- THE `npm run validate` SHALL ganhar o check `elos-da-tarefa`, que avisa (sem falhar) pergunta sem técnica ou sem artefato, técnica de pergunta fora da tarefa e subtarefa sem categoria nem `sem_ferramenta`, com contagem por demanda.
- THE conteúdo SHALL ser revisado por demanda até o aviso zerar, cada ligação com o porquê, como o resto do guia.

### 7. Ajustes pedidos depois da primeira versão (2026-11-29)
- THE diagrama SHALL abrir ajustado à tela (o diagrama inteiro na largura do palco e na altura visível, entre 25% e 100%), com o botão "Ajustar" para voltar a esse zoom.
- THE legenda SHALL ficar só fora do diagrama (o gerador não desenha a dele).
- THE vista "Por papel" SHALL sair: o painel da tarefa mostra os papéis logo depois do resumo, e a perspectiva Texto lê o fluxo em texto.
- THE painel SHALL ter atalhos para o passo anterior e o próximo (um por saída num gateway, com a condição).
- THE página de demanda SHALL terminar em "Referenciado por": o fluxo em texto, a tabela de raias, os playbooks, os papéis, a matriz e os itens desta página saem. No limite do Mermaid, a alternativa textual é a perspectiva Texto.

### 8. Painel e controles (2026-11-29)
- THE cabeçalho do painel SHALL mostrar o ícone do tipo do item (o da legenda, com o nome do tipo como tooltip) antes do nome, e as ações "Destacar no Diagrama" e "Abrir a raia" ao lado de "Fechar". A linha "Tipo" sai.
- THE cartões de subtarefa do mapa SHALL abrir a subtarefa no painel, com "Destacar no Diagrama" e os passos vizinhos (subtarefa anterior ou a tarefa; próxima subtarefa ou os passos depois da tarefa).
- THE botão "Expandir subtarefas" SHALL ficar ao lado de "Tela expandida", e na tela expandida SHALL flutuar com o zoom e o "Ajustar".
- THE cartões de "Referenciado por" SHALL seguir o cartão escuro das listagens, com o link no cartão inteiro.

### 6. Comum
- WHEN movimento reduzido ou sem WebGL THE página SHALL funcionar sem o fundo animado.
- THE testes da área `fluxos` SHALL cobrir cada requisito; contraste AA e sem rolagem horizontal em 360 px.
