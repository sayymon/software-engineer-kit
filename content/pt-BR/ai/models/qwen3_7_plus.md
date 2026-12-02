---
id: qwen3_7_plus
tipo: modelo
nome: Qwen3.7-Plus
aliases: []
familia: Qwen
empresa: "[[alibaba|Alibaba]]"
lancamento: 2026-05-26
status: ativo
idModeloApi: qwen3.7-plus
contextoTokens: 1000000
saidaMaxTokens: não verificado
modalidadesEntrada:
  - texto
  - imagem
  - video
modalidadesSaida:
  - texto
precoEntradaUSD: 0.4
precoSaidaUSD: 1.6
precoCacheUSD: não verificado
licenca: Proprietária
disponibilidade:
  - api
ferramentas:
  - "[[qwen|Qwen]]"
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
  - "[[analise_de_documentos_e_imagens|Análise de documentos e imagens]]"
benchmarks: []
dataVerificacao: 2026-11-20
fontePreco: https://www.alibabacloud.com/help/en/model-studio/model-pricing
tags:
  - modelo
  - ia
  - llm
---
# Qwen3.7-Plus
## Informações Básicas
- **Família:** [[qwen|Qwen]]
- **Empresa:** [[alibaba|Alibaba]]
- **Lançamento:** 2026-05-26
- **Status:** ativo
- **ID na API:** qwen3.7-plus
- **Disponibilidade:** api
## Descrição
Modelo hospedado equilibrado da [[qwen|Qwen]] entre desempenho, velocidade e custo, com compreensão visual. A data é a do snapshot qwen3.7-plus-2026-05-26.

Preço de até 256 mil tokens por requisição, a US$ 0,40 de entrada e US$ 1,60 de saída (valor original; há 20% de desconto temporário). Entre 256 mil e 1M tokens: US$ 1,20 e US$ 4,80.
## Especificações
- **Janela de contexto:** 1.000.000 tokens
- **Saída máxima:** não verificado tokens
- **Modalidades de entrada:** texto, imagem, video
- **Modalidades de saída:** texto
- **Licença:** Proprietária
## Preço (USD por 1M tokens)
- **Entrada:** US$ 0,40
- **Saída:** US$ 1,60
- **Cache:** não verificado
- **Fonte:** https://www.alibabacloud.com/help/en/model-studio/model-pricing (verificado em 2026-11-20)
- **Observação:** Faixa de até 256K tokens; acima disso US$ 1,20 e US$ 4,80.
## Quando Utilizar
- Uso geral com bom custo-benefício
- Visão e agentes de médio porte
### Quando NÃO utilizar
- Raciocínio no teto (use [[qwen4_max|Qwen4-Max]])
## Casos de uso e funcionalidades
- **Casos de uso:** [[chat_e_assistente_geral|Chat e assistente geral]], [[programacao_em_par|Programação em par]], [[refatoracao_de_codigo|Refatoração de código]], [[revisao_de_codigo|Revisão de código]], [[construcao_de_agentes|Construção de agentes]], [[geracao_de_conteudo|Geração de conteúdo]], [[analise_de_documentos_e_imagens|Análise de documentos e imagens]]
- **Funcionalidades:** [[geracao_de_texto|Geração de texto]], [[raciocinio|Raciocínio]], [[geracao_de_codigo|Geração de código]], [[edicao_de_codebase|Edição de codebase]], [[tool_use_funcionalidade|Tool use]], [[multimodal|Multimodal]], [[saida_estruturada|Saída estruturada]], [[contexto_longo|Contexto longo]]
- **Categorias:** [[modelo_fundacional|Modelo fundacional]]
## Alternativas
- [[qwen3_8_flash|Qwen3.8-Flash]] - alternativa de outro fornecedor
- [[claude_sonnet_5_5|Claude Sonnet 5.5]] - alternativa de outro fornecedor
- [[gemini_3_8_flash|Gemini 3.8 Flash]] - alternativa de outro fornecedor
## Relacionamentos
- **Empresa:** [[alibaba|Alibaba]]
- **Ferramentas:** [[qwen|Qwen]]
- **Mapa:** [[hub_ai_tools|Mapa de Ferramentas de IA]]
- **Índice:** Modelos de IA
