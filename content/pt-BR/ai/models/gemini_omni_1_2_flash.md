---
id: gemini_omni_1_2_flash
tipo: modelo
nome: Gemini Omni 1.2 Flash
aliases: []
familia: Gemini Omni
empresa: "[[google|Google]]"
lancamento: 2026-11-05
status: ativo
idModeloApi: gemini-omni-1.2-flash
contextoTokens: 131072
saidaMaxTokens: 65536
modalidadesEntrada:
  - texto
  - imagem
  - video
modalidadesSaida:
  - video
  - audio
  - texto
precoEntradaUSD: 1.5
precoSaidaUSD: 9
precoCacheUSD: não verificado
licenca: Proprietária
disponibilidade:
  - api
ferramentas:
  - "[[gemini|Gemini]]"
categorias:
  - "[[modelo_fundacional|Modelo fundacional]]"
  - "[[geracao_video|Ferramentas de geração de vídeo]]"
funcionalidades:
  - "[[geracao_de_video|Geração de vídeo]]"
  - "[[geracao_de_audio|Geração de áudio]]"
  - "[[multimodal|Multimodal]]"
casosDeUso:
  - "[[producao_de_video|Produção de vídeo]]"
  - "[[analise_de_documentos_e_imagens|Análise de documentos e imagens]]"
benchmarks: []
dataVerificacao: 2026-11-20
fontePreco: https://ai.google.dev/gemini-api/docs/pricing
tags:
  - modelo
  - ia
  - llm
destaques:
  - categoria: geracao_video
    nivel: qualidade-maxima
    criterio: não verificado
  - casoDeUso: producao_de_video
    variacao: video-anuncio
    nivel: qualidade-maxima
    criterio: não verificado
  - casoDeUso: producao_de_video
    variacao: video-filme-curta
    nivel: qualidade-maxima
    criterio: não verificado
---
# Gemini Omni 1.2 Flash
## Informações Básicas
- **Família:** Gemini Omni
- **Empresa:** [[google|Google]]
- **Lançamento:** 2026-11-05
- **Status:** ativo
- **ID na API:** gemini-omni-1.2-flash
- **Disponibilidade:** api
## Descrição
Modelo de geração e edição de vídeo de até 15 segundos com áudio nativo, interpolação de quadros-chave, extensão de vídeo e consistência de personagem.

Saída de vídeo cobrada a US$ 12,00 por 1M tokens (cerca de US$ 0,07 por segundo em 720p); o campo de saída usa o valor de texto de US$ 9,00.
## Especificações
- **Janela de contexto:** 131.072 tokens
- **Saída máxima:** 65.536 tokens
- **Modalidades de entrada:** texto, imagem, video
- **Modalidades de saída:** video, audio, texto
- **Licença:** Proprietária
## Preço (USD por 1M tokens)
- **Entrada:** US$ 1,50
- **Saída:** US$ 9,00
- **Cache:** não verificado
- **Fonte:** https://ai.google.dev/gemini-api/docs/pricing (verificado em 2026-11-20)
- **Observação:** Texto de saída US$ 9,00; vídeo de saída US$ 12,00 por 1M tokens (cerca de US$ 0,07 por segundo em 720p).
## Quando Utilizar
- Vídeos curtos com áudio sincronizado
- Edição e extensão de clipes
### Quando NÃO utilizar
- Vídeos longos
- Quem não está no tier pago da Gemini API
## Casos de uso e funcionalidades
- **Casos de uso:** [[producao_de_video|Produção de vídeo]], [[analise_de_documentos_e_imagens|Análise de documentos e imagens]]
- **Funcionalidades:** [[geracao_de_video|Geração de vídeo]], [[geracao_de_audio|Geração de áudio]], [[multimodal|Multimodal]]
- **Categorias:** [[modelo_fundacional|Modelo fundacional]], [[geracao_video|Ferramentas de geração de vídeo]]
## Alternativas
- Runway Gen-4
- Genie 4
## Relacionamentos
- **Empresa:** [[google|Google]]
- **Ferramentas:** [[gemini|Gemini]]
- **Mapa:** [[hub_ai_tools|Mapa de Ferramentas de IA]]
- **Índice:** Modelos de IA
