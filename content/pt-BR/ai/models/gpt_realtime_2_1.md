---
id: gpt_realtime_2_1
tipo: modelo
nome: GPT-Realtime-2.1
aliases: []
familia: GPT Realtime
empresa: "[[openai|OpenAI]]"
lancamento: 2026-07-06
status: ativo
idModeloApi: gpt-realtime-2.1
contextoTokens: 128000
saidaMaxTokens: 32000
modalidadesEntrada:
  - texto
  - audio
  - imagem
modalidadesSaida:
  - texto
  - audio
precoEntradaUSD: 4
precoSaidaUSD: 24
precoCacheUSD: 0.4
licenca: Proprietária
disponibilidade:
  - api
ferramentas:
  - "[[chatgpt|ChatGPT]]"
categorias:
  - "[[modelo_fundacional|Modelo fundacional]]"
  - "[[geracao_audio|Ferramentas de áudio e voz]]"
funcionalidades:
  - "[[voz_em_tempo_real|Voz em tempo real]]"
  - "[[tool_use_funcionalidade|Tool use]]"
  - "[[raciocinio|Raciocínio]]"
casosDeUso:
  - "[[assistente_de_voz_em_tempo_real|Assistente de voz em tempo real]]"
  - "[[chat_e_assistente_geral|Chat e assistente geral]]"
  - "[[musica_e_trilha_sonora|Música e trilha sonora]]"
  - "[[dublagem_e_limpeza_de_audio|Dublagem e limpeza de áudio]]"
  - "[[atendimento_e_suporte|Atendimento e suporte]]"
  - "[[producao_de_podcast|Produção de podcast]]"
  - "[[narracao_de_voz|Narração de voz]]"
  - "[[traducao_de_textos|Tradução de textos]]"
benchmarks:
  - "[[open_asr_leaderboard|Open ASR Leaderboard]]"
dataVerificacao: 2026-11-20
fontePreco: https://developers.openai.com/api/docs/pricing
tags:
  - modelo
  - ia
  - llm
destaques:
  - categoria: geracao_audio
    nivel: qualidade-maxima
    criterio: não verificado
  - casoDeUso: assistente_de_voz_em_tempo_real
    nivel: qualidade-maxima
    criterio: não verificado
  - casoDeUso: atendimento_e_suporte
    variacao: suporte-voz-telefone
    nivel: qualidade-maxima
    criterio: não verificado
  - casoDeUso: dublagem_e_limpeza_de_audio
    nivel: qualidade-maxima
    criterio: não verificado
  - casoDeUso: narracao_de_voz
    nivel: qualidade-maxima
    criterio: não verificado
  - casoDeUso: narracao_de_voz
    variacao: narracao-ia-tempo-real
    nivel: qualidade-maxima
    criterio: não verificado
  - casoDeUso: producao_de_podcast
    variacao: podcast-voz-sintetica
    nivel: qualidade-maxima
    criterio: não verificado
  - casoDeUso: traducao_de_textos
    variacao: traducao-conversa-tempo-real
    nivel: qualidade-maxima
    criterio: não verificado
---
# GPT-Realtime-2.1
## Informações Básicas
- **Família:** GPT Realtime
- **Empresa:** [[openai|OpenAI]]
- **Lançamento:** 2026-07-06
- **Status:** ativo
- **ID na API:** gpt-realtime-2.1
- **Disponibilidade:** api
## Descrição
Modelo de raciocínio para conversas de voz em tempo real, com uso de ferramentas e melhor reconhecimento de códigos alfanuméricos, silêncio e ruído.

Preços de texto (US$ 4,00 entrada, US$ 24,00 saída, US$ 0,40 cache). Áudio custa US$ 32,00 de entrada e US$ 64,00 de saída por 1M tokens.
## Especificações
- **Janela de contexto:** 128.000 tokens
- **Saída máxima:** 32.000 tokens
- **Modalidades de entrada:** texto, audio, imagem
- **Modalidades de saída:** texto, audio
- **Licença:** Proprietária
## Preço (USD por 1M tokens)
- **Entrada:** US$ 4,00
- **Saída:** US$ 24,00
- **Cache:** US$ 0,40
- **Fonte:** https://developers.openai.com/api/docs/pricing (verificado em 2026-11-20)
- **Observação:** Preço de áudio: US$ 32,00 entrada e US$ 64,00 saída por 1M tokens; imagem de entrada US$ 5,00.
## Quando Utilizar
- Agentes de voz com tempo de resposta curto
- Atendimento por voz com chamada de ferramentas
### Quando NÃO utilizar
- Transcrição de arquivos (use [[gpt_transcribe|GPT-Transcribe]])
- Narração de alta fidelidade (use [[elevenlabs|ElevenLabs]])
## Casos de uso e funcionalidades
- **Casos de uso:** [[assistente_de_voz_em_tempo_real|Assistente de voz em tempo real]], [[chat_e_assistente_geral|Chat e assistente geral]]
- **Funcionalidades:** [[voz_em_tempo_real|Voz em tempo real]], [[tool_use_funcionalidade|Tool use]], [[raciocinio|Raciocínio]]
- **Categorias:** [[modelo_fundacional|Modelo fundacional]], [[geracao_audio|Ferramentas de áudio e voz]]
## Alternativas
- GPT-Live-1.1
- Gemini 3.8 Live
## Relacionamentos
- **Empresa:** [[openai|OpenAI]]
- **Ferramentas:** [[chatgpt|ChatGPT]]
- **Mapa:** [[hub_ai_tools|Mapa de Ferramentas de IA]]
- **Índice:** Modelos de IA
