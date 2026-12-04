# Design Document

## Decisões propostas

| # | Decisão | Motivo |
|---|---|---|
| D1 | Três demandas novas (`apresentacao`, `mentoria`, `proposta`) e nenhuma demanda por contexto de atuação | As três têm entrada, saída, artefatos e gates próprios; freelance, startup e consultoria repetiriam os 12 fluxos |
| D2 | Ordem de entrega: `proposta`, `apresentacao`, `mentoria`, uma por PR | `proposta` fecha a ponta de quem vende e liga com `com_dcs`; `mentoria` é a que pode pedir papel novo e fica por último |
| D3 | Contexto de atuação vira variável do guia (`contexto_de_atuacao`: `empresa_de_produto`, `startup`, `consultoria`, `freelance`), lida por gates, e não ramo por contexto | Uma nota, um tipo; o contexto muda quem decide, não as etapas |
| D4 | `contexto_de_atuacao` convive com `modelo_de_trabalho`: o primeiro diz quem atua e quem paga, o segundo diz como o time se organiza | Evita estender o enum atual com valores que não são modelo de time |
| D5 | Mentor e mentorado: decisão do dono. Opção A: criar os dois papéis (`atuacao_de_agente: apoio`). Opção B: usar `dev`, `tech_lead` e `pm` com a função de mentor no `exemplo`, sem papel novo | A regra atual é "sem papel novo"; A modela melhor, B respeita a regra e a mentoria nem sempre é entre papéis técnicos |
| D6 | Molde das demandas novas é o da spec `fluxos-e-casos-de-uso`: objetivo, perguntas, subtarefas, artefatos, RACI, categorias, gates | O molde está provado nas 12 demandas e o `relatorio:fluxos` mede |
| D7 | Categorias de ferramenta que faltarem entram na spec `expandir-catalogo-ferramentas`; o nó só aponta categorias existentes | Evita ferramenta concreta no nó |
| D8 | Conteúdo agnóstico: a apresentação não cita ferramenta de slides nem empresa; a proposta não cita moeda ou lei de um país | Regra de conteúdo agnóstico; o contexto local entra como exemplo, não como regra |

## Esqueleto proposto (para o dono ajustar antes de escrever o YAML)

### `proposta` (quem vende o serviço)
Objetivo: transformar um pedido de cliente em escopo, estimativa e preço acordados, sem prometer o que não dá para entregar.

| Raia | Tarefas principais | Gates | Artefatos novos |
|---|---|---|---|
| Entendimento do pedido | Entender o problema e o resultado esperado pelo cliente; checar se cabe no que a pessoa ou o time faz | Cabe no que sabemos fazer e na agenda? (aprovação do escopo inicial) | `briefing_do_cliente`, `analise_de_aderencia` |
| Escopo e estimativa | Delimitar o que entra e o que fica fora; estimar esforço com faixa de incerteza; listar riscos e premissas | A incerteza exige um `spike` antes de prometer? (liga com `spike`) | `escopo_da_proposta`, `estimativa_com_faixa`, `riscos_e_premissas` |
| Preço e condições | Escolher o modelo de preço e as condições; montar a proposta | Preço cobre custo, risco e margem? (aprova a pessoa que responde pelo negócio) | `modelo_de_preco`, `proposta_comercial` |
| Acordo | Apresentar, negociar e fechar; registrar o acordo | O cliente aceitou o escopo, o preço e as condições? | `acordo_fechado` |

Ligações: `acordo_fechado` pode abrir uma `feature` (o trabalho vendido); retorno "recusada" e "adiada" encerram com motivo registrado. `contexto_de_atuacao` decide quem aprova o preço (a própria pessoa no freelance, a liderança na consultoria).

### `apresentacao` (de um projeto ou de uma tecnologia)
Objetivo: fazer um público específico entender e decidir algo (apoiar, adotar, aprender) a partir de uma fala ou demonstração.

| Raia | Tarefas principais | Gates | Artefatos novos |
|---|---|---|---|
| Público e objetivo | Definir quem ouve, o que sabe e o que deve decidir ou levar | O objetivo cabe no tempo disponível? | `perfil_do_publico`, `objetivo_da_apresentacao` |
| Narrativa | Montar a história: problema, solução, evidência, pedido final; escolher o formato (fala, demo, documento) | A narrativa se sustenta sem o apresentador? | `roteiro_da_narrativa` |
| Material | Produzir slides, demo ou documento; preparar a demonstração com plano B | A demo roda no ambiente da apresentação? | `material_da_apresentacao`, `plano_b_da_demo` |
| Ensaio e entrega | Ensaiar com plateia de teste, ajustar, apresentar | O ensaio mostrou um ponto que quebra a fala? | `feedback_do_ensaio` |
| Retorno | Coletar perguntas e feedback; registrar decisões e próximos passos | Houve decisão ou pedido que vira demanda? (liga com `feature`, `spike` ou `documentacao`) | `registro_das_decisoes` |

### `mentoria`
Objetivo: ajudar uma pessoa a chegar a uma meta de carreira ou de habilidade, com plano, acompanhamento e encerramento combinados.

| Raia | Tarefas principais | Gates | Artefatos novos |
|---|---|---|---|
| Combinado | Alinhar expectativas, formato, cadência e confidencialidade | Os dois querem seguir com este combinado? | `combinado_da_mentoria` |
| Diagnóstico | Mapear o ponto de partida e a meta (apoiado nas competências do kit) | A meta é concreta e medível? | `diagnostico_de_partida`, `meta_da_mentoria` |
| Plano | Definir ações, leituras, prática e marcos (apoiado nas jornadas do kit) | O plano cabe na agenda da pessoa? | `plano_de_desenvolvimento` |
| Acompanhamento | Encontros periódicos, revisão do plano, registro do que mudou | O plano continua certo ou precisa mudar? | `registro_dos_encontros` |
| Encerramento | Avaliar o resultado, registrar aprendizados, decidir continuar ou encerrar | A meta foi atingida ou a mentoria deve acabar? | `balanco_da_mentoria` |

## Contextos de atuação (a variável)

| Valor | Quem acumula papéis | Quem aprova | Cliente pagante | Processo que cabe |
|---|---|---|---|---|
| `empresa_de_produto` | cada papel por pessoa ou time | gate de cada demanda | não (usuário final) | o do guia, completo |
| `startup` | poucas pessoas com vários papéis | fundador ou tech lead | usuário e investidor | enxuto, com gates de risco e de caixa |
| `consultoria` | time do cliente e time da consultoria | gerente do projeto e o cliente | sim | completo, com a `proposta` na frente |
| `freelance` | uma pessoa acumula PM, dev, QA e suporte | a própria pessoa e o cliente | sim | mínimo, mas com a `proposta` e o aceite do cliente |

Efeito esperado: nos gates de aprovação de escopo e de entrega, o `exemplo` e o `apoio` mudam com a variável; a variável não cria ramo novo.

## Riscos
- Papel novo (D5) muda `papeis.yaml`, o RACI e a API de papéis. Mitigação: decisão do dono antes de escrever `mentoria`.
- Conteúdo de proposta e de mentoria depende de contexto local (moeda, contrato, lei). Mitigação: D8, exemplo local e regra agnóstica.
- A variável `contexto_de_atuacao` pode inflar os gates. Mitigação: só os gates de aprovação e de entrega a leem, e a ligação entra por tabela aprovada.
- Duplicar o que já existe: a proposta se parece com o lado oposto de `com_dcs` e `com_frn`. Mitigação: reaproveitar artefatos de custo e de risco já existentes e checar a ligação no relatório de artefatos.
