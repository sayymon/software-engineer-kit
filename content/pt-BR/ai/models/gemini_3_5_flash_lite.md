---
id: gemini_3_5_flash_lite
tipo: modelo
nome: Gemini 3.5 Flash-Lite
aliases: []
familia: Gemini
empresa: "[[google|Google]]"
lancamento: 2026-07-21
status: ativo
idModeloApi: gemini-3.5-flash-lite
contextoTokens: 1048576
saidaMaxTokens: 65536
modalidadesEntrada:
  - texto
  - imagem
  - audio
  - video
  - pdf
modalidadesSaida:
  - texto
precoEntradaUSD: 0.3
precoSaidaUSD: 2.5
precoCacheUSD: 0.03
licenca: Proprietária
disponibilidade:
  - api
ferramentas:
  - "[[gemini|Gemini]]"
categorias:
  - "[[modelo_fundacional|Modelo fundacional]]"
funcionalidades:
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
  - "[[analise_de_documentos_e_imagens|Análise de documentos e imagens]]"
  - "[[observabilidade_em_producao|Observabilidade em produção]]"
benchmarks:
  - "[[jevbench|JevBench]]"
  - "[[video_mme|Video-MME]]"
dataVerificacao: 2026-11-20
fontePreco: https://ai.google.dev/gemini-api/docs/pricing
tags:
  - modelo
  - ia
  - llm
---
# Gemini 3.5 Flash-Lite
## Informações Básicas
- **Família:** [[gemini|Gemini]]
- **Empresa:** [[google|Google]]
- **Lançamento:** 2026-07-21
- **Status:** ativo
- **ID na API:** gemini-3.5-flash-lite
- **Disponibilidade:** api
## Descrição
Modelo 3.5 mais rápido e barato da [[google|Google]], para execução de alto volume.
## Especificações
- **Janela de contexto:** 1.048.576 tokens
- **Saída máxima:** 65.536 tokens
- **Modalidades de entrada:** texto, imagem, audio, video, pdf
- **Modalidades de saída:** texto
- **Licença:** Proprietária
## Preço (USD por 1M tokens)
- **Entrada:** US$ 0,30
- **Saída:** US$ 2,50
- **Cache:** US$ 0,03
- **Fonte:** https://ai.google.dev/gemini-api/docs/pricing (verificado em 2026-11-20)
## Quando Utilizar
- Classificação, extração e resumo em escala
- Multimodal barato com contexto de 1M
### Quando NÃO utilizar
- Raciocínio profundo
## Casos de uso e funcionalidades
- **Casos de uso:** [[classificacao_e_extracao_em_alto_volume|Classificação e extração em alto volume]], [[resumo_de_documentos|Resumo de documentos]], [[analise_de_sentimento|Análise de sentimento]], [[traducao_de_textos|Tradução de textos]], [[chat_e_assistente_geral|Chat e assistente geral]], [[analise_de_documentos_e_imagens|Análise de documentos e imagens]]
- **Funcionalidades:** [[geracao_de_texto|Geração de texto]], [[tool_use_funcionalidade|Tool use]], [[saida_estruturada|Saída estruturada]], [[multimodal|Multimodal]], [[contexto_longo|Contexto longo]]
- **Categorias:** [[modelo_fundacional|Modelo fundacional]]
## Alternativas
- [[claude_haiku_5_5|Claude Haiku 5.5]] - alternativa de outro fornecedor
- [[gpt_6_luna|GPT-6 Luna]] - alternativa de outro fornecedor
## Relacionamentos
- **Empresa:** [[google|Google]]
- **Ferramentas:** [[gemini|Gemini]]
- **Mapa:** [[hub_ai_tools|Mapa de Ferramentas de IA]]
- **Índice:** Modelos de IA
