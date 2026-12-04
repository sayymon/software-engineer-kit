# Design Document

## Decisões propostas

| # | Decisão | Motivo |
|---|---|---|
| D1 | Medir primeiro: `tools/report/fluxos.ts` e `npm run relatorio:fluxos`, no padrão do `relatorio:precos` | O ganho de cada frente fica provado por número, e a ordem sai da medição |
| D2 | Ordem: C0 (relatório), B (elos e avisos de rastreabilidade), A (demanda por demanda, da mais vazia para a mais cheia), C (reclassificação por último, depois que o dono aprovar a tabela) | O elo tarefa, artefato e ferramenta guia o que escrever nos playbooks; mexer em ids por último evita retrabalho |
| D3 | Frente A uma demanda por PR, começando por `seguranca` e `spike` (0 "fazer") e fechando em `chore`, `infraestrutura`, `teste_qa`, `documentacao`, `descontinuacao`, `migracao`, `divida_tecnica` | Os maiores buracos primeiro |
| D4 | Ferramenta concreta no nó NÃO entra: o nó aponta `categorias_ferramenta`, a categoria lista quem declara a categoria (regra agnóstica 4) | Evita lista copiada e respeita um conceito, uma nota |
| D5 | O check de rastreabilidade (artefato produzido sem consumidor, consumido sem produtor) entra como aviso, e vira erro por demanda quando ela fecha | Não trava o legado e protege o que for fechado |
| D6 | Reclassificação: tabela em `docs/registros/reviews/casos-de-uso-reclassificacao.md`, aprovada pelo dono, depois script que renomeia e registra redirecionamento em `ids.lock.json` | Id estável e link antigo funcionando |
| D7 | Funcionalidade vira nota com definição e lista de quem a usa; as de uso único passam por decisão (manter, fundir, promover) | 8 de 27 só têm 1 uso: ou são específicas demais ou faltam outros casos |
| D8 | Conteúdo editorial sai como proposta em rascunho; quem aprova é o dono (ADRs e revisões seguem `adrs-escritos-com-o-dono`) | Texto de orientação é opinião de autor |

| D9 | Subtarefa segue o molde das calibradas: `papel`, `entradas`, `saidas`, `categorias_ferramenta` ou `sem_ferramenta`, `tecnicas` e `exemplo`; vem junto com o playbook da tarefa, no mesmo PR | Evita playbook e subtarefas desencontrados |
| D10 | Gate novo só entra por tabela aprovada (R3B.3); a tabela sai de uma varredura por demanda com as 6 perguntas de R3B.1 | Gate muda o caminho do fluxo, é decisão de autor |
| D11 | Artefato que falta nasce no catálogo (id, `tipo`, `subtipo`, descrição, exemplo) no mesmo PR da tarefa que o usa | O check de rastreabilidade só fecha com o artefato existindo |
| D12 | Categoria de ferramenta que falta vira item da spec `expandir-catalogo-ferramentas`, não improviso no nó | Uma nota, um tipo |

| D13 | Objetivo da tarefa é a primeira frase do `resumo` do playbook, escrita como "Objetivo: ...", sem campo novo no schema | Evita migração e o playbook já é o lugar do texto; decidido pelo dono em 2026-12-03: sem campo próprio, a descrição da tarefa já cumpre esse papel |
| D14 | Pergunta-chave segue o molde existente: `texto`, `depende_de` (tarefa ou subtarefa), `registra_em` (artefato) e `responde_com` (técnica) | 244 perguntas já usam esse molde |
| D15 | O elo pergunta, artefato é o que fecha a rastreabilidade: o `registra_em` da pergunta tem de ser saída do nó; o check avisa quando não for | Pergunta sem lugar onde a resposta fica é pergunta que se perde |
| D16 | Escrever na ordem objetivo, perguntas, subtarefas, artefatos de entrada e saída, RACI, categorias de ferramenta | Cada passo alimenta o próximo; as perguntas dizem quais artefatos a tarefa precisa produzir |

## Riscos
- Volume: 9 demandas por vezes dezenas de nós. Mitigação: PR por demanda e molde aprovado na primeira.
- Mudança de ids dos casos de uso quebra links. Mitigação: D6 e teste de links.
- Texto genérico: o molde exige exemplo concreto por nó, como nas demandas calibradas.
