# Requirements: lacunas por papel

Estado: rascunho. Aberta em 2026-12-04 a partir da avaliação por papel (`docs/registros/reviews/avaliacao-holistica-por-papel.md`), para revisão do dono.

## Objetivo

Fechar as lacunas de conteúdo que cada papel achou ao usar o kit. Direção do dono: os agentes que encontraram as lacunas atuam para saná-las e enriquecer o que identificaram. Cada área foi escrita pelo agente do papel, com o diagnóstico conferido no conteúdo, e fica num arquivo próprio em `areas/`.

## Áreas

| Área | Arquivo | Escrita por | Requisitos | Tarefas |
|---|---|---|---|---|
| Iniciante | [areas/iniciante.md](areas/iniciante.md) | dev | trilha `jornada_primeiros_passos`, notas de Git, HTTP e REST, SQL e depuração | 10 |
| Tech Lead | [areas/tech-lead.md](areas/tech-lead.md) | tech-lead | técnicas do dia a dia com checklist e recomendação padrão, caminho mínimo, ritos de escala separados, tarefa delegável a agente | 9 |
| Arquitetura | [areas/arquitetura.md](areas/arquitetura.md) | arquiteto | DDD estratégico, antipadrões, limiares de trade-off, Decisor com reversibilidade e custo de saída, stacks como arquétipo | 8 |
| PM | [areas/pm.md](areas/pm.md) | pm | discovery contínuo, gate "iterar, pivotar ou encerrar", fundamentos e ferramentas de produto | 10 |
| QA | [areas/qa.md](areas/qa.md) | qa | exploratório, gestão de teste e defeitos, dados e ambientes, quarentena de instáveis, jornada de QA | 9 |
| Segurança | [areas/seguranca.md](areas/seguranca.md) | seguranca | shift-left na feature (modelagem de ameaças, ASVS, análise por PR), dados pessoais junto da triagem, EPSS e KEV, prazo por severidade e aceite de risco | 10 |
| SRE e infraestrutura | [areas/sre.md](areas/sre.md) | sre | modo plantão, matriz de severidade, aplicação e verificação na infraestrutura, drift, change freeze, política de error budget | 11 |
| Suporte | [areas/suporte.md](areas/suporte.md) | suporte (texto gravado por quem tem execução) | suporte abre incidente por relatos, dono do comunicado ao cliente por fase, avisos ao relator, coleta sem jargão | 11 |
| Dados | [areas/dados.md](areas/dados.md) | engenheiro-de-dados | demanda `dados` com gates de LGPD, stacks corrigidas, categoria dividida, modelagem dimensional e privacidade | 9 |
| IA | [areas/ia.md](areas/ia.md) | engenheiro-de-ia | comparação de modelos, origem do benchmark, stacks RAG e de agente, evals com intervalo de confiança, injeção indireta | 9 |
| DevOps | [areas/devops.md](areas/devops.md) | devops | registro de artefatos, lacunas de CI/CD, duplicatas, GitOps, verificação pós-aplicação | 10 |
| Escala | [areas/escala.md](areas/escala.md) | rte (texto gravado por quem tem execução) | ciclo do programa, dependência entre times, objetivos do PI na feature, métricas de fluxo, ritos de fluxo contínuo, papéis de escala, ligações tipadas | 10 |

## Requisitos comuns

1. THE cada área SHALL seguir os requisitos e as tarefas do seu arquivo, e as decisões para o dono de cada área SHALL ser respondidas antes da execução daquela área.
2. THE o conteúdo novo SHALL nascer em `status: rascunho` e só mudar de estado pelos lotes da spec `sessao-editorial`.
3. THE o conteúdo SHALL seguir as regras do repositório: agnóstico onde é abstrato, sem travessões nem emojis, com fonte e data, sem nome de empresa usuária do kit, e com `npm run ids:lock` para ids novos.
4. THE toda mudança no guia SHALL rodar `npm run validate`, `npm run guide:expected` com o diff revisado, a área de teste afetada e a suíte completa antes do PR.
5. THE as áreas que mexem no mesmo nó do guia SHALL ser feitas no mesmo PR ou em PRs em sequência, nunca em paralelo (ver os conflitos no design).

## Requisitos transversais das decisões de 2026-12-05

Decidido em 2026-12-05 (D14, D15, D16, D17 e D26). Valem para todas as áreas, que os aplicam ao seu conteúdo sem reescrita aqui.

6. THE cada tarefa de demanda SHALL trazer sempre as duas formas, manual por uma pessoa e com IA, com o esforço de uma para a outra e o que fazer e o que não fazer com IA. `usa_ia` não é variável de contexto. A variável `usa_ia` já existente no catálogo precisa de revisão. (D14)
7. THE aplicabilidade de IA SHALL morar nas subtarefas, que podem ter a variação manual ou com IA. Presume-se que quase toda tarefa tenha, então cada área SHALL levantar as exceções em vez de marcar cada aplicabilidade. (D17)
8. THE condição por contexto SHALL viver nos dados do guia e usar as variáveis `porte`, `ponto_de_partida`, `jurisdicao` e `estrutura_do_time`, sem texto do tipo "se for freelance". O eixo `profundidade` não existe. Dados pessoais não é variável: é descoberto no ciclo de refinamento. (D14, D4)
9. THE privacidade SHALL seguir D15: o DPO é papel condicionado ao contexto (média e grande empresa, uma pessoa recomendada; nos demais casos o engenheiro classifica o dado sensível, armazena com proteção e garante o apagamento), a jurisdição é variável para as decisões jurídicas e o kit não afirma "a lei exige" sem fonte. (D11, D12, D15)
10. THE raia de dados pessoais SHALL ter nome ligado a privacidade, no lugar de `com_dpd`. O id exato é definido na spec, com sugestão `com_privacidade`, e a raia é comum, chamada por segurança e por incidente. (D26)
11. THE conteúdo novo SHALL nascer com o selo de estado de curadoria, rascunho ou curado, e os selos de recomendação de ferramenta ficam fora da tela até a spec dedicada. (D16, D18)

## Fora do escopo

- A interface por papel, os templates de artefato, o glossário, o estado editorial, os mecanismos de preço, os critérios de recomendação e as correções de defeito: cada um tem spec própria (ver o design).
- Tradução do conteúdo novo para o inglês.
- Spec de cargos e papéis (D7), renomeação (D22), pontos de função (D23), selos de recomendação (D18 e D28) e privacidade e jurisdição: specs próprias, a abrir.
