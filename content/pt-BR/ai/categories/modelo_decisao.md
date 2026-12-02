---
id: modelo_decisao
tipo: categoria
nome: Modelo de decisão
aliases:
  - modelo-decisao
  - System One Model
descricao: Modelos discriminativos que avaliam um estado contra perguntas tipadas e devolvem escolhas, notas ou probabilidades, sem gerar texto.
slug: modelo-decisao
grupo: IA aplicada (modelos, RAG, evals)
maisBarata:
  - "[[laya|Laya]]"
  - "[[clef_flash|Clef-flash]]"
  - "[[jev|Jev]]"
custoBeneficio:
  - "[[clef|Clef]]"
  - "[[clef_omni|Clef-omni]]"
  - "[[microsoft_decision_1_1|Microsoft-Decision-1.1]]"
qualidadeMaxima:
  - "[[gemini_decision_1|Gemini Decision 1]]"
  - "[[gpt_6_luna|GPT-6 Luna]]"
essenciais:
  - "[[laya|Laya]]"
excecao: Há 8 modelos de decisão catalogados, então a faixa qualidade máxima lista 2 até surgir um terceiro de ponta.
guia: []
tags:
  - categoria
  - ia
---
# Modelo de decisão
## Descrição
Modelos discriminativos que avaliam um estado contra perguntas tipadas e devolvem escolhas, notas ou probabilidades, sem gerar texto. A saída é consumida direto pelo código, que decide agir, escalar para revisão humana ou chamar um modelo gerador.
## Como aparece nas ferramentas
- APIs que recebem estado (texto, JSON, imagem) e perguntas tipadas e devolvem valores com confiança calibrada
- Usados como etapa barata e rápida de triagem, roteamento, moderação e verificação antes de um LLM
- Complementam os modelos de [[modelo_fundacional|Modelo fundacional]]: o LLM gera, o modelo de decisão julga
## Como comparar
Compare por preço por milhão de tokens de entrada (os modelos de decisão em geral não cobram saída), janela de contexto, modalidades aceitas, número máximo de perguntas por chamada, licença e disponibilidade de pesos abertos. A tabela de cada modelo está na nota dele, e esta página lista quem declara a categoria em "Referenciado por".

### Benchmarks
Os números dos modelos de decisão vivem nas notas de benchmark: [[jevbench|JevBench]], [[when2call|When2Call]], [[bfcl|BFCL]], [[banking77|BANKING77]], [[clinc150|CLINC150]] e [[api_bank|API-Bank]]. Os valores são autodeclarados por quem publica o modelo, e cada um escolhe os testes que divulga. Valide no seu caso.
![[jevbench#O que avalia|JevBench]]
![[when2call#O que avalia|When2Call]]
![[bfcl#O que avalia|BFCL]]
### Como escolher
- **Menor custo em texto:** modelos pequenos, hospedados ou de pesos abertos.
- **Áudio, vídeo, PDF ou limiar de confiança exigente:** modelos multimodais com calibração declarada.
- **Entradas muito longas ou contrato de API que você já usa:** modelos de janela grande, na API do provedor que você já tem.
- **Ecossistema de nuvem específico:** o modelo oferecido pela plataforma de nuvem que você já usa.
- **Dados que não saem do ambiente:** pesos abertos em hospedagem própria; em máquinas só com CPU, os mais leves.
- **Lock-in:** o formato de resposta (choice, score e noul) é parecido entre fornecedores; um adaptador fino no seu código torna a troca barata.

## Faixas
- **Mais barata:** [[laya|Laya]], [[clef_flash|Clef-flash]], [[jev|Jev]]
- **Melhor custo-benefício:** [[clef|Clef]], [[clef_omni|Clef-omni]], [[microsoft_decision_1_1|Microsoft-Decision-1.1]]
- **Qualidade máxima:** [[gemini_decision_1|Gemini Decision 1]], [[gpt_6_luna|GPT-6 Luna]]
## Relacionamentos
- **Mapa:** [[hub_ai_tools|Mapa de Ferramentas de IA]]
