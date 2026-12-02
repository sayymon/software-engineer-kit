---
id: gemini_4_carbon
tipo: modelo
nome: Gemini 4 Carbon
aliases: []
familia: Gemini
empresa: "[[google|Google]]"
lancamento: 2026-11-10
status: ativo
idModeloApi: gemini-4-carbon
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
precoEntradaUSD: 2
precoSaidaUSD: 10
precoCacheUSD: 0.1
licenca: Proprietária
disponibilidade:
  - api
  - assinatura
ferramentas:
  - "[[gemini|Gemini]]"
categorias:
  - "[[modelo_fundacional|Modelo fundacional]]"
funcionalidades:
  - "[[raciocinio|Raciocínio]]"
  - "[[geracao_de_codigo|Geração de código]]"
  - "[[edicao_de_codebase|Edição de codebase]]"
  - "[[tool_use_funcionalidade|Tool use]]"
  - "[[multimodal|Multimodal]]"
  - "[[contexto_longo|Contexto longo]]"
  - "[[uso_de_computador|Uso de computador]]"
casosDeUso:
  - "[[raciocinio_complexo_e_matematica|Raciocínio complexo e matemática]]"
  - "[[agentes_autonomos_de_longa_duracao|Agentes autônomos de longa duração]]"
  - "[[programacao_em_par|Programação em par]]"
  - "[[analise_de_documentos_e_imagens|Análise de documentos e imagens]]"
  - "[[pesquisa_aprofundada|Pesquisa aprofundada]]"
benchmarks:
  - "[[terminal_bench_2_0|Terminal-Bench 2.0]]"
  - "[[osworld_verified|OSWorld-Verified]]"
  - "[[lmarena_text|LMArena Text]]"
dataVerificacao: 2026-11-20
fontePreco: https://ai.google.dev/gemini-api/docs/pricing
tags:
  - modelo
  - ia
  - llm
destaques:
  - casoDeUso: raciocinio_complexo_e_matematica
    variacao: raciocinio-depuracao-logica
    nivel: qualidade-maxima
    criterio: não verificado
---
# Gemini 4 Carbon
## Informações Básicas
- **Família:** [[gemini|Gemini]]
- **Empresa:** [[google|Google]]
- **Lançamento:** 2026-11-10
- **Status:** ativo
- **ID na API:** gemini-4-carbon
- **Disponibilidade:** api, assinatura
## Descrição
Modelo de raciocínio mais forte da [[google|Google]], para engenharia de software complexa, matemática e ciência, alta precisão factual e agentes autônomos de várias etapas, com geração longa (saída de até 1M tokens).

Saída máxima de 64K tokens, ou até 1M no modo de geração longa. Preço promocional até 2026-11-30; a partir de 2026-12-01 a entrada passa a US$ 4,00, a saída a US$ 20,00 e o cache a US$ 0,20.
## Especificações
- **Janela de contexto:** 1.048.576 tokens
- **Saída máxima:** 65.536 tokens
- **Modalidades de entrada:** texto, imagem, audio, video, pdf
- **Modalidades de saída:** texto
- **Licença:** Proprietária
## Preço (USD por 1M tokens)
- **Entrada:** US$ 2,00
- **Saída:** US$ 10,00
- **Cache:** US$ 0,10
- **Fonte:** https://ai.google.dev/gemini-api/docs/pricing (verificado em 2026-11-20)
- **Observação:** Promoção até 2026-11-30 (US$ 2,00 entrada, US$ 10,00 saída, US$ 0,10 cache); depois US$ 4,00, US$ 20,00 e US$ 0,20.
## Quando Utilizar
- Engenharia de software complexa
- Agentes de várias etapas e geração longa
- Problemas científicos e matemáticos
### Quando NÃO utilizar
- Camada gratuita (o modelo não está disponível no free tier)
- Alto volume sensível a custo
## Casos de uso e funcionalidades
- **Casos de uso:** [[raciocinio_complexo_e_matematica|Raciocínio complexo e matemática]], [[agentes_autonomos_de_longa_duracao|Agentes autônomos de longa duração]], [[programacao_em_par|Programação em par]], [[analise_de_documentos_e_imagens|Análise de documentos e imagens]], [[pesquisa_aprofundada|Pesquisa aprofundada]]
- **Funcionalidades:** [[raciocinio|Raciocínio]], [[geracao_de_codigo|Geração de código]], [[edicao_de_codebase|Edição de codebase]], [[tool_use_funcionalidade|Tool use]], [[multimodal|Multimodal]], [[contexto_longo|Contexto longo]], [[uso_de_computador|Uso de computador]]
- **Categorias:** [[modelo_fundacional|Modelo fundacional]]
## Alternativas
- [[claude_fable_5_2|Claude Fable 5.2]] - alternativa de outro fornecedor
- [[gpt_6_2_astra|GPT-6.2 Astra]] - alternativa de outro fornecedor
- [[gemini_4_neon|Gemini 4 Neon]] - mesma família
## Relacionamentos
- **Empresa:** [[google|Google]]
- **Ferramentas:** [[gemini|Gemini]]
- **Mapa:** [[hub_ai_tools|Mapa de Ferramentas de IA]]
- **Índice:** Modelos de IA
