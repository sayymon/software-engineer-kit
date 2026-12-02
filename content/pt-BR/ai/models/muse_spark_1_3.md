---
id: muse_spark_1_3
tipo: modelo
nome: Muse Spark 1.3
aliases: []
familia: Muse
empresa: "[[meta_ai|Meta AI]]"
lancamento: 2026-09-02
status: ativo
idModeloApi: muse-spark-1.3
contextoTokens: 1000000
saidaMaxTokens: não verificado
modalidadesEntrada:
  - texto
  - imagem
modalidadesSaida:
  - texto
precoEntradaUSD: não verificado
precoSaidaUSD: não verificado
precoCacheUSD: não verificado
licenca: Proprietária
disponibilidade:
  - api
ferramentas:
  - "[[llama|Llama]]"
categorias:
  - "[[modelo_fundacional|Modelo fundacional]]"
funcionalidades:
  - "[[geracao_de_texto|Geração de texto]]"
  - "[[raciocinio|Raciocínio]]"
  - "[[geracao_de_codigo|Geração de código]]"
  - "[[edicao_de_codebase|Edição de codebase]]"
  - "[[tool_use_funcionalidade|Tool use]]"
  - "[[multimodal|Multimodal]]"
  - "[[saida_estruturada|Saída estruturada]]"
  - "[[contexto_longo|Contexto longo]]"
casosDeUso:
  - "[[chat_e_assistente_geral|Chat e assistente geral]]"
  - "[[programacao_em_par|Programação em par]]"
  - "[[refatoracao_de_codigo|Refatoração de código]]"
  - "[[revisao_de_codigo|Revisão de código]]"
  - "[[construcao_de_agentes|Construção de agentes]]"
  - "[[geracao_de_conteudo|Geração de conteúdo]]"
benchmarks: []
dataVerificacao: 2026-11-20
fontePreco: https://llama.developer.meta.com/docs/models
tags:
  - modelo
  - ia
  - llm
---
# Muse Spark 1.3
## Informações Básicas
- **Família:** Muse
- **Empresa:** [[meta_ai|Meta AI]]
- **Lançamento:** 2026-09-02
- **Status:** ativo
- **ID na API:** muse-spark-1.3
- **Disponibilidade:** api
## Descrição
Versão hospedada e de pesos fechados da família Muse (lançada em 2026-04-08 com a primeira versão, atualizada até a 1.3), vendida pela Meta Model API.

Veículos independentes reportam US$ 1,25 de entrada e US$ 4,25 de saída por 1M tokens, valores que a página oficial da Meta não pôde confirmar neste levantamento. A data é a do lançamento da versão 1.3 segundo imprensa.
## Especificações
- **Janela de contexto:** 1.000.000 tokens
- **Saída máxima:** não verificado tokens
- **Modalidades de entrada:** texto, imagem
- **Modalidades de saída:** texto
- **Licença:** Proprietária
## Preço (USD por 1M tokens)
- **Entrada:** não verificado
- **Saída:** não verificado
- **Cache:** não verificado
- **Fonte:** https://llama.developer.meta.com/docs/models (verificado em 2026-11-20)
- **Observação:** Página oficial da Meta sem tabela de preços acessível em 2026-11-20. Valor de apoio (endpoint operado pela Meta no OpenRouter) fica fora da nota até a confirmação na página oficial.
## Quando Utilizar
- Quem quer o modelo mais recente da Meta via API
### Quando NÃO utilizar
- Quem precisa de pesos abertos (use [[muse_spark_open|Muse Spark Open]])
## Casos de uso e funcionalidades
- **Casos de uso:** [[chat_e_assistente_geral|Chat e assistente geral]], [[programacao_em_par|Programação em par]], [[refatoracao_de_codigo|Refatoração de código]], [[revisao_de_codigo|Revisão de código]], [[construcao_de_agentes|Construção de agentes]], [[geracao_de_conteudo|Geração de conteúdo]]
- **Funcionalidades:** [[geracao_de_texto|Geração de texto]], [[raciocinio|Raciocínio]], [[geracao_de_codigo|Geração de código]], [[edicao_de_codebase|Edição de codebase]], [[tool_use_funcionalidade|Tool use]], [[multimodal|Multimodal]], [[saida_estruturada|Saída estruturada]], [[contexto_longo|Contexto longo]]
- **Categorias:** [[modelo_fundacional|Modelo fundacional]]
## Alternativas
- [[muse_spark_open|Muse Spark Open]] - mesma família
- [[claude_sonnet_5_5|Claude Sonnet 5.5]] - alternativa de outro fornecedor
## Relacionamentos
- **Empresa:** [[meta_ai|Meta AI]]
- **Ferramentas:** [[llama|Llama]]
- **Mapa:** [[hub_ai_tools|Mapa de Ferramentas de IA]]
- **Índice:** Modelos de IA
