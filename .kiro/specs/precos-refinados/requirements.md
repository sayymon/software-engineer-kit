# Requirements Document

Estado: rascunho em 2026-12-02, decisões do dono registradas no design (D8). Começa pela tarefa 1.

## Introduction

A spec `revisao-editorial-agnostica` criou o modelo de planos (`content/data/precos`) e a classificação por preço nas categorias. Esta spec preenche e refina esse dado: planos pagos que faltam, preço de modelos e assinaturas de IA, distinção de gratuito puro e com camada paga, frescor e cobertura. A fonte do dado continua sendo a página oficial de preço de cada produto; o que não for confirmado fica "não verificado".

## Linha de base

Medida em 2026-12-02 na `main`:

- Planos: 1127 em 1019 arquivos. 947 são gratuitos, 115 por uso, 64 assinaturas e 1 pagamento único. A classificação por preço quase não distingue produtos porque quase tudo é gratuito.
- Notas de ferramenta (547): 318 com plano, 130 "não verificado", 71 com `precoUSD` maior que 0 e sem unidade (por exemplo GitHub, Claude Code, Cursor, Figma, Vercel, Sentry, Notion, Postman, Docker Desktop), 28 gratuitas sem fonte.
- Linhas de tabela (1097): 701 com plano, 380 não verificadas, 16 verificadas que não migraram por unidade fora da lista (por exemplo `wasabi` por TB, `cockroachdb` por vCPU/hora, `dbvisualizer` primeiro ano) ou por texto misto (por exemplo `convex`, `doppler`, `sanity`: gratuito com camada paga).
- Modelos (60): 42 com preço em planos de 8 produtos (APIs dos fabricantes, `laya_router`, `jev_api`, Cloudflare Workers AI). 18 sem preço, entre eles `deepseek_v4_pro`, `kimi_k3`, `grok_4_7`, `mistral_large_4`, `llama_4_maverick`, `gpt_oss_120b`, `whisper_large_v3`.
- Sem plano algum: assinaturas de assistentes de IA (Claude Code, Cursor, Copilot) com limites por plano, e agregadores (OpenRouter e semelhantes) que revendem modelos.

## Requirements

### Requirement 1: Planos para todo preço numérico
1. THE nota de ferramenta ou linha com preço numérico SHALL ter planos estruturados em `content/data/precos`, com unidade da lista fechada, fonte oficial e data.
2. WHEN o preço publicado não cabe na lista de unidades, THE lista SHALL crescer (por exemplo `vcpu-hora`, `usuario-30-dias`) ou o plano SHALL usar `observacao`, sem texto livre no valor.
3. THE campo antigo (`precoUSD`, `fontePreco`, `preco` da linha) SHALL sair quando o produto tiver plano, e o check SHALL falhar se os dois divergirem.

### Requirement 2: Gratuito puro, com camada paga e pago
1. THE produto com plano gratuito e planos pagos SHALL declarar os dois, cada um com nome (por exemplo Free, Pro, Team, Enterprise).
2. THE classificação SHALL distinguir "gratuito" (só plano gratuito), "gratuito com camada paga" (os dois) e "pago", e a página da categoria SHALL mostrar o menor plano pago do segundo grupo.
3. WHEN há preço por pessoa e por organização, THE planos SHALL usar `usuario-mes` ou `usuario-ano` e o preço de entrada de cada camada.

### Requirement 3: Modelos e quem os vende
1. THE modelo SHALL ter preço em pelo menos um produto que o vende, com `modelo` no plano, ou SHALL aparecer como "não verificado".
2. THE modelo de pesos abertos SHALL mostrar o preço de cada provedor que o hospeda e SHALL poder indicar que a licença não cobra uso.
3. THE agregador (OpenRouter e semelhantes) SHALL ter plano por modelo, com a diferença de preço para o fabricante quando publicada.

### Requirement 4: Assinaturas de assistentes de IA
1. THE assinatura (por exemplo Claude Code, Cursor, Copilot) SHALL ter planos por usuário e mês com o que cada plano inclui de uso (limites, modelos), em campo próprio e estruturado quando houver número publicado.

### Requirement 5: Frescor e cobertura
1. THE check `precos` SHALL avisar quando a data de um plano tiver mais de 180 dias.
2. THE relatório `npm run relatorio:precos` SHALL mostrar cobertura por segmento (com plano, só campo antigo, não verificado) e uma lista de prioridade por quantidade de referências.
3. THE preço SHALL ser coletado só da página oficial do produto e registrar a data da consulta. Valor não confirmado SHALL ficar "não verificado".

## Fora de escopo
- Preço em outras moedas, impostos e preço sob contato comercial (ficam como "sob consulta").
- Série histórica de preço.
