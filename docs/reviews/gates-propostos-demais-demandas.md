# Gates, categorias de ferramenta e artefatos propostos para as 8 demandas restantes

Estado: **aprovado pelo dono em 2026-12-03** (decisões no fim do documento). Spec `fluxos-e-casos-de-uso`, tarefa 2c, Requirements 3A e 3B. Continua `gates-propostos-demandas-sem-gate.md`, que já cobre `documentacao`, `infraestrutura`, `migracao` e `teste_qa`. Nada daqui está no YAML: gate muda o caminho do fluxo, e categoria ou artefato novo muda o catálogo, então só entram depois da sua decisão.

## Como foi feita a varredura

Para cada demanda li as raias, as tarefas, os gates e os artefatos, e conferi três coisas antes de propor:

1. **O que o `comum` já decide** (30 gates: prontidão, testes, E2E, performance, segurança, review, janela crítica, checklist, monitoramento, orçamento, fornecedor). Não repeti nenhum.
2. **O que a própria demanda já trata.** Por exemplo, a `feature` classifica `exige_seguranca_reforcada` (autenticação, autorização e dados sensíveis, que pedem modelagem de ameaças e teste de intrusão), então **não** propus um gate de privacidade.
3. **O que o catálogo já tem.** Hoje o guia tem **17 categorias de ferramenta** (`cf_*`), cada uma ligada a uma das **144 categorias do catálogo** (campo `categoria_catalogo`). Várias tarefas pedem uma categoria que já existe no catálogo mas não tem `cf_*` no guia. Isso aparece na seção "Categorias de ferramenta que faltam".

Prioridade: **A** protege algo difícil de desfazer, **B** evita retrabalho, **C** melhora a clareza.

## Gates por demanda

### chore

Nenhum gate novo. O gate `cho_ent_g1` ("Ainda é uma chore?") já tem 7 saídas e cobre os desvios que importam (muda comportamento, adiada, exige migração, mexe em contrato, remove algo usado, sinal de invasão); execução, testes, review e implantação vêm do `comum`. O que falta aqui é conteúdo, não decisão: subtarefas e categorias de ferramenta (ver tabela por demanda).

### descontinuacao

| # | Onde entra | Pergunta (condicao) | Papel | Apoio | Consultado | Aprova | Entradas | Ramos | Motivo | Prio |
|---|---|---|---|---|---|---|---|---|---|---|
| dsc_ava_g2 | Depois de `dsc_ava_g1` ramo "sim", antes de `dsc_avi_t1` | Existe alternativa que cubra o que os consumidores usam hoje? | arquiteto | pm | times_dependentes | | `mapa_de_consumidores` | sim: `dsc_avi_t1`; não: pausar e abrir demanda de feature para a alternativa | Descontinuar sem alternativa só empurra o problema para quem consome; hoje o fluxo anuncia o prazo sem checar | A |
| dsc_avi_g1 | Antes de `dsc_avi_t1` (anunciar) | A remoção fere contrato, prazo de retenção ou obrigação legal com algum cliente? | pm | suporte | stakeholder | | `mapa_de_consumidores` | sim: ajustar o prazo ou obter acordo antes de anunciar; não: `dsc_avi_t1` | Um prazo anunciado e depois corrigido custa mais confiança do que um prazo bem checado | A |
| dsc_avi_g2 | Depois de `dsc_avi_t2` | O prazo de transição acabou e os consumidores que restam estão dentro do limite aceito para remover? | pm | suporte | times_dependentes | tech_lead | `adocao_da_alternativa`, `mapa_de_consumidores` | sim: seguir para a remoção (`dsc_orq_c3`); não: estender o prazo ou escalar, voltando a `dsc_avi_t2` | A remoção é o passo difícil de desfazer, e hoje o fluxo segue direto do acompanhamento para a execução | A |

### divida_tecnica

| # | Onde entra | Pergunta (condicao) | Papel | Apoio | Consultado | Aprova | Entradas | Ramos | Motivo | Prio |
|---|---|---|---|---|---|---|---|---|---|---|
| dvt_pla_g1 | Depois de `dvt_pla_t1` | Os testes de caracterização cobrem os caminhos que a refatoração vai mexer e passam no código atual? | qa | dev | arquiteto | tech_lead | `testes_de_caracterizacao`, `mapa_da_divida` | sim: `dvt_pla_t2`; não: volta a `dvt_pla_t1` | A estratégia da demanda é refatorar protegido por esses testes; sem a checagem, o plano em passos pequenos parte de uma rede de proteção que ninguém confirmou | A |
| dvt_orq_g1 | Depois de `dvt_orq_c9` (monitoramento) | O indicador que justificou pagar a dívida melhorou? | tech_lead | pm | | | `custo_da_divida` | sim: encerrar; não: reavaliar a dívida (volta a `dvt_ava_t2`) | Sem fechar o ciclo, não se sabe se pagar a dívida valeu; alimenta as próximas decisões de `dvt_ava_g1` | B |

### seguranca

| # | Onde entra | Pergunta (condicao) | Papel | Apoio | Consultado | Aprova | Entradas | Ramos | Motivo | Prio |
|---|---|---|---|---|---|---|---|---|---|---|
| sec_tri_g3 | Depois de `sec_tri_t1` | Há segredo, chave ou credencial exposta (no código, em log ou em repositório)? | seguranca | devops | sre | | `achado_de_seguranca` | sim: rotacionar e revogar já, qualquer que seja a severidade (`sec_con_t1`); não: `sec_tri_t2` | Um segredo exposto em ambiente de baixa severidade ainda pode abrir tudo; hoje `sec_con_g1` só contém se a severidade é alta ou a exposição é pública | A |
| sec_con_g2 | Depois de `sec_con_t1` | A contenção reduziu a exposição e conseguimos provar? | seguranca | sre | devops | tech_lead | `contencao_de_seguranca`, `classificacao_de_risco` | sim: seguir para a correção; não: nova contenção ou escalar para incidente | O fluxo contém e segue; sem prova, a correção anda com a exposição ainda aberta | A |
| sec_div_g2 | Antes de `sec_div_t3` (publicar o aviso) | A correção já está disponível para todos os afetados, ou o prazo de divulgação coordenada venceu? | seguranca | pm | suporte | tech_lead | `achado_de_seguranca`, `codigo_da_correcao` | sim: publicar; não: aguardar ou avisar em privado os afetados | Divulgar antes da correção entrega o roteiro do ataque | A |
| sec_div_g3 | Depois de `sec_div_t3` | O achado revela uma classe de falha que pode existir em outros lugares? | seguranca | arquiteto | dev | | `achado_de_seguranca`, `classificacao_de_risco` | sim: abrir varredura de variantes; não: encerrar | Corrigir uma instância e esquecer a classe é a causa mais comum de a mesma falha voltar | B |

### spike

| # | Onde entra | Pergunta (condicao) | Papel | Apoio | Consultado | Aprova | Entradas | Ramos | Motivo | Prio |
|---|---|---|---|---|---|---|---|---|---|---|
| spk_def_g1 | Depois de `spk_def_t1` | A pergunta já tem resposta em fonte existente (documentação, benchmark ou outra equipe)? | tech_lead | arquiteto | | | `pergunta_do_spike` | sim: registrar a recomendação sem POC (pula `spk_poc`); não: `spk_def_t2` | O spike mais barato é o que não precisa de código | B |
| spk_def_g2 | Antes de `spk_poc_t1` | Está definido quem decide com base no resultado e até quando? | tech_lead | pm | stakeholder | | `pergunta_do_spike`, `timebox_do_spike` | sim: `spk_poc_t1`; não: definir o decisor antes de começar | Spike sem decisor produz recomendação que ninguém usa | B |

Ajuste de ramo (sem gate novo): `spk_rec_g1` ("A abordagem é viável?") hoje só tem sim e não. Proponho um terceiro ramo, **inconclusivo**: novo spike com timebox menor, ou decidir com o risco registrado.

### feature

| # | Onde entra | Pergunta (condicao) | Papel | Apoio | Consultado | Aprova | Entradas | Ramos | Motivo | Prio |
|---|---|---|---|---|---|---|---|---|---|---|
| feat_cls_g1 | Depois de `feat_cls_t1` | O escopo cabe numa entrega só, ou precisa de fatias com valor próprio? | pm | tech_lead | stakeholder | | `escopo_da_feature`, `card_do_epico` | cabe: seguir; não cabe: fatiar e priorizar a primeira fatia (volta a `feat_cls_t1`) | A classificação decide se é épico, mas nada obriga a fatiar antes da especificação | B |
| feat_spc_g3 | Antes de `feat_spc_t2` | A feature muda a interface que a pessoa usuária vê? | pm | designer | qa | | `requisitos_classificados`, `escopo_da_feature` | sim: designer entra com protótipo e critérios de acessibilidade antes do `requirements.md`; não: `feat_spc_t2` | Hoje o `designer` só aparece como papel possível na decomposição ("sem Designer nesta feature"), sem um ponto de decisão | B |

Avaliado e **não proposto**: gate de privacidade e de dados pessoais, porque `feat_cls_t1` já grava `exige_seguranca_reforcada` (autenticação, autorização, dados sensíveis), que aciona modelagem de ameaças e teste de intrusão no `comum`. Gate de liberação gradual já existe em `com_lib_g1`.

### bug

| # | Onde entra | Pergunta (condicao) | Papel | Apoio | Consultado | Aprova | Entradas | Ramos | Motivo | Prio |
|---|---|---|---|---|---|---|---|---|---|---|
| bug_tri_g6 | Antes de `bug_tri_g1` | Já existe bug aberto com o mesmo sintoma ou a mesma causa? | qa | suporte | | | `relato_do_bug`, `passos_de_reproducao` | sim: vincular ao existente, somar as evidências e fechar como duplicado; não: `bug_tri_g1` | A triagem é a entrada mais cara do fluxo; um duplicado gasta reprodução, triagem e priorização inteiras | B |
| bug_tri_g7 | Depois de `bug_tri_g2` | O defeito expõe dados ou permite acesso indevido? | qa | seguranca | | | `relato_do_bug`, `passos_de_reproducao`, `logs_do_bug` | sim: seguir pelo fluxo de segurança, em ramo restrito; não: `bug_tri_t4` | O bug só pergunta "é incidente?"; uma falha de segurança precisa de contenção e divulgação, que o fluxo de bug não tem | A |
| bug_cor_g1 | Depois de `bug_cor_t2` | Há dados de clientes já corrompidos ou perdidos que o código corrigido não conserta? | dev | engenheiro_de_dados | suporte | | `causa_raiz`, `estado_dos_dados`, `codigo_da_correcao` | sim: plano de reparo dos dados e comunicação ao afetado; não: seguir para a validação | O fluxo lê `estado_dos_dados` ao isolar a causa, mas depois corrige só o código, e o dado ruim continua no banco | A |
| bug_tri_g8 | Depois de `bug_tri_t4` | O defeito veio de uma entrega recente que pode ser revertida? | tech_lead | sre | | | `avaliacao_de_impacto`, `severidade_bug` | sim: reverter a entrega como mitigação enquanto corrige; não: seguir a prioridade | Reverter costuma ser mais rápido e seguro que um hotfix | B |

### incidente

| # | Onde entra | Pergunta (condicao) | Papel | Apoio | Consultado | Aprova | Entradas | Ramos | Motivo | Prio |
|---|---|---|---|---|---|---|---|---|---|---|
| inc_tri_g2 | Depois de `inc_tri_g1` ramo "sim" | Há sinal de causa maliciosa (acesso suspeito, dado vazado, ataque)? | sre | seguranca | | | `sinais_do_alerta`, `alerta_triado` | sim: acionar o fluxo de segurança em paralelo e preservar as evidências; não: `inc_cls` | Tratar ataque como falha técnica compromete as evidências e atrasa a contenção certa | A |
| inc_mit_g3 | Depois de `inc_mit_g1` ramo "sim" | Há perda ou corrupção de dados que exige restauração? | sre | engenheiro_de_dados | pm | | `registro_da_mitigacao`, `servico_restaurado` | sim: plano de restauração (backup ou ponto no tempo) e comunicação; não: `inc_mit_t2` | Serviço de volta não significa dado de volta; hoje a verificação olha estabilidade, não integridade | A |
| inc_com_g2 | Depois de `inc_com_g1` | Algum cliente tem SLA contratual violado ou há prazo legal de notificação? | pm | suporte | stakeholder | | `severidade`, `comunicado_do_incidente` | sim: comunicado formal no prazo; não: seguir a comunicação da severidade | A severidade define o ritmo do comunicado, mas não as obrigações com contrato ou lei | B |
| inc_enc_g1 | Antes de `inc_enc_t2` | As condições de encerramento estão cumpridas (estável, comunicado, correção da causa encaminhada)? | sre | tech_lead | | tech_lead | `verificacao_de_estabilidade`, `comunicado_do_incidente`, `relato_do_bug` | sim: `inc_enc_t2`; não: voltar à etapa pendente | O encerramento hoje não tem condição explícita; o aprendizado (post-mortem) depende de o incidente estar mesmo fechado | B |

## Categorias de ferramenta que faltam (para a spec `expandir-catalogo-ferramentas`)

O guia tem 17 `cf_*`. As tarefas das 12 demandas pedem as categorias abaixo, **todas já existentes no catálogo** (campo `categoria_catalogo`), mas sem `cf_*` no guia. Cada uma ficaria com `custo`, `beneficio` e `dependencia_fornecedor` a preencher, como as atuais.

| cf proposto | categoria_catalogo | Tarefas e gates que usariam |
|---|---|---|
| `cf_infraestrutura_como_codigo` | `infraestrutura_como_codigo` | `inf_pla_t1`, `inf_pla_g1` |
| `cf_containers_e_orquestracao` | `containers_orquestracao` | `inf_pla_t1`, implantação |
| `cf_seguranca_da_nuvem` | `seguranca_nuvem` | `inf_pla_g1`, `inf_pla_g2` |
| `cf_custos_de_nuvem` | `precos_custos_nuvem_ia` | `inf_pla_g4` |
| `cf_gerenciamento_de_segredos` | `gerenciamento_de_segredos` | `sec_tri_g3`, `sec_con_t1` |
| ~~`cf_resposta_a_vulnerabilidades`~~ (reusa `cf_seguranca_de_codigo`) | `sca_resposta_cve` | `sec_tri_t2`, dependências na `chore`, `dvt_ava_t1` |
| `cf_seguranca_ofensiva` | `seguranca_ofensiva` | `sec_tri_t2`, `sec_cor_t1` |
| `cf_gestao_de_incidentes` | `gestao_incidentes_on_call` | `inc_cmd`, `inc_esc`, `sec_con_t1` |
| `cf_pagina_de_status` | `status_incidentes` | `inc_com`, `dsc_avi_t1` |
| `cf_testes_de_carga` | `testes_carga_desempenho` | `tqa_orq_c5`, `mig_orq_c5` |
| `cf_testes_de_api_e_contrato` | `testes_documentacao_apis` | `mig_orq_c4`, `dsc_avi` |
| `cf_migracao_de_banco` | `migracao_administracao_banco` | `mig_ava_t2`, `bug_cor_g1`, `inc_mit_g3` |
| `cf_gateway_de_api` | `gateway_api_service_mesh` | `dsc_avi_t2` (versão, cota, desligamento gradual) |
| ~~`cf_logs_e_evidencias`~~ (reusa `cf_observabilidade`) | `logs_estruturados` | `bug_cor_t1`, `inc_tri_t1`, `sec_tri_t1` |
| `cf_qualidade_estatica_de_codigo` | `build_lint_formatacao` | `dvt_ava_t1`, `dvt_pla_g1` |
| `cf_ambientes_de_experimento` | `playgrounds_utilitarios_online` | `spk_poc_t1` |
| `cf_design_e_prototipacao` | `design_para_codigo` | `feat_spc_g3` |
| `cf_suporte_e_atendimento` | `suporte_atendimento` | `doc_esc_g1`, `bug_tri_g6`, `inc_com_g2`, `dsc_avi` |
| ~~`cf_publicacao_de_documentacao`~~ (reusa `cf_documentacao_e_diagramas`) | `documentacao_referencia` | `doc_pub_t1` |

Das 19 candidatas, 3 foram reusadas e 16 criadas (ver decisões). A regra do repositório segue: o nó aponta a categoria, e a categoria lista quem a declara. Nenhuma ferramenta concreta entra no fluxo.

## Artefatos que faltam ou não estão citados

Ids propostos, com `tipo` e `subtipo` da taxonomia fechada. Nenhum existe hoje nos 201 artefatos do guia.

| Demanda | Artefato proposto | tipo e subtipo | Para que serve | Gate ou tarefa |
|---|---|---|---|---|
| descontinuacao | `guia_de_migracao` | documento/guia | Passo a passo que o consumidor segue para sair do que será removido; hoje o aviso cita o guia, mas ele não existe como artefato | `dsc_avi_t1` |
| descontinuacao | `plano_de_remocao` | documento/plano | Data, escopo e reversão da remoção, com o limite de consumidores restantes | `dsc_avi_g2` |
| descontinuacao | `levantamento_de_obrigacoes` | documento/analise | Contratos, retenção e prazos legais que limitam a remoção | `dsc_avi_g1` |
| divida_tecnica | `decisao_sobre_a_divida` | documento/registro | Decisão de pagar ou adiar, com o motivo e a data de revisão | `dvt_ava_g1` (hoje o ramo "não" termina sem registro) |
| divida_tecnica | `resultado_da_divida` | documento/relatorio | O indicador antes e depois de pagar a dívida | `dvt_orq_g1` |
| seguranca | `registro_de_rotacao_de_segredos` | documento/registro | O que foi rotacionado, quando e por quem | `sec_tri_g3` |
| seguranca | `plano_de_divulgacao_coordenada` | documento/plano | Prazo acordado, quem é avisado e quando | `sec_div_g2` |
| seguranca | `analise_de_variantes` | documento/analise | Onde mais a mesma classe de falha pode existir | `sec_div_g3` |
| spike | `levantamento_de_fontes_existentes` | documento/analise | O que a documentação, os benchmarks e outras equipes já respondem | `spk_def_g1` |
| feature | `fatias_de_entrega` | documento/plano | As fatias com valor próprio e a ordem | `feat_cls_g1` |
| feature | `prototipo_e_criterios_de_acessibilidade` | documento/especificacao | O que o designer entrega antes do `requirements.md` | `feat_spc_g3` |
| bug | `plano_de_reparo_de_dados` | documento/plano | Como corrigir e conferir os dados já corrompidos | `bug_cor_g1` |
| incidente | `avaliacao_de_ameaca` | documento/analise | Sinais de causa maliciosa e evidências preservadas | `inc_tri_g2` |
| incidente | `plano_de_restauracao_de_dados` | documento/plano | Origem do backup, ponto no tempo e conferência | `inc_mit_g3` |
| incidente | `registro_de_notificacoes_obrigatorias` | acao/comunicacao | Quem foi notificado por contrato ou lei, e quando | `inc_com_g2` |

**Tarefas novas sugeridas** (não são gates, ficam para a Frente A): `dvt_ava`, registrar a decisão de adiar a dívida e quando rever; `sec_div`, varrer variantes quando `sec_div_g3` disser sim; `mig_orq`, reconciliar dados de origem e destino (já citada no documento anterior).

## Resumo

| Demanda | Gates hoje | Propostos | Prio A | Artefatos novos | Categorias novas que passaria a usar |
|---|---|---|---|---|---|
| chore | 1 | 0 | 0 | 0 | 1 |
| descontinuacao | 1 | 3 | 3 | 3 | 4 |
| divida_tecnica | 1 | 2 | 1 | 2 | 2 |
| seguranca | 4 | 4 | 3 | 3 | 5 |
| spike | 2 | 2 | 0 | 1 | 1 |
| feature | 8 | 2 | 0 | 2 | 1 |
| bug | 11 | 4 | 2 | 1 | 3 |
| incidente | 12 | 4 | 2 | 3 | 5 |
| **Total** | 40 | **21** | **11** | **15** | 19 candidatas únicas |

Somando as 4 demandas do documento anterior (11 gates), são **32 gates propostos** nas 12 demandas, 18 deles de prioridade A.

## Decisões do dono (2026-12-03)

1. **Ponte para segurança:** aprovada. `bug_tri_g7` e `inc_tri_g2` encaminham para o fluxo de `seguranca`, como o `bug` já faz com `feature` e `incidente`.
2. **Categorias de ferramenta:** criar todas as novas, reusando a que já existir para não duplicar. Na conferência, 3 das 19 já eram cobertas e foram **reusadas**: `cf_logs_e_evidencias` virou `cf_observabilidade` (já coleta logs, métricas e rastros), `cf_resposta_a_vulnerabilidades` virou `cf_seguranca_de_codigo` (já cobre dependências inseguras) e `cf_publicacao_de_documentacao` virou `cf_documentacao_e_diagramas` (`documentacao_referencia` é site de referência, não de publicação). As **16 restantes foram criadas** em `content/guide/catalogos/ferramentas.yaml`, cada descrição dizendo o que a separa da vizinha. O guia passa de 17 para 33 categorias.
3. **Ramo "inconclusivo"** no `spk_rec_g1`: aprovado (novo spike com timebox menor, ou decidir com o risco registrado).
4. **Papel jurídico:** não se cria. Em `dsc_avi_g1` o `pm` decide e consulta o `stakeholder`, que pode ser a pessoa do jurídico.

Os gates entram no YAML no PR de cada demanda (Frente A), com `npm run validate` conferindo `SEM_PAPEL`, `RACI_CONFLITO` e `APROVA_FORA_DE_GATEWAY`.
