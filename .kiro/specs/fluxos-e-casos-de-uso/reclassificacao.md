# Reclassificação dos casos de uso e das funcionalidades

Estado: proposta para aprovação do dono (tarefas 8 a 10 da spec). Nada foi movido. Gerado em 2026-12-04 a partir de `content/pt-BR/tools/use-cases/` (75 casos) e `content/pt-BR/ai/features/` (37 funcionalidades).

## O que a medição mostra

- 75 casos de uso em três grupos: **15 macros** (hubs de agrupamento, nível `macro`), **28 casos de tarefa** (`eixo: tarefa`, já descrevem o que se quer fazer, todos com 2 a 5 funcionalidades e categorias) e **32 cenários** (`eixo: cenario`, nomeados por setor e porte).
- Os 47 sem `funcionalidadesNecessarias` são exatamente os 15 macros e os 32 cenários. Os 15 sem categorias são exatamente os macros.
- Os 28 casos de tarefa não precisam de reclassificação. Os 15 macros são hubs: ficam sem funcionalidade e categoria própria por desenho, e as herdam dos filhos (proposta 2).
- O problema real está nos **32 cenários**: o nome e o id carregam o setor e o porte (`industria_media_empresa`), que são atributos (`segmentos`, `porte`) já presentes no arquivo.

## Proposta 1: renomear os 32 cenários para o que se quer fazer

Regras: o id e o nome passam a descrever a tarefa; `segmentos` e `porte` continuam como atributos (já existem); o id antigo vira redirecionamento em `content/ids.lock.json`; o `aliases` guarda o nome antigo para busca. As funcionalidades propostas são as que as variações do próprio caso já usam, sem inventar nenhuma (resolve os 32 sem funcionalidade). As categorias já existem.

| id atual | id proposto | nome proposto | macro de destino | segmentos / porte | funcionalidades (das variações) |
|---|---|---|---|---|---|
| `agencia_e_freelancer_pequena_empresa` | `entregar_projetos_de_design_e_sites` | Entregar projetos de design e sites para clientes | Negócio por setor | marketing-agencias / pequena | `geracao_de_imagem`, `geracao_de_codigo`, `automacao_de_workflow`, `integracao_de_apis` |
| `agronegocio_grande_empresa` | `analisar_safras_e_operacao_de_campo` | Analisar safras e integrar a operação de campo ao ERP | Negócio por setor | agro / grande | `integracao_de_apis`, `automacao_de_workflow`, `saida_estruturada`, `geracao_de_texto` |
| `bancos_e_seguros_grande_empresa` | `sustentar_sistemas_financeiros_em_escala` | Sustentar sistemas financeiros em escala | Negócio por setor | financeiro-fintech / grande | `integracao_de_apis`, `automacao_de_workflow`, `saida_estruturada`, `geracao_de_texto` |
| `casa_e_familia_pessoa_fisica` | `organizar_a_casa_e_proteger_a_familia` | Organizar a casa e proteger as contas da família | Vida pessoal | geral / pessoa-fisica | `automacao_de_workflow`, `integracao_de_apis`, `busca_semantica`, `geracao_de_embeddings` |
| `clinica_e_consultorio_pequena_empresa` | `organizar_atendimento_e_prontuario` | Organizar atendimento e prontuário protegendo dados sensíveis | Negócio por setor | saude / pequena | `automacao_de_workflow`, `integracao_de_apis`, `saida_estruturada`, `geracao_de_texto` |
| `comercio_local_pequena_empresa` | `controlar_vendas_e_estoque_de_loja_local` | Controlar vendas, estoque e nota fiscal de uma loja local | Negócio por setor | varejo-ecommerce / pequena | `integracao_de_apis`, `automacao_de_workflow`, `saida_estruturada` |
| `criacao_de_conteudo_pessoa_fisica` | `produzir_conteudo_para_redes_sociais` | Produzir conteúdo para redes sociais com baixo custo | Criação de conteúdo | midia-criadores / pessoa-fisica | `geracao_de_video`, `transcricao_de_audio`, `geracao_de_imagem`, `multimodal`, `geracao_de_audio` |
| `educacao_e_edtech_media_empresa` | `construir_produto_educacional` | Construir um produto educacional com métricas de aprendizagem | Negócio por setor | educacao / media | `geracao_de_codigo`, `integracao_de_apis`, `recuperacao_aumentada_rag`, `busca_semantica` |
| `estudos_e_carreira_pessoa_fisica` | `montar_trilha_de_estudos_em_tecnologia` | Montar uma trilha de estudos em tecnologia | Vida pessoal | educacao / pessoa-fisica | `geracao_de_codigo`, `raciocinio`, `busca_na_web`, `recuperacao_aumentada_rag` |
| `financas_pessoais_pessoa_fisica` | `controlar_financas_pessoais` | Controlar receitas, despesas e metas pessoais | Vida pessoal | geral / pessoa-fisica | `geracao_de_texto`, `saida_estruturada`, `integracao_de_apis` |
| `fintech_media_empresa` | `operar_produto_financeiro` | Operar um produto financeiro com dados consistentes e identidade segura | Negócio por setor | financeiro-fintech / media | `integracao_de_apis`, `automacao_de_workflow`, `saida_estruturada`, `geracao_de_texto` |
| `industria_e_supply_chain_grande_empresa` | `conectar_planta_fornecedores_e_financas` | Conectar planta, fornecedores e finanças ao ERP corporativo | Negócio por setor | industria, logistica / grande | `integracao_de_apis`, `automacao_de_workflow`, `saida_estruturada` |
| `industria_media_empresa` | `coletar_dados_do_chao_de_fabrica` | Coletar dados do chão de fábrica e integrá-los ao ERP | Negócio por setor | industria / media | `integracao_de_apis`, `automacao_de_workflow`, `saida_estruturada` |
| `infoproduto_e_curso_online_pequena_empresa` | `vender_e_entregar_curso_online` | Produzir, vender e entregar um curso online | Negócio por setor | educacao, midia-criadores / pequena | `geracao_de_texto`, `integracao_de_apis`, `geracao_de_video`, `transcricao_de_audio` |
| `logistica_media_empresa` | `rastrear_entregas_e_frotas` | Rastrear entregas e frotas em tempo real | Negócio por setor | logistica / media | `integracao_de_apis`, `automacao_de_workflow`, `geracao_de_codigo`, `edicao_de_codebase` |
| `loja_virtual_pequena_empresa` | `abrir_e_operar_loja_online` | Abrir e operar uma loja online | Negócio por setor | varejo-ecommerce / pequena | `geracao_de_texto`, `geracao_de_imagem`, `integracao_de_apis` |
| `marketing_e_midia_media_empresa` | `produzir_e_distribuir_conteudo_em_escala` | Produzir e distribuir conteúdo em escala | Negócio por setor | marketing-agencias / media | `geracao_de_texto`, `automacao_de_workflow`, `geracao_de_video`, `geracao_de_imagem` |
| `marketplace_e_plataformas_grande_empresa` | `conectar_vendedores_e_compradores_em_escala` | Conectar vendedores e compradores em escala | Negócio por setor | varejo-ecommerce, software-saas / grande | `integracao_de_apis`, `automacao_de_workflow`, `busca_semantica`, `geracao_de_embeddings` |
| `privacidade_e_seguranca_digital_pessoa_fisica` | `proteger_contas_e_navegacao_pessoais` | Proteger contas, autenticação e navegação pessoais | Vida pessoal | geral / pessoa-fisica | `saida_estruturada`, `geracao_de_texto` |
| `restaurante_e_delivery_pequena_empresa` | `gerir_pedidos_e_entrega_de_restaurante` | Gerir pedidos, estoque e relacionamento de restaurante e delivery | Negócio por setor | alimentacao / pequena | `integracao_de_apis`, `automacao_de_workflow`, `geracao_de_texto` |
| `saude_e_farmaceutico_grande_empresa` | `analisar_dados_clinicos_e_de_pesquisa` | Analisar dados clínicos e de pesquisa com rastreabilidade | Negócio por setor | saude / grande | `raciocinio`, `contexto_longo`, `saida_estruturada`, `geracao_de_texto` |
| `saude_e_hospitais_media_empresa` | `hospedar_sistemas_de_saude_com_seguranca` | Hospedar sistemas de saúde com segurança e indicadores | Negócio por setor | saude / media | `saida_estruturada`, `geracao_de_texto` |
| `saude_e_rotina_pessoa_fisica` | `acompanhar_sono_atividade_e_habitos` | Acompanhar sono, atividade e hábitos | Vida pessoal | saude / pessoa-fisica | `automacao_de_workflow`, `integracao_de_apis`, `geracao_de_texto` |
| `servicos_profissionais_pequena_empresa` | `estruturar_escritorio_de_servicos` | Estruturar um escritório de serviços profissionais | Negócio por setor | servicos-profissionais / pequena | `saida_estruturada`, `geracao_de_texto`, `recuperacao_aumentada_rag`, `busca_semantica` |
| `setor_publico_grande_empresa` | `prover_servicos_digitais_publicos` | Prover serviços digitais públicos com software aberto | Negócio por setor | setor-publico / grande | `saida_estruturada`, `geracao_de_texto` |
| `software_b2b_media_empresa` | `entregar_produto_b2b` | Entregar um produto B2B com pipeline, flags e suporte | Negócio por setor | software-saas / media | `automacao_de_workflow`, `integracao_de_apis`, `tracing` |
| `startup_saas_inicial_pequena_empresa` | `lancar_produto_saas_com_pouca_equipe` | Lançar um produto SaaS com pouca equipe | Negócio por setor | software-saas / pequena | `geracao_de_codigo`, `edicao_de_codebase`, `deploy_gerenciado`, `integracao_de_apis` |
| `telecom_grande_empresa` | `tratar_eventos_e_telemetria_de_rede` | Tratar eventos e telemetria de rede em escala | Negócio por setor | geral / grande | `integracao_de_apis`, `tracing`, `avaliacao_de_qualidade` |
| `trabalho_remoto_pessoa_fisica` | `organizar_o_trabalho_remoto` | Organizar tarefas, reuniões e decisões do trabalho remoto | Produtividade e trabalho | servicos-profissionais / pessoa-fisica | `transcricao_de_audio`, `geracao_de_texto`, `automacao_de_workflow` |
| `varejo_de_grande_escala_grande_empresa` | `operar_varejo_com_picos_sazonais` | Operar varejo online com volume alto e picos sazonais | Negócio por setor | varejo-ecommerce / grande | `integracao_de_apis`, `automacao_de_workflow`, `busca_semantica`, `tracing` |
| `varejo_omnichannel_media_empresa` | `integrar_loja_fisica_e_online` | Integrar loja física e online com catálogo e estoque únicos | Negócio por setor | varejo-ecommerce / media | `integracao_de_apis`, `automacao_de_workflow`, `busca_semantica` |
| `viagem_pessoa_fisica` | `planejar_e_viver_uma_viagem` | Planejar roteiros e manter documentos seguros em viagem | Vida pessoal | turismo-hotelaria / pessoa-fisica | `busca_na_web`, `geracao_de_texto`, `voz_em_tempo_real` |

Observação: 4 macros recebem os cenários: "Negócio por setor" (hoje `negocios_por_porte_e_segmento`, que sugiro renomear porque "por porte" deixa de ser eixo de agrupamento), "Vida pessoal", "Criação de conteúdo" e "Produtividade e trabalho". `trabalho_remoto_pessoa_fisica` e `criacao_de_conteudo_pessoa_fisica` já apontavam para esses dois últimos.

## Proposta 2: macros

1. Manter os 15 macros sem funcionalidades e categorias próprias, e a página do macro listar as dos filhos (derivado, sem copiar: "uma nota, um tipo").
2. Renomear `escrita_e_documentos_macro` para `escrita_e_documentos` (o "(macro)" no nome é ruído).
3. Renomear `negocios_por_porte_e_segmento` para `negocio_por_setor` (ver observação acima).

## Proposta 3: funcionalidades (37 notas, 27 usadas)

Todas têm descrição. Revisão como conjunto:

| situação | funcionalidades | proposta |
|---|---|---|
| Nunca usada em caso nem em variação (8) | `checkpoints_de_estado`, `comparacao_de_modelos`, `decisao_tipada_com_confianca`, `fine_tuning`, `mcp`, `multiagente`, `orquestracao_de_fluxos`, `web_scraping_funcionalidade` | Manter: são referenciadas em 17 a 46 outras notas (ferramentas), só não entram em caso de uso. Não apagar. |
| Usada uma vez (4) | `autocomplete_de_codigo`, `quantizacao_de_modelos`, `geracao_de_audio` (só variação), `uso_de_computador` | Manter, são capacidades distintas. `geracao_de_audio` tem a descrição mais curta (42 caracteres): ampliar. |
| Próximas entre si | `orquestracao_de_fluxos` e `automacao_de_workflow` | Decisão sua: fundir (orquestração vira variante de automação) ou manter (agente que orquestra versus fluxo de integração). Recomendo manter e deixar clara a diferença na descrição. |
| Próximas entre si | `tool_use_funcionalidade`, `mcp`, `integracao_de_apis` | Manter as três; ajustar as descrições para marcar a fronteira (o modelo chama ferramenta; o protocolo que expõe ferramentas; o sistema conecta-se a uma API). |
| Próximas entre si | `busca_semantica`, `recuperacao_aumentada_rag`, `geracao_de_embeddings` | Manter: camadas diferentes (técnica, padrão, insumo). |
| Descrição curta (< 50 caracteres) | `geracao_de_audio` (42), `web_scraping_funcionalidade` (49) | Ampliar. |

Nenhuma fusão obrigatória. A única que peço sua decisão é `orquestracao_de_fluxos` com `automacao_de_workflow`.

## O que preciso de você

1. Aprovar (ou ajustar) os 32 nomes e ids da proposta 1.
2. Aprovar a proposta 2 (macros).
3. Decidir `orquestracao_de_fluxos` versus `automacao_de_workflow` (recomendação: manter).

Depois da aprovação: aplicar em PRs pequenos (tarefa 9, por grupo de macro, com redirecionamento no `ids.lock.json`) e completar as definições (tarefa 10).
