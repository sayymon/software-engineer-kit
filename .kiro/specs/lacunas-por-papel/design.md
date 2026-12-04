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

| # | Conflito | Onde | Proposta de resolução |
|---|---|---|---|
| C1 | Níveis de severidade: `artefatos-utilizaveis` pede SEV1 a SEV4; a área SRE recomenda manter SEV1 a SEV3 (o fluxo de incidente usa três) | `artefatos-utilizaveis` requisito 6 e tarefa 6; `areas/sre.md` decisão SRE-1 | Decisão do dono. Recomendação: SEV1 a SEV3, alinhado ao fluxo, e a matriz da área SRE vira o conteúdo do modelo de `artefatos-utilizaveis` |
| C2 | Fonte da trilha do iniciante: a área iniciante cria `jornada_primeiros_passos`; o design de `experiencia-por-papel` lê `competencia_fundamentos` | `areas/iniciante.md`; `experiencia-por-papel/design.md` | Decisão do dono. Se a jornada for a fonte, ajustar o design de `experiencia-por-papel` |
| C3 | Correção de D30 ("suporte avisa o suporte"): `correcoes-da-avaliacao` troca só o responsável; a área suporte divide em duas subtarefas (dev passa a nota, suporte avisa o cliente) | `correcoes-da-avaliacao` tarefa 7.4; `areas/suporte.md` U6 | Recomendação: a solução da área suporte, feita junto com a tarefa 7.4 |
| C4 | Ritos de programa: a área tech-lead tira o `acontece_em` dos nós; a área escala desenha o ciclo que fica no lugar | `areas/tech-lead.md` TL7; `areas/escala.md` E1 | Sem conflito de conteúdo; revisar e executar juntas |
| C5 | Caminho mínimo: definido no guia pela área tech-lead e mostrado pela `experiencia-por-papel` (decisão 3 dela, campo `desfecho_principal`) | `areas/tech-lead.md`; `experiencia-por-papel` | Um campo só, definido uma vez; a área tech-lead já se alinhou à decisão 3 |
| C6 | Papel de aprovação dos gates de LGPD (área dados) e papéis de escala (área escala) criam papéis humanos novos | `areas/dados.md` DD2; `areas/escala.md` E6 | Decidir juntos, porque o filtro por papel da `experiencia-por-papel` passa a listar esses papéis |
| C7 | Nós do guia tocados por mais de uma área: `feature.yaml` (segurança, escala, PM, tech-lead), `incidente.yaml` (sre, suporte), `bug.yaml` (suporte, segurança, escala), `teste_qa.yaml` (qa, escala) | vários | Executar em sequência por arquivo do guia, com `npm run guide:expected` a cada PR |

## Ordem sugerida

1. Decisões do dono de todas as specs e áreas (lista no PR).
2. `correcoes-da-avaliacao` e o lote 0 da `sessao-editorial` (Dataview e slugs crus), que limpam a base.
3. `glossario-de-engenharia` e `referencias-e-concorrentes` (fontes), que outras áreas citam.
4. `artefatos-utilizaveis` (primeira leva de 10 modelos), de que dependem sre, suporte e pm.
5. Áreas de conteúdo, uma por arquivo do guia por vez: incidente (sre e suporte), bug (suporte e segurança), feature (segurança, pm, tech-lead e escala), demais demandas, demanda nova de dados.
6. `experiencia-por-papel`, depois que os passos por papel existirem no conteúdo.
7. `precos-revisao-dos-mecanismos` e `criterios-de-recomendacao`, que podem correr em paralelo às áreas de conteúdo porque mexem em dados de catálogo e preço.
