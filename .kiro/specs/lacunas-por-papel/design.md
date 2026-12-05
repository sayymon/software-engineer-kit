# Design: lacunas por papel

Cada área tem o seu desenho no arquivo de `areas/`. Este documento junta o que é transversal: a relação com as outras specs abertas no mesmo dia, os conflitos encontrados na consolidação e a ordem sugerida.

## Specs irmãs (abertas em 2026-12-04)

| Spec | Do que cuida | Áreas que dependem dela |
|---|---|---|
| `experiencia-por-papel` | lente de papel nos fluxos, no catálogo e nas jornadas, "Meus passos", caminho mínimo na interface, página `/comece/` | todas, em especial iniciante, tech-lead, suporte e escala (papéis novos no filtro) |
| `glossario-de-engenharia` | termos de engenharia como notas do catálogo, link na interface, busca por termo | iniciante, suporte |
| `artefatos-utilizaveis` | modelos copiáveis e "Gerado por" (skills e ferramentas) | tech-lead, sre, suporte, pm, escala |
| `sessao-editorial` | critério de publicação, selo de rascunho, lotes de revisão, erros factuais | todas (publicação do conteúdo novo), arquitetura (correções de padrões) |
| `precos-revisao-dos-mecanismos` | unidade de preço, planos completos, freemium | devops, dados |
| `criterios-de-recomendacao` | critérios das faixas e nível "a evitar" | ia, arquitetura (antipadrões), devops |
| `correcoes-da-avaliacao` | 30 defeitos (D01 a D30) em seis lotes | suporte (D30), tech-lead (D29) |
| `referencias-e-concorrentes` | referências como fontes do catálogo, diferenciais | todas (as fontes passam a ser citadas por `fonte_ids`) |

## Conflitos encontrados na consolidação

Estado em 2026-12-05: os sete conflitos estão resolvidos (C1 D8, C2 D21, C3 D9, C4 C5 e C7 confirmados pelo dono, C6 D11, D15 e D24). A coluna de proposta guarda o histórico das opções, e o texto "RESOLVIDO" ao fim dela traz a decisão.

| # | Conflito | Onde | Proposta de resolução |
|---|---|---|---|
| C1 | Níveis de severidade: `artefatos-utilizaveis` pede SEV1 a SEV4; a área SRE recomenda manter SEV1 a SEV3 (o fluxo de incidente usa três) | `artefatos-utilizaveis` requisito 6 e tarefa 6; `areas/sre.md` decisão SRE-1 | Decisão do dono. Recomendação: SEV1 a SEV3, alinhado ao fluxo, e a matriz da área SRE vira o conteúdo do modelo de `artefatos-utilizaveis`  **RESOLVIDO.** Decidido em 2026-12-05 (D8): SEV1 a SEV3, sem SEV4. A matriz da área SRE vira o conteúdo do modelo de `artefatos-utilizaveis`. Opção recomendada original mantida acima. |
| C2 | Fonte da trilha do iniciante: a área iniciante cria `jornada_primeiros_passos`; o design de `experiencia-por-papel` lê `competencia_fundamentos` | `areas/iniciante.md`; `experiencia-por-papel/design.md` | Decisão do dono. Se a jornada for a fonte, ajustar o design de `experiencia-por-papel`  **RESOLVIDO.** Decidido em 2026-12-05 (D21): a trilha é a jornada nova `jornada_primeiros_passos`, que aponta para `competencia_fundamentos` no nível `fundamental` (campo `niveis`). Ajuste em `experiencia-por-papel/design.md`. |
| C3 | Correção de D30 ("suporte avisa o suporte"): `correcoes-da-avaliacao` troca só o responsável; a área suporte divide em duas subtarefas (dev passa a nota, suporte avisa o cliente) | `correcoes-da-avaliacao` tarefa 7.4; `areas/suporte.md` U6 | Recomendação: a solução da área suporte, feita junto com a tarefa 7.4  **RESOLVIDO.** Decidido em 2026-12-05 (D9): duas subtarefas, o dev passa a nota `aviso_de_correcao` e o suporte avisa quem reportou, incluindo duplicados. |
| C4 | Ritos de programa: a área tech-lead tira o `acontece_em` dos nós; a área escala desenha o ciclo que fica no lugar | `areas/tech-lead.md` TL7; `areas/escala.md` E1 | Sem conflito de conteúdo; revisar e executar juntas  **RESOLVIDO.** Confirmado pelo dono em 2026-12-05: revisar e executar juntas. |
| C5 | Caminho mínimo: definido no guia pela área tech-lead e mostrado pela `experiencia-por-papel` (decisão 3 dela, campo `desfecho_principal`) | `areas/tech-lead.md`; `experiencia-por-papel` | Um campo só, definido uma vez; a área tech-lead já se alinhou à decisão 3  **RESOLVIDO.** Confirmado pelo dono em 2026-12-05: um campo só (`desfecho_principal`), definido uma vez. |
| C6 | Papel de aprovação dos gates de LGPD (área dados) e papéis de escala (área escala) criam papéis humanos novos | `areas/dados.md` DD2; `areas/escala.md` E6 | Decidir juntos, porque o filtro por papel da `experiencia-por-papel` passa a listar esses papéis  **RESOLVIDO.** Decidido em 2026-12-05 (D11, D15 e D24): DPO como papel de apoio condicionado ao contexto (D11, D15) e quatro papéis de escala sem agente, com Scrum Master como exceção de nome (D24). |
| C7 | Nós do guia tocados por mais de uma área: `feature.yaml` (segurança, escala, PM, tech-lead), `incidente.yaml` (sre, suporte), `bug.yaml` (suporte, segurança, escala), `teste_qa.yaml` (qa, escala) | vários | Executar em sequência por arquivo do guia, com `npm run guide:expected` a cada PR  **RESOLVIDO.** Confirmado pelo dono em 2026-12-05. Ondas propostas pelo Tech Lead: esquema e página da técnica; depois `incidente.yaml`; depois `bug.yaml`; depois `feature.yaml`. Um PR por onda, com `guide:expected` regerado. |

## Ordem sugerida

Atualizada em 2026-12-05, depois das decisões do dono (D1 a D33). Todos os conflitos estão resolvidos, então o passo 1 é só registro.

1. Decisões do dono: feitas em `docs/registros/decisoes-do-dono-2026-12-05.md`. Itens classificados como LOTE valem como aceitos (D19) e são revistos no PR. Itens DONO que mudam esquema ou o que a pessoa vê voltam um a um.
2. Contexto e esquema que as áreas leem (D14, D15, D17, D21, D24, P6, P7): variáveis `porte`, `ponto_de_partida`, `jurisdicao` e `estrutura_do_time` (implementação no PR #152 da sessão novas-demandas, não verificado por esta sessão), variação manual ou com IA nas subtarefas, papéis novos em `papeis.yaml` e vocabulário único de `porte`.
3. `correcoes-da-avaliacao` e o lote 0 da `sessao-editorial` (Dataview e slugs crus), que limpam a base.
4. `glossario-de-engenharia` e `referencias-e-concorrentes` (fontes), que outras áreas citam.
5. `artefatos-utilizaveis` (primeira leva de 10 modelos, com SEV1 a SEV3), de que dependem sre, suporte e pm.
6. Áreas de conteúdo, em ondas por arquivo do guia (C7): esquema e página da técnica; incidente (sre e suporte); bug (suporte e segurança); feature (segurança, pm, tech-lead e escala); demais demandas; demanda nova de dados.
7. `experiencia-por-papel`, depois que os passos por papel existirem no conteúdo.
8. `precos-revisao-dos-mecanismos` e a spec dedicada de selos (D18, no lugar de `criterios-de-recomendacao`), que podem correr em paralelo porque mexem em dados de catálogo e preço.
