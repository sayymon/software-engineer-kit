# Gates propostos para as demandas sem gate

Estado: **aprovado pelo dono em 2026-12-03**, com duas perguntas reescritas (`doc_esc_g1` e `inf_pla_g1`); as outras 9 foram aprovadas como estavam, inclusive as de prioridade B e o gate de custo próprio da infraestrutura. Spec `fluxos-e-casos-de-uso`, tarefa 2c, Requirement 3B. Nada disto está no YAML ainda: os gates entram no PR de cada demanda (Frente A), junto com perguntas, subtarefas e RACI.

## Como a varredura foi feita

`documentacao`, `infraestrutura`, `migracao` e `teste_qa` não têm nenhum gate próprio, mas **não andam sem gate**: a raia de orquestração chama raias comuns, e é nelas que moram os 30 gates do `comum`. Antes de propor, conferi o que o `comum` já decide, para não duplicar:

| Decisão | Gate que já existe |
|---|---|
| Pronto para começar | `com_pro_g1` (Definition of Ready) |
| Testes automatizados passaram | `com_val_g1` |
| Muda uma jornada de usuário | `com_e2e_g1` e `com_e2e_g2` |
| Há requisito de performance | `com_prf_g1` e `com_prf_g2` |
| Vulnerabilidade alta ou crítica aberta | `com_seg_g1` |
| Revisão humana aprovou | `com_rev_g1` |
| Janela crítica, evento ou sazonalidade | `com_etg_g1` |
| Checklist de implantação verde | `com_etg_g2` |
| Incidente ou degradação após a entrega | `com_mon_g1`, `com_mon_g2` |
| Dentro do orçamento (construir, comprar, assinar) | `com_dcs_g1` |

Os gates abaixo cobrem o que é **específico** da demanda e que nenhuma raia comum decide. A coluna "Aprova" só tem valor em gate de qualidade (regra do contrato: `aprova` fora de gate de qualidade gera aviso).

## Propostas

Prioridade: **A** protege algo difícil de desfazer, **B** evita retrabalho, **C** melhora a clareza.

### documentacao

| #          | Onde entra                                    | Pergunta (condicao)                                                 | Papel     | Apoio | Consultado                | Aprova    | Entradas                                                              | Ramos                                                                                                                            | Motivo                                                                                                                                  | Prio |
| ---------- | --------------------------------------------- | ------------------------------------------------------------------- | --------- | ----- | ------------------------- | --------- | --------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| doc_pla_g1 | Depois de `doc_pla_s0`, antes de `doc_pla_t1` | Já existe documento que cobre este assunto?                         | tech_lead | dev   | pm                        |           | **novo** `levantamento_de_documentacao_existente` (documento/analise) | cobre por completo: fim "Já documentado"; cobre em parte: atualizar o existente (`doc_pla_t1`); não existe: criar (`doc_pla_t1`) | Evita documento duplicado ou concorrente com outra fonte de verdade; é o espelho do `levantamento_de_reuso` da feature                  | B    |
| doc_esc_g1 | Depois de `doc_esc_t2` | Quem vai usar o documento (suporte e atendimento, CX e CS, o stakeholder ou quem faz a comunicação externa) conseguiu fazer o que o documento promete sem pedir ajuda ao autor? | pm | suporte | stakeholder | tech_lead | `documentacao_escrita`, `documentacao_validada` | sim, sem pedir ajuda: `doc_esc_e1`; não, travou ou pediu ajuda: volta a `doc_esc_t1`, registrando onde travou | Hoje a validação termina em "Documentação pronta" sem decidir se passou; o retorno só ocorre depois do review humano, tarde e mais caro. Decide o `pm` porque o público costuma ser externo ao time de engenharia; `suporte` e `stakeholder` testam o texto na prática | A |

Não propus gate na publicação: a decisão de revisar já está em `com_rev_g1` (chamada `doc_orq_c3`) e o aviso é só uma comunicação (`aviso_de_documentacao`).

### infraestrutura

| #          | Onde entra                                    | Pergunta (condicao)                                              | Papel  | Apoio     | Consultado            | Aprova                | Entradas                                        | Ramos                                                                              | Motivo                                                                                                                                                                                                             | Prio |
| ---------- | --------------------------------------------- | ---------------------------------------------------------------- | ------ | --------- | --------------------- | --------------------- | ----------------------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---- |
| inf_pla_g1 | Depois de `inf_pla_t1`, antes de `inf_pla_t2` | Ao simular a mudança sem aplicá-la (o plano de execução da ferramenta de infraestrutura como código), a lista de alterações é exatamente a que o código pretendia, sem nenhuma alteração a mais? | devops | seguranca | arquiteto | | `mudanca_de_infraestrutura` | sim, só o previsto: `inf_pla_t2`; não, há alteração inesperada: investigar a origem e voltar a `inf_pla_t1` | A simulação é o ponto de revisão mais barato: ela mostra o que mudaria de verdade. Uma alteração que o código não pediu costuma significar que alguém mexeu no ambiente por fora do código (a chamada deriva), e aplicar assim desfaz ou sobrescreve essa mudança sem ninguém saber | A |
| inf_pla_g2 | Depois de `inf_pla_t2`                        | A mudança apaga ou substitui recurso, dado, rede ou identidade?  | devops | seguranca | sre                   | arquiteto             | `mudanca_de_infraestrutura`, `plano_de_mudanca` | sim: exige restauração testada e aprovação, depois `inf_pla_e1`; não: `inf_pla_e1` | Mudança destrutiva ou irreversível não deve seguir na mesma trilha de uma mudança aditiva                                                                                                                          | A    |
| inf_pla_g3 | Depois de `inf_pla_t2`                        | O rollback foi exercitado em ambiente não produtivo?             | sre    | devops    |                       |                       | `plano_de_mudanca`, `ambiente_de_dr`            | sim: `inf_pla_e1`; não: volta a `inf_pla_t2`                                       | O `plano_de_mudanca` fala em "passos para voltar", mas nada garante que alguém os executou antes                                                                                                                   | A    |
| inf_pla_g4 | Depois de `inf_pla_t2`                        | O custo mensal estimado cabe no orçamento?                       | devops |           | gerente_de_engenharia | gerente_de_engenharia | `plano_de_mudanca`, `relatorio_de_custo`        | sim: `inf_pla_e1`; não, fora do orçamento: volta a `inf_pla_t1`                    | Infraestrutura nova costuma mudar a conta; o gate de orçamento já existe para construir, comprar ou assinar (`com_dcs_g1`), mas não cobre mudança de infraestrutura (usa a mesma terminologia "fora do orçamento") | B    |

### migracao

| # | Onde entra | Pergunta (condicao) | Papel | Apoio | Consultado | Aprova | Entradas | Ramos | Motivo | Prio |
|---|---|---|---|---|---|---|---|---|---|---|
| mig_ava_g1 | Depois de `mig_ava_t2` | Cada passo do plano tem caminho de volta? | arquiteto | dev | sre | tech_lead | `plano_de_migracao`, `inventario_da_migracao` | sim: `mig_ava_e1`; não: volta a `mig_ava_t2` | A estratégia da demanda é "expandir e contrair para sempre existir caminho de volta", mas isso só está no texto, não numa decisão | A |
| mig_lim_g1 | Antes de `mig_lim_t1` | O caminho novo está provado em produção e ninguém mais lê do legado? | sre | dev | arquiteto | tech_lead | `plano_de_migracao`, `inventario_da_migracao` | sim: `mig_lim_t1`; não: segue observando (retorno ao monitoramento) | Remover o caminho antigo é o passo irreversível; hoje `mig_orq_c9` segue direto do monitoramento para a limpeza | A |
| mig_ava_g2 | Depois de `mig_ava_t1` | O inventário achou consumidor ou dado fora do escopo da equipe? | arquiteto | pm | times dependentes | | `inventario_da_migracao` | sim: alinhar com o time dependente antes de planejar; não: `mig_ava_t2` | Time dependente é a causa clássica de migração que quebra outro time; hoje não há ponto que force a conversa | B |

Avaliado e **não proposto**: a pergunta "exige janela, indisponibilidade ou congelamento de escrita?" repetiria `com_etg_g1` (janela crítica), que já está na implantação (`mig_orq_c7`). Uma verificação de reconciliação dos dados exigiria uma tarefa nova ("Reconciliar origem e destino"), então fica para a Frente A, quando o conteúdo de `migracao` for escrito.

### teste_qa

| # | Onde entra | Pergunta (condicao) | Papel | Apoio | Consultado | Aprova | Entradas | Ramos | Motivo | Prio |
|---|---|---|---|---|---|---|---|---|---|---|
| tqa_est_g1 | Depois de `tqa_est_t2` | Alguma lacuna de risco alto exige mudar o código para ficar testável? | qa | dev | arquiteto | | `mapa_de_cobertura`, `estrategia_de_testes` | sim: abrir demanda de dívida técnica e seguir com o que for testável; não: `tqa_est_e1` | Lacuna de risco alto sem testabilidade não se resolve escrevendo teste; o gate liga `teste_qa` a `divida_tecnica` | B |
| tqa_orq_g1 | Depois de `tqa_orq_c5`, antes do review | As lacunas priorizadas foram cobertas e a suíte segue estável (sem teste instável novo)? | qa | dev | | tech_lead | `mapa_de_cobertura`, `estrategia_de_testes` | sim: `tqa_orq_c6`; não: volta a `tqa_orq_c2` | `com_val_g1` só diz que os testes passaram; ninguém decide se o que a estratégia pediu foi de fato coberto | A |

Avaliado e **não proposto**: "o risco justifica teste de ponta a ponta ou de performance?", porque `com_e2e_g1` e `com_prf_g1` já decidem isso nas chamadas `tqa_orq_c4` e `tqa_orq_c5`.

## Resumo

| Demanda | Gates hoje | Propostos | Prioridade A | Artefato novo | Tarefa nova |
|---|---|---|---|---|---|
| documentacao | 0 | 2 | 1 | 1 (`levantamento_de_documentacao_existente`) | 0 |
| infraestrutura | 0 | 4 | 3 | 0 | 0 |
| migracao | 0 | 3 | 2 | 0 | 0 |
| teste_qa | 0 | 2 | 1 | 0 | 0 |
| **Total** | 0 | **11** | **7** | **1** | **0** |

## Decisões do dono (2026-12-03)

- `doc_esc_g1`: pergunta reescrita citando suporte e atendimento, CX e CS, stakeholder e comunicação externa. O catálogo de papéis não tem "comunicação", então ela fica com `pm` (decide) e `stakeholder` (consultado), com `suporte` como apoio.
- `inf_pla_g1`: pergunta reescrita sem o termo "deriva" na frase; o conceito fica explicado no motivo.
- Demais linhas: aprovadas como propostas. Isso fecha as 3 dúvidas abertas: `inf_pla_g4` fica como gate próprio da infraestrutura, e `mig_ava_g2` e `tqa_est_g1` (prioridade B) entram junto com a Frente A.
- Os gates entram no YAML no PR de cada demanda, com `npm run validate` conferindo `SEM_PAPEL`, `RACI_CONFLITO` e `APROVA_FORA_DE_GATEWAY`.
