---
id: qwen4_max
tipo: modelo
nome: Qwen4-Max
aliases: []
familia: Qwen
empresa: "[[alibaba|Alibaba]]"
lancamento: 2026-11-16
status: ativo
idModeloApi: qwen4-max
contextoTokens: 1000000
saidaMaxTokens: não verificado
modalidadesEntrada:
  - texto
  - imagem
  - video
modalidadesSaida:
  - texto
precoEntradaUSD: 1.5
precoSaidaUSD: 4.5
precoCacheUSD: 0.075
licenca: Proprietária
disponibilidade:
  - api
ferramentas:
  - "[[qwen|Qwen]]"
categorias:
  - "[[modelo_fundacional|Modelo fundacional]]"
funcionalidades:
  - "[[raciocinio|Raciocínio]]"
  - "[[geracao_de_codigo|Geração de código]]"
  - "[[edicao_de_codebase|Edição de codebase]]"
  - "[[tool_use_funcionalidade|Tool use]]"
  - "[[multimodal|Multimodal]]"
  - "[[contexto_longo|Contexto longo]]"
casosDeUso:
  - "[[raciocinio_complexo_e_matematica|Raciocínio complexo e matemática]]"
  - "[[agentes_autonomos_de_longa_duracao|Agentes autônomos de longa duração]]"
  - "[[programacao_em_par|Programação em par]]"
  - "[[analise_de_documentos_e_imagens|Análise de documentos e imagens]]"
benchmarks: []
dataVerificacao: 2026-11-20
fontePreco: https://www.alibabacloud.com/help/en/model-studio/model-pricing
tags:
  - modelo
  - ia
  - llm
---
# Qwen4-Max
## Informações Básicas
- **Família:** [[qwen|Qwen]]
- **Empresa:** [[alibaba|Alibaba]]
- **Lançamento:** 2026-11-16
- **Status:** ativo
- **ID na API:** qwen4-max
- **Disponibilidade:** api
## Descrição
Modelo hospedado mais capaz da família [[qwen|Qwen]], de visão nativa e contexto de 1M tokens, vendido pela Alibaba Cloud Model Studio e QwenCloud.

Preço da região internacional de Model Studio; cache de leitura a US$ 0,075. A [[alibaba|Alibaba]] informa que modelos Qwen4 menores terão pesos abertos, sem data.
## Especificações
- **Janela de contexto:** 1.000.000 tokens
- **Saída máxima:** não verificado tokens
- **Modalidades de entrada:** texto, imagem, video
- **Modalidades de saída:** texto
- **Licença:** Proprietária
## Preço (USD por 1M tokens)
- **Entrada:** US$ 1,50
- **Saída:** US$ 4,50
- **Cache:** US$ 0,07
- **Fonte:** https://www.alibabacloud.com/help/en/model-studio/model-pricing (verificado em 2026-11-20)
- **Observação:** Região internacional da Model Studio; faixa de 0 a 1M tokens.
## Quando Utilizar
- Raciocínio e programação com custo bem abaixo dos modelos americanos de topo
- Visão e agentes com contexto longo
### Quando NÃO utilizar
- Quem exige pesos abertos (o Qwen4-Max é só na nuvem)
- Dados que não podem sair da região contratada
## Casos de uso e funcionalidades
- **Casos de uso:** [[raciocinio_complexo_e_matematica|Raciocínio complexo e matemática]], [[agentes_autonomos_de_longa_duracao|Agentes autônomos de longa duração]], [[programacao_em_par|Programação em par]], [[analise_de_documentos_e_imagens|Análise de documentos e imagens]]
- **Funcionalidades:** [[raciocinio|Raciocínio]], [[geracao_de_codigo|Geração de código]], [[edicao_de_codebase|Edição de codebase]], [[tool_use_funcionalidade|Tool use]], [[multimodal|Multimodal]], [[contexto_longo|Contexto longo]]
- **Categorias:** [[modelo_fundacional|Modelo fundacional]]
## Alternativas
- [[claude_opus_5_5|Claude Opus 5.5]] - alternativa de outro fornecedor
- [[gpt_6_2_sol|GPT-6.2 Sol]] - alternativa de outro fornecedor
- [[deepseek_v4_pro|DeepSeek V4 Pro]] - alternativa de outro fornecedor
## Relacionamentos
- **Empresa:** [[alibaba|Alibaba]]
- **Ferramentas:** [[qwen|Qwen]]
- **Mapa:** [[hub_ai_tools|Mapa de Ferramentas de IA]]
- **Índice:** Modelos de IA
