---
id: deepseek_r1
tipo: modelo
nome: DeepSeek R1
aliases: []
familia: DeepSeek
empresa: "[[deepseek_ai|DeepSeek AI]]"
lancamento: 2025-01-20
status: legado
idModeloApi: deepseek-r1
contextoTokens: 128000
saidaMaxTokens: não verificado
modalidadesEntrada:
  - texto
modalidadesSaida:
  - texto
precoEntradaUSD: não verificado
precoSaidaUSD: não verificado
precoCacheUSD: não verificado
licenca: MIT
disponibilidade:
  - pesos-abertos
ferramentas:
  - "[[deepseek|DeepSeek]]"
  - "[[ollama|Ollama]]"
  - "[[lm_studio|LM Studio]]"
  - "[[hugging_face|Hugging Face]]"
categorias:
  - "[[modelo_fundacional|Modelo fundacional]]"
  - "[[inferencia_local|Inferência local]]"
funcionalidades:
  - "[[geracao_de_texto|Geração de texto]]"
  - "[[raciocinio|Raciocínio]]"
  - "[[geracao_de_codigo|Geração de código]]"
  - "[[execucao_local|Execução local]]"
  - "[[fine_tuning|Fine-tuning]]"
  - "[[quantizacao_de_modelos|Quantização de modelos]]"
casosDeUso:
  - "[[raciocinio_complexo_e_matematica|Raciocínio complexo e matemática]]"
  - "[[inferencia_privada_local|Inferência privada local]]"
  - "[[aprendizado_de_ml|Aprendizado de ML]]"
benchmarks: []
dataVerificacao: 2026-11-20
fontePreco: https://api-docs.deepseek.com/quick_start/pricing
tags:
  - modelo
  - ia
  - llm
---
# DeepSeek R1
## Informações Básicas
- **Família:** [[deepseek|DeepSeek]]
- **Empresa:** [[deepseek_ai|DeepSeek AI]]
- **Lançamento:** 2025-01-20
- **Status:** legado
- **ID na API:** deepseek-r1
- **Disponibilidade:** pesos-abertos
## Descrição
Primeiro modelo aberto de raciocínio da [[deepseek|DeepSeek]], ainda muito usado em versões destiladas rodando localmente. Os IDs antigos da API (deepseek-reasoner) foram aposentados em 2026-07-24.

Pesos abertos sob licença MIT; sem tarifa oficial vigente na API.
## Especificações
- **Janela de contexto:** 128.000 tokens
- **Saída máxima:** não verificado tokens
- **Modalidades de entrada:** texto
- **Modalidades de saída:** texto
- **Licença:** MIT
## Preço (USD por 1M tokens)
- **Entrada:** não verificado
- **Saída:** não verificado
- **Cache:** não verificado
- **Fonte:** https://api-docs.deepseek.com/quick_start/pricing (verificado em 2026-11-20)
- **Observação:** Pesos abertos. A página oficial de preços não lista o R1 (IDs antigos aposentados); preço seguirá não verificado até a página oficial listar o modelo.
## Quando Utilizar
- Estudar raciocínio em modelo aberto
- Rodar versões destiladas em hardware modesto
### Quando NÃO utilizar
- Produção nova (prefira a linha V4)
## Casos de uso e funcionalidades
- **Casos de uso:** [[raciocinio_complexo_e_matematica|Raciocínio complexo e matemática]], [[inferencia_privada_local|Inferência privada local]], [[aprendizado_de_ml|Aprendizado de ML]]
- **Funcionalidades:** [[geracao_de_texto|Geração de texto]], [[raciocinio|Raciocínio]], [[geracao_de_codigo|Geração de código]], [[execucao_local|Execução local]], [[fine_tuning|Fine-tuning]], [[quantizacao_de_modelos|Quantização de modelos]]
- **Categorias:** [[modelo_fundacional|Modelo fundacional]], [[inferencia_local|Inferência local]]
## Alternativas
- [[deepseek_v4_pro|DeepSeek V4 Pro]] - mesma família
- [[gpt_oss_120b|gpt-oss-120b]] - alternativa de outro fornecedor
## Relacionamentos
- **Empresa:** [[deepseek_ai|DeepSeek AI]]
- **Ferramentas:** [[deepseek|DeepSeek]], [[ollama|Ollama]], [[lm_studio|LM Studio]], [[hugging_face|Hugging Face]]
- **Mapa:** [[hub_ai_tools|Mapa de Ferramentas de IA]]
- **Índice:** Modelos de IA
