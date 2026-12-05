# Design Document

## Decisões propostas

| # | Decisão | Motivo |
|---|---|---|
| D1 | Três demandas novas (`apresentacao`, `mentoria`, `proposta`) e nenhuma demanda por contexto de atuação | As três têm entrada, saída, artefatos e gates próprios; freelance, startup e consultoria repetiriam os 12 fluxos |
| D2 | Ordem de entrega: `proposta`, `apresentacao`, cargo (conceito), `mentoria`, `projeto`, `programa`, uma por PR | `proposta` fecha a ponta de quem vende; o cargo vem antes da `mentoria` porque ela usa mentor e mentorado; projeto e programa dependem da hierarquia e chamam todas as outras |
| D3 | Contexto vira dado lido pelos gates, e não ramo: as variáveis de contexto do fluxo da D14 (`porte`, `ponto_de_partida`, `jurisdicao`, `estrutura_do_time`) mais `relacao_com_cliente` | Uma nota, um tipo; o contexto muda quem decide, não as etapas |
| D4 | As variáveis de contexto convivem com `modelo_de_trabalho` por enquanto; a sobreposição com `estrutura_do_time` foi levada à sessão de arquitetura | Evita estender o enum atual com valores que não são modelo de time |
| D5 | Criar os papéis `mentor` e `mentorado` (`atuacao_de_agente: apoio`). Decidido pelo dono em 2026-12-04 | Mentor é papel, não cargo: vários cargos podem exercê-lo |
| D9 | Cargo é um catálogo próprio (`cargos.yaml`): `id`, `nome`, `descricao`, `papeis` (lista de ids de papel) e trilha. Não entra no RACI e o papel não aponta para ele | Dono: "o cargo não aparece na RACI, só o papel". Evita acoplar o RACI a nomes que mudam por empresa |
| D10 | Cargos genéricos por trilha e senioridade (por exemplo, engenheiro júnior, pleno, sênior, staff, gerente), sem a nomenclatura de empresa | Regra de conteúdo agnóstico |
| D11 | `projeto` e `programa` são demandas de orquestração: só raias de orquestração com `chamada` para as outras demandas | O guia já modela assim (`feat_orq`); não duplica trabalho |
| D12 | Hierarquia por referência: a demanda filha declara `pertence_a` (projeto ou programa) como variável de contexto, sem copiar fluxo | Uma nota, um tipo; a decisão de schema fica para a spec de implementação |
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

Ligações: `acordo_fechado` pode abrir uma `feature` (o trabalho vendido); retorno "recusada" e "adiada" encerram com motivo registrado. `estrutura_do_time` e `relacao_com_cliente` decidem quem aprova o preço (a própria pessoa no freelance, a liderança na consultoria).

Decisões do dono para a escrita (2026-12-05), aplicadas em `content/guide/demandas/proposta.yaml`:
- As 4 raias do esqueleto, mais a raia de orquestração (`prp_orq`). O preço que não fecha volta para o escopo (`rever_escopo`), nunca para a margem.
- Estimativa por faixa e analogia: técnicas novas `tec_estimativa_tres_pontos` e `tec_estimativa_por_analogia`. Pontos de função entram quando a pendência P5 da sessão de arquitetura decidir de onde vêm os dados (direção R2).
- O PM monta o preço e o gerente de engenharia aprova (`prp_pre_g1`); o stakeholder fica com o lado do cliente (`prp_aco_g1`). Com `estrutura_do_time = uma_pessoa`, o `por_contexto` tira a aprovação separada com `aprova: null`, valor novo aceito pelo mecanismo; o mesmo vale para o gate de aderência (`prp_ent_g1`).
- O acordo fechado aciona a `feature` (`feat_orq_s0`); quando a demanda `projeto` existir (tarefa 9), a ligação passa para ela. A incerteza grande aciona o `spike`.
- A proposta registra o contexto da demanda na `prp_ent_t1_st3`, como a `feat_ent_t1_st2` faz na feature.

### `apresentacao` (de um projeto ou de uma tecnologia)
Objetivo: fazer um público específico entender e decidir algo (apoiar, adotar, aprender) a partir de uma fala ou demonstração.

| Raia | Tarefas principais | Gates | Artefatos novos |
|---|---|---|---|
| Público e objetivo | Definir quem ouve, o que sabe e o que deve decidir ou levar | O objetivo cabe no tempo disponível? | `perfil_do_publico`, `objetivo_da_apresentacao` |
| Narrativa | Montar a história: problema, solução, evidência, pedido final; escolher o formato (fala, demo, documento) | A narrativa se sustenta sem o apresentador? | `roteiro_da_narrativa` |
| Material | Produzir slides, demo ou documento; preparar a demonstração com plano B | A demo roda no ambiente da apresentação? | `material_da_apresentacao`, `plano_b_da_demo` |
| Ensaio e entrega | Ensaiar com plateia de teste, ajustar, apresentar | O ensaio mostrou um ponto que quebra a fala? | `feedback_do_ensaio` |
| Retorno | Coletar perguntas e feedback; registrar decisões e próximos passos | Houve decisão ou pedido que vira demanda? (liga com `feature`, `spike` ou `documentacao`) | `registro_das_decisoes` |

Decisões do dono para a apresentação (2026-12-05):

- As cinco raias do esqueleto ficam, com a orquestradora `apr_orq`. Os retornos que voltam (rever objetivo, rever narrativa, ajustar material) levam a orquestração para a raia anterior.
- Quem apresenta decide: o PM conduz por padrão, o arquiteto entra na evidência, na demonstração e nas perguntas técnicas. O stakeholder aprova o objetivo (`apr_pub_g1`) e o tech lead aprova a narrativa e a demonstração (`apr_nar_g1`, `apr_mat_g1`). Com `estrutura_do_time = uma_pessoa`, o `por_contexto` tira a aprovação separada com `aprova: null` nos três.
- O retorno liga com `feature` (`feat_orq_s0`), `spike` (`spk_orq_s0`) e `documentacao` (`doc_orq_s0`); a `proposta` fica fora.
- Técnicas novas: `tec_principio_da_piramide` e `tec_ensaio_com_plateia`. A demonstração exige `tec_mascaramento_de_dados`: a tela projetada não mostra dado real de cliente.

### `mentoria`
Objetivo: ajudar uma pessoa a chegar a uma meta de carreira ou de habilidade, com plano, acompanhamento e encerramento combinados.

| Raia | Tarefas principais | Gates | Artefatos novos |
|---|---|---|---|
| Combinado | Alinhar expectativas, formato, cadência e confidencialidade | Os dois querem seguir com este combinado? | `combinado_da_mentoria` |
| Diagnóstico | Mapear o ponto de partida e a meta (apoiado nas competências do kit) | A meta é concreta e medível? | `diagnostico_de_partida`, `meta_da_mentoria` |
| Plano | Definir ações, leituras, prática e marcos (apoiado nas jornadas do kit) | O plano cabe na agenda da pessoa? | `plano_de_desenvolvimento` |
| Acompanhamento | Encontros periódicos, revisão do plano, registro do que mudou | O plano continua certo ou precisa mudar? | `registro_dos_encontros` |
| Encerramento | Avaliar o resultado, registrar aprendizados, decidir continuar ou encerrar | A meta foi atingida ou a mentoria deve acabar? | `balanco_da_mentoria` |

Decisões do dono para a mentoria (2026-12-05):

- As cinco raias do esqueleto ficam, com a orquestradora `men_orq`; a última se chama "Balanço e encerramento" porque "Encerramento" já é raia do incidente. Os retornos levam a orquestração para trás: `rever_combinado`, `rever_meta`, `replanejar` e `nova_meta` (que volta ao diagnóstico para um novo ciclo).
- Os dois aprovam: em cada gate uma pessoa decide e a outra aprova (o schema tem um aprovador por gate). A pessoa mentorada aprova o que a compromete (combinado, plano e o próximo passo do balanço) e o mentor aprova a qualidade (meta concreta e plano ainda certo no acompanhamento).
- O diagnóstico e o plano miram em cargos e competências: a meta sai do roteiro de carreira da trilha (cargo e nível de destino) e das competências que faltam, e o plano usa as jornadas que levam ao cargo de destino.
- A `formacao_de_time` (candidata) poderá chamar a `mentoria`, por exemplo para a pessoa nova do time; a ligação entra quando a demanda existir.
- Papéis: `mentor` com `atuacao_de_agente: apoio` (ganhou o agente `mentor`) e `mentorado` (nome "Pessoa mentorada") com `atuacao_de_agente: nao`. A D5 previa `apoio` para os dois; um agente que faz o papel da pessoa mentorada não ajuda ninguém, e a pessoa é dona do próprio plano.
- Técnicas novas: `tec_modelo_grow`, `tec_metas_smart`, `tec_feedback_sbi` e `tec_pratica_deliberada`.

### `projeto` (orquestradora)
Objetivo: levar um conjunto de demandas, com começo, fim, escopo e orçamento, até um resultado entregue.

| Raia | Tarefas principais | Gates | Chama |
|---|---|---|---|
| Iniciação | Definir objetivo, escopo, orçamento e patrocinador | Vale a pena começar? | `proposta` (quando há cliente), `spike` |
| Planejamento | Marcos, riscos, dependências, formação do time | O plano cabe no orçamento e no prazo? | `formacao_de_time` (candidata) |
| Execução | Acompanhar as demandas filhas, replanejar | O marco foi cumprido? Há desvio que exige replanejar? | `feature`, `bug`, `chore`, `infraestrutura`, `seguranca`, `teste_qa`, `documentacao`, `migracao` |
| Encerramento | Balanço, lições, passagem para a sustentação | Encerrar ou prorrogar? | `sustentacao_de_produto` (candidata), `descontinuacao` |

### `programa` (orquestradora)
Objetivo: fazer um conjunto de projetos servir a um objetivo de negócio comum, medindo o benefício.

| Raia | Tarefas principais | Gates | Chama |
|---|---|---|---|
| Objetivo | Definir o objetivo de negócio e o benefício esperado | O objetivo é mensurável? | `apresentacao` |
| Portfólio | Escolher e priorizar projetos, reservar capacidade | O portfólio cabe na capacidade? | `projeto`, `formacao_de_time` (candidata) |
| Coordenação | Gerir dependências entre projetos, riscos comuns, estrutura de área | Há dependência que bloqueia vários projetos? | `projeto`, `criacao_de_unidade` (candidata) |
| Benefício | Medir o benefício, ajustar o portfólio | Manter, parar ou criar projeto? | `projeto`, `descontinuacao` |

Demandas candidatas que o projeto e o programa precisam acionar e hoje não existem (aprovadas pelo dono em 2026-12-05): `formacao_de_time` (criar time ou squad), `criacao_de_unidade` (estrutura organizacional para cuidar dos projetos de um programa; departamento, área, business unit ou tribo entram como valores da variável `tipo_de_unidade`, e não como nomes de demanda) e `sustentacao_de_produto` (operar um produto novo depois de entregue).

## Cargo (conceito novo)

| Cargo genérico | Papéis que pode exercer |
|---|---|
| Engenheiro júnior ou pleno | dev, qa, mentorado |
| Engenheiro sênior | dev, tech_lead, arquiteto, qa, mentor, mentorado |
| Staff engineer | dev, tech_lead, arquiteto, mentor |
| Gerente de engenharia | gerente_de_engenharia, mentor, stakeholder |

O cargo descreve pessoas e jornadas (destino de `jornada_staff`, por exemplo). Não aparece no RACI.

Em 2026-12-05 o dono levou o cargo para a spec própria `cargos-e-carreira`, com os termos do mercado, níveis, empresas e processo seletivo. A tabela acima vira ponto de partida; lá o cargo é proposto como conteúdo de jornadas, no lugar do `cargos.yaml` da D9.

## Variáveis de contexto do fluxo (decisão D14 do dono, 2026-12-05)

A primeira versão desta seção propunha uma variável só, `contexto_de_atuacao` (`empresa_de_produto`, `startup`, `consultoria`, `freelance`). Na mesma data, a reunião de planejamento da avaliação por papel (registro `docs/registros/decisoes-do-dono-2026-12-05.md`, na worktree de arquitetura) fechou a D14: as variáveis de contexto do fluxo são `porte`, `ponto_de_partida`, `jurisdicao` e `estrutura_do_time`. A `contexto_de_atuacao` misturava essas dimensões e saiu antes do merge. O dono acrescentou `relacao_com_cliente`, porque nenhuma das quatro diz quem contrata e aprova.

| Variável | Valores | O que muda | Decisão |
|---|---|---|---|
| `porte` | `freelance`, `startup`, `pequena`, `media`, `grande` | rigor, técnicas e ferramentas por tamanho; piso de segurança vale em todos | D3 |
| `ponto_de_partida` | `projeto_novo` (greenfield), `projeto_existente` (brownfield) | busca de reuso, engenharia reversa, testes de caracterização | D14, dono em 2026-12-05 |
| `jurisdicao` | texto (países ou blocos) | leis que se aplicam; pede fonte primária, nunca "a lei exige" sem fonte | D12, D15 |
| `estrutura_do_time` | `uma_pessoa`, `papeis_acumulados`, `papel_por_pessoa`, `pessoas_com_agentes`, `agentes_com_revisao` | quem acumula papéis e onde agentes executam com revisão humana | D7, R2, dono em 2026-12-05 |
| `relacao_com_cliente` | `produto_proprio`, `cliente_contratante` | quem aprova escopo e entrega; a `proposta` vem antes quando há contrato | dono em 2026-12-05 |

Freelance, startup e consultoria são combinações, não valores: freelance é `porte: freelance`, `estrutura_do_time: uma_pessoa`, `relacao_com_cliente: cliente_contratante`; consultoria é `relacao_com_cliente: cliente_contratante` com o porte da consultoria. As variáveis levam `contexto: true` no catálogo e nascem no refinamento: a subtarefa `feat_ent_t1_st2` as registra. A `jurisdicao` ainda não varia nenhum gate: a pesquisa jurídica (D12) está aberta.

Efeito esperado: nos gates de aprovação de escopo e de entrega, o RACI e o exemplo mudam com o contexto; o contexto não cria ramo novo (D4: a condição vive nos dados, o texto do kit não vira "se for freelance").

### Mecanismo: `por_contexto` no gateway (tarefa 3, opção B escolhida pelo dono em 2026-12-05)

Os gateways não tinham como variar por contexto (só os artefatos têm `variantes`). A opção A (só texto na `condicao` e no playbook) deixaria o site com um RACI único e esconderia o que muda: quem aprova. O dono escolheu a opção B, um campo novo no gateway, cujo `quando` usa o mesmo formato de condição das subtarefas:

```yaml
entradas: [..., estrutura_do_time, relacao_com_cliente]
papel: qa
aprova: pm
por_contexto:
- quando: {todos: [{var: estrutura_do_time, em: [uma_pessoa, papeis_acumulados]}]}
  papel: dev                 # opcional; campo omitido herda o do gateway
  exemplo: "Sem QA dedicado, quem desenvolveu roda os testes integrados e demonstra a feature."
- quando: {todos: [{var: relacao_com_cliente, igual: cliente_contratante}]}
  aprova: stakeholder
  apoio: [pm]
  exemplo: "O cliente aprova a entrega no termo de aceite previsto no contrato."
```

Se mais de um item vale ao mesmo tempo (freelance com cliente), os de baixo sobrescrevem os campos dos de cima.

- Schema: `$defs/PorContexto` (`quando` obrigatório, `papel`, `aprova`, `apoio`, `consultado`, `exemplo`) e `contexto` na variável.
- Validação (erro): `CONTEXTO_FORA_DE_GATEWAY`, `CONTEXTO_VARIAVEL_NAO_CONTEXTUAL` (o `quando` só lê variável com `contexto: true`), `CONTEXTO_SEM_ENTRADA` (o gateway lê nas `entradas` cada variável do `quando`), `CONTEXTO_DUPLICADO`, `CONDICAO_INVALIDA` (o validador de condições de sempre) e `REF_QUEBRADA` para papel inexistente. Aviso: `RACI_CONFLITO` e `APROVA_REDUNDANTE` sobre o RACI efetivo de cada item.
- API: `nos[].porContexto` com a condição em texto, as variáveis lidas (para o filtro por contexto da D4), o RACI efetivo, quem decide e o exemplo.
- Site: seção "Por contexto" no painel do gateway.
- Primeiros gates: `feat_ent_g2` (escopo) e `com_hml_g2` (entrega, nas raias comuns). O stakeholder passa a cobrir o cliente que contrata.
- A `proposta` (tarefa 4), a D10 (comunicado do incidente no freelance) e a hierarquia (tarefa 8) reusam o mesmo campo.

### Pontos levados à sessão de arquitetura

- O atributo `porte` de ferramentas e casos de uso (cerca de 650 notas) usa `pessoa-fisica`, `pequena`, `media` e `grande`, sem `freelance` nem `startup` e com hífen. O filtro da D4 precisa de um vocabulário só.
- `modelo_de_trabalho` (`produto_com_pm`, `squad_de_projeto`, ...) se sobrepõe em parte a `estrutura_do_time`.
- A variável antiga `estrutura_time` do incidente (modelo de plantão) passou a se chamar "Modelo de plantão" na exibição, para não repetir o nome.

## Riscos
- Papéis novos (D5) e o catálogo de cargos mudam `papeis.yaml`, a API e o schema. Mitigação: cargo em PR próprio, antes da `mentoria`.
- Hierarquia demanda, projeto e programa (D12) é mudança de modelo. Mitigação: decidir o schema numa spec de implementação antes de escrever `projeto` e `programa`.
- Conteúdo de proposta e de mentoria depende de contexto local (moeda, contrato, lei). Mitigação: D8, exemplo local e regra agnóstica.
- As variáveis de contexto podem inflar os gates. Mitigação: só os gates de aprovação e de entrega as leem, cada `por_contexto` declara as variáveis nas `entradas`, e a ligação entra por tabela aprovada.
- Duplicar o que já existe: a proposta se parece com o lado oposto de `com_dcs` e `com_frn`. Mitigação: reaproveitar artefatos de custo e de risco já existentes e checar a ligação no relatório de artefatos.

## Tabela de gates de `projeto` e `programa` (aprovada em 2026-12-05)

| Demanda | Gate | Pergunta de decisão | Quem decide | Apoio / consultado | Ramos |
|---|---|---|---|---|---|
| projeto | `prj_ini_g1` | Vale a pena começar (objetivo, escopo e orçamento justificam)? | gerente_de_engenharia (aprova: stakeholder) | pm, tech_lead / rte | sim: planejar; não: encerrar com motivo |
| projeto | `prj_ini_g2` | Falta resposta técnica para prometer escopo e prazo? | tech_lead | arquiteto / pm | sim: aciona `spike` e volta; não: planejar |
| projeto | `prj_pla_g1` | O plano cabe no orçamento, no prazo e na capacidade? | pm | tech_lead, gerente_de_engenharia / stakeholder | sim: executar; não: replanejar |
| projeto | `prj_pla_g2` | O time existe e cobre os papéis necessários? | gerente_de_engenharia | tech_lead / rte | sim: executar; não: aciona `formacao_de_time` |
| projeto | `prj_exe_g1` | O marco foi cumprido? | pm | tech_lead, qa / stakeholder | sim: próximo marco; não: ajustar |
| projeto | `prj_exe_g2` | O desvio de prazo, custo ou escopo exige replanejar? | pm (aprova: stakeholder) | tech_lead, rte | sim: volta ao planejamento; não: seguir |
| projeto | `prj_enc_g1` | O resultado foi entregue e aceito? | pm | stakeholder, qa | sim: balanço; não: prorrogar ou corrigir |
| projeto | `prj_enc_g2` | O produto entregue precisa de sustentação contínua? | gerente_de_engenharia | sre, tech_lead | sim: aciona `sustentacao_de_produto`; não: encerrar |
| programa | `prg_obj_g1` | O objetivo de negócio é mensurável e tem dono? | stakeholder | pm, gerente_de_engenharia | sim: portfólio; não: refinar |
| programa | `prg_por_g1` | O portfólio cabe na capacidade e serve ao objetivo? | gerente_de_engenharia | rte, pm / stakeholder | sim: coordenar; não: repriorizar |
| programa | `prg_por_g2` | Falta estrutura (time ou unidade) para tocar os projetos? | gerente_de_engenharia (aprova: stakeholder) | rte, tech_lead | formar time: `formacao_de_time`; criar unidade: `criacao_de_unidade`; não: seguir |
| programa | `prg_coo_g1` | Há dependência ou risco comum que bloqueia vários projetos? | rte | tech_lead, arquiteto / gerente_de_engenharia | sim: resolver no nível do programa; não: seguir |
| programa | `prg_ben_g1` | O benefício esperado está aparecendo? | stakeholder | pm, gerente_de_engenharia | sim: manter; não: ajustar o portfólio |
| programa | `prg_ben_g2` | Manter, parar ou criar projeto? | gerente_de_engenharia (aprova: stakeholder) | rte, pm | manter / parar (`descontinuacao`) / criar (`projeto`) |

Ponto de design em aberto, que o desenho da hierarquia precisa resolver: hoje a `chamada` só aciona **raias** (da própria demanda ou do `comum`), e a ligação entre demandas é feita por `fim` com `retorno` (como `bug` para `feature`). Para o projeto acionar uma `feature` inteira, há três caminhos: (a) estender a `chamada` para apontar a raia orquestradora de outra demanda; (b) o projeto cria a demanda filha por um `fim` de retorno e acompanha por um artefato (`demanda_de_feature`, como já faz o `bug`); (c) a variável `pertence_a` na demanda filha, sem chamada. A recomendação é (b) mais (c): não muda o motor do guia e dá a hierarquia pela variável. Decisão do dono na spec `hierarquia-de-demandas`.
