---
id: gpt_6_luna
tipo: modelo
nome: GPT-6 Luna
aliases: []
familia: GPT
empresa: "[[openai|OpenAI]]"
lancamento: 2026-09-22
status: ativo
idModeloApi: gpt-6-luna
contextoTokens: 1050000
saidaMaxTokens: 128000
modalidadesEntrada:
  - texto
  - imagem
modalidadesSaida:
  - texto
precoEntradaUSD: 0.1
precoSaidaUSD: 0.5
precoCacheUSD: 0.01
licenca: Proprietária
disponibilidade:
  - api
  - assinatura
ferramentas:
  - "[[chatgpt|ChatGPT]]"
  - "[[openai_decisions_api|OpenAI Decisions API]]"
categorias:
  - "[[modelo_fundacional|Modelo fundacional]]"
  - "[[modelo_decisao|Modelo de decisão]]"
funcionalidades:
  - "[[decisao_tipada_com_confianca|Decisão tipada com confiança]]"
  - "[[geracao_de_texto|Geração de texto]]"
  - "[[tool_use_funcionalidade|Tool use]]"
  - "[[saida_estruturada|Saída estruturada]]"
  - "[[multimodal|Multimodal]]"
  - "[[contexto_longo|Contexto longo]]"
casosDeUso:
  - "[[classificacao_e_extracao_em_alto_volume|Classificação e extração em alto volume]]"
  - "[[resumo_de_documentos|Resumo de documentos]]"
  - "[[analise_de_sentimento|Análise de sentimento]]"
  - "[[traducao_de_textos|Tradução de textos]]"
  - "[[chat_e_assistente_geral|Chat e assistente geral]]"
  - "[[modelos_de_decisao_e_fine_tuning|Modelos de decisão e fine-tuning]]"
benchmarks:
  - "[[jevbench|JevBench]]"
  - "[[when2call|When2Call]]"
dataVerificacao: 2026-11-20
fontePreco: https://developers.openai.com/api/docs/pricing
tags:
  - modelo
  - ia
  - llm
destaques:
  - categoria: modelo_decisao
    nivel: qualidade-maxima
    criterio: não verificado
  - casoDeUso: classificacao_e_extracao_em_alto_volume
    nivel: qualidade-maxima
    criterio: não verificado
  - casoDeUso: classificacao_e_extracao_em_alto_volume
    variacao: classif-moderacao-conteudo
    nivel: qualidade-maxima
    criterio: não verificado
  - casoDeUso: modelos_de_decisao_e_fine_tuning
    nivel: qualidade-maxima
    criterio: não verificado
---
# GPT-6 Luna
## Informações Básicas
- **Família:** GPT
- **Empresa:** [[openai|OpenAI]]
- **Lançamento:** 2026-09-22
- **Status:** ativo
- **ID na API:** gpt-6-luna
- **Disponibilidade:** api, assinatura
## Descrição
Modelo mais eficiente da família GPT-6, para tarefas focadas e de alto volume. Também é o modelo da [[openai_decisions_api|Decisions API]] (respostas tipadas rápidas). Aceita até 400 perguntas por chamada.
## Especificações
- **Janela de contexto:** 1.050.000 tokens
- **Saída máxima:** 128.000 tokens
- **Modalidades de entrada:** texto, imagem
- **Modalidades de saída:** texto
- **Licença:** Proprietária
## Preço (USD por 1M tokens)
- **Entrada:** US$ 0,10
- **Saída:** US$ 0,50
- **Cache:** US$ 0,01
- **Fonte:** https://developers.openai.com/api/docs/pricing (verificado em 2026-11-20)
## Quando Utilizar
- Classificação, extração e roteamento em volume
- Respostas tipadas rápidas na [[openai_decisions_api|Decisions API]]
- Etapas baratas de pipelines
### Quando NÃO utilizar
- Raciocínio e programação difíceis
## Casos de uso e funcionalidades
- **Casos de uso:** [[classificacao_e_extracao_em_alto_volume|Classificação e extração em alto volume]], [[resumo_de_documentos|Resumo de documentos]], [[analise_de_sentimento|Análise de sentimento]], [[traducao_de_textos|Tradução de textos]], [[chat_e_assistente_geral|Chat e assistente geral]]
- **Funcionalidades:** [[geracao_de_texto|Geração de texto]], [[tool_use_funcionalidade|Tool use]], [[saida_estruturada|Saída estruturada]], [[multimodal|Multimodal]], [[contexto_longo|Contexto longo]]
- **Categorias:** [[modelo_fundacional|Modelo fundacional]]
## Alternativas
- [[claude_haiku_5_5|Claude Haiku 5.5]] - alternativa de outro fornecedor
- [[gemini_3_5_flash_lite|Gemini 3.5 Flash-Lite]] - alternativa de outro fornecedor
- [[qwen3_8_flash|Qwen3.8-Flash]] - alternativa de outro fornecedor
## Relacionamentos
- **Empresa:** [[openai|OpenAI]]
- **Ferramentas:** [[chatgpt|ChatGPT]]
- **Mapa:** [[hub_ai_tools|Mapa de Ferramentas de IA]]
- **Índice:** Modelos de IA
