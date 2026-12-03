# Design Document

## Decisões

| # | Decisão | Motivo |
|---|---|---|
| D1 | Ordem de trabalho por prioridade: primeiro o que já tem valor no campo antigo (71 notas, 16 linhas, 28 gratuitas sem fonte), depois modelos e assinaturas de IA, depois o resto por número de referências | Fecha o que já é conhecido antes de pesquisar o desconhecido |
| D2 | Classe nova `gratuito-com-pago` em `classificarPreco`, com menor plano pago | Hoje um produto com plano gratuito esconde os pagos (limite registrado na tarefa 9) |
| D3 | Unidades novas só quando um preço publicado não couber nas atuais (`vcpu-hora`, `usuario-30-dias` e semelhantes) | Mantém a lista fechada e comparável |
| D4 | Limites de uso do plano em campo estruturado opcional (`inclui`: lista de `{ chave, valor }`), sem comparação automática | Mostra o que o plano dá sem criar uma ordenação falsa |
| D5 | Frescor por data do plano: aviso após 180 dias, sem falhar | Preço muda; o aviso orienta a revisão sem travar o CI |
| D6 | Pesquisa em lotes pequenos por segmento, cada lote um PR, com a fonte oficial e a data em cada plano | Revisão viável e reversão simples |
| D8 | Decisões do mantenedor (2026-12-02): fonte só a página oficial do produto; `inclui` como lista `{ chave, valor }` para permitir filtro; nesta leva só os produtos mais referenciados, parando onde o relatório de prioridade deixar de render | Escopo fechado e dado filtrável |
| D7 | Antes de cada lote, um script confirma que nenhum plano existente se perde e que o campo antigo só sai com plano equivalente | Mesma prova de "sem perda" da spec anterior |

## Componentes

| Caminho | Mudança |
|---|---|
| `lib/schema/planos.ts` | unidades novas e `inclui` |
| `lib/content/classificacao-preco.ts` | classe `gratuito-com-pago` |
| `site/src/render/preco.ts` | grupo "Gratuitas com camada paga" e `inclui` na página da ferramenta |
| `tools/validate/checks/precos.ts` | aviso de frescor e divergência com o campo antigo |
| `tools/relatorio-precos/` | cobertura e prioridade |
| `content/data/precos/**` | os planos novos |

## Riscos
- Preço de página oficial muda e algumas páginas exigem login ou cotação. Esses casos ficam "sob consulta" ou "não verificado".
- Volume: cerca de 500 produtos sem plano. O relatório de prioridade define onde o esforço rende mais.

## Resultado da tarefa 1

- `lib/content/cobertura-precos.ts`: `cobertura` (estado de cada ferramenta, modelo e linha: com plano, só campo antigo ou não verificado, com o segmento e o número de notas que o citam), `contarReferencias` e `planosDesatualizados`.
- `npm run relatorio:precos`: totais, cobertura por segmento e os 40 produtos mais referenciados sem plano. Medido em 2026-12-02: 1704 produtos, 1061 com plano, 115 só com campo antigo, 528 não verificados.
- A lista de prioridade confirma o foco: `claude_code` (81 referências), `github` (51), `github_copilot` (44), `cursor` (43), `chatgpt` (39), `claude` (36), `hugging_face` (35), `gemini` (33), depois `kiro_cli`, `anthropic_skills`, `n_1password`, `datadog`, `google_cloud` e `harness`.
- O check `precos` avisa quando um plano passa de 180 dias, sem falhar. Hoje nenhum passa.

## Resultado da tarefa 2

- `Plano.inclui`: lista opcional de `{ chave, valor }`, sem comparação automática (D4, D8). Item incompleto ou lista vazia é recusado.
- Classe `gratuito-com-pago`: produto com plano gratuito e pelo menos um plano pago com unidade. Guarda o menor plano pago. A categoria mostra o grupo "Gratuitas, com camada paga" com "pago a partir de".
- Plano pago com valor 0 não vira "menor plano pago": é lacuna de dado, não preço. Hoje atinge `laya_router` e `cloudflare_workers_ai`, que ficam como gratuitos até a tarefa 4 corrigir os valores.
- A faixa "mais baratas" da categoria passa a listar gratuitas, depois gratuitas com camada paga, depois a menor da unidade mais comum.
- Página da ferramenta ganhou a seção "Planos" (nome, preço, observação, `inclui`, fonte e data). Antes os planos não apareciam na página.
- `tools/relatorio-precos` passou a importar por `@lib` (regra de `tests/arquitetura`).

## Resultado da tarefa 3

- 95 produtos ganharam plano estruturado a partir do que as notas e linhas já registravam, sem pesquisa nova: 51 notas pagas (41 de uma linha, 5 com várias camadas: `gitlab`, `n8n`, `sentry`, `snyk`, `sonarqube`), 16 linhas de tabela e 28 notas gratuitas com fonte.
- O número de notas pagas sem unidade foi 55, não 71: a medida da linha de base contava também as multi-plano. Ficaram para a tarefa 5 as quatro assinaturas de IA (`claude`, `claude_code`, `cursor`, `kiro_ide`), que pedem `inclui` pesquisado.
- Unidades novas (D3), cada uma só compara com ela mesma: `vcpu-hora`, `30-dias`, `zona-mes`, `segredo-mes`, `100k-comandos`, `1m-requisicoes`, `credito`, `workspace-mes`, e em 2026-12-03 `gb-hora` (armazenamento cobrado por GB-hora, em 3 ou mais produtos) e `dbu` (Databricks). O que cabia na lista usou a unidade existente e a `observacao` (por exemplo `por cluster por hora`).
- Prova de sem perda: para os 95, o valor do campo antigo é o menor plano pago (ou 0 quando só há gratuito) e a fonte é a mesma. 0 divergências.
- Os campos antigos continuam nas notas. O catálogo (`faixaPreco`, `preco` na API) e a lista de fatos ainda leem `precoUSD`; tirar o campo antes disso mudaria a API. A remoção e o check de divergência ficam na tarefa 7, junto com a troca da leitura.
- `npm run precos:organizar` moveu arquivos de empresas que passaram a ter dois produtos.

## Resultado da tarefa 4 (parcial)

- Em 2026-12-02 as páginas oficiais de DeepSeek, xAI, Mistral e Moonshot responderam HTTP 403 (o mesmo bloqueio de 2026-11-20). O mantenedor autorizou fontes de apoio.
- Gravados com fonte de apoio e `observacao` explícita: `grok_4_7` (entrada 2, saída 6, cache 0,5; `costperprompt.com`), `mistral_medium_3_5` (1,5 e 7,5) e `mistral_small_4` (0,15 e 0,6; `aiapiprices.com`). Os valores coincidem com o que a busca trouxe em várias fontes de apoio. Produtos novos na tabela: `xai-api` e `mistral-api`.
- `gpt_transcribe`: US$ 0,0045 por minuto, na página oficial da OpenAI (`developers.openai.com/api/docs/pricing`), unidade nova `minuto`.
- Ficam "não verificados": `kimi_k3` (a página de apoio diz entrada 0,192 e saída 16, a busca diz 3 e 15), `deepseek_*` (valores conflitantes entre pico e fora do pico), `mistral_large_4` (preço promocional em preview), `grok_4_6` (sem preço na fonte), `gpt_oss_120b` e `whisper_large_v3` (não nomeados na página da OpenAI), e os modelos de pesos abertos que dependem de provedores (Llama, Qwen, Muse).
- Regra aplicada: só entra valor em que a fonte lida e as demais concordam. A fonte de apoio não é a do fabricante, então o plano diz isso e deve ser confirmado quando a página oficial abrir.

## Resultado da tarefa 5

- Sete assinaturas ganharam planos: `claude` e `claude_code` (Free, Pro, Max, Ultra, Team padrão e premium, Enterprise; `claude_code` sem o Free, que não inclui Claude Code), `github_copilot` (Free, Pro, Pro+, Max, Business, Enterprise), `kiro_ide` (Free, Pro, Pro+, Pro Max, Power, Teams), `gemini`, `chatgpt` e `cursor`.
- Primeiro uso de `inclui`, só com número publicado: uso em múltiplos do Pro, créditos de API por mês, completions, créditos de IA, créditos do Kiro por mês, armazenamento.
- Lidos nas páginas oficiais em 2026-12-02: Claude, Copilot (Free a Max) e Kiro. Gemini: limites lidos em 2026-12-02, preços em dólar das notas (a página sai em reais).
- Não legível em 2026-12-02, planos montados do que as notas registravam em 2026-11-20 e dito na `observacao`: `cursor` (a página redireciona para outro domínio), `chatgpt` (os valores não aparecem no texto), `github_copilot` Business e Enterprise (a página não traz).
- Fora: `kiro_cli` (a página não expõe os planos da CLI) e os agregadores (OpenRouter e semelhantes), que passam para a tarefa 6.
- Para a tarefa 7: o campo antigo da nota é um valor representativo, não o menor plano. `chatgpt` tem `precoUSD: 20` (Plus) e o menor plano pago é o Go a US$ 8. O check de divergência deve comparar com algum plano pago do produto, ou a remoção do campo vem antes.

## Resultado da tarefa 6 (lote 1)

- Gravados em 2026-12-02, da página oficial: `kiro_cli` (a página de preços do Kiro diz que a assinatura vale para o Kiro CLI, então reusa os planos do `kiro_ide`), `jira` (Free, Standard 8,48 e Premium 15,56 por usuário por mês; Enterprise sob consulta), `harness` (só o Free tem preço público: 25 usuários e 1.000 unidades por mês), `anthropic_skills` (sem preço próprio, incluído nos planos do Claude) e `hugging_face` (Free, PRO 9, Team 20 por usuário, Enterprise a partir de 500 por usuário).
- Ficam "não verificados": `datadog` (a página monta os preços por JavaScript e o texto lido mistura produtos, sem leitura segura) e `google_cloud` (cobrança por SKU, sem plano único).
- Cobertura: 1170 para 1174 produtos com plano (o relatório mostra 1174 com plano e 520 não verificados).
- `npm run validate` falha no check `manifest` também na `main` (entidades sem entrada no manifesto), fora do escopo desta tarefa.

## Resultado da tarefa 6 (lote 2 e parada)

- Gravados em 2026-12-02 das páginas oficiais: `confluence` (Free até 10 usuários, Standard 5,78 e Premium 11,16 por usuário por mês) e `github_advanced_security` (Secret Protection 19 e Code Security 30 por committer ativo por mês, na unidade `usuario-mes`).
- Fora por falta de leitura segura: `slack` (preço com desconto e preço cheio misturados na página), `grafana_cloud` (cobrança por uso), `hcp_terraform` (HTTP 429), `canva` (página sem texto de preço), `datadog` e `google_cloud` (ver lote 1). Os modelos do topo (`llama_4_maverick`, `qwen3_8_27b`, `deepseek_v4_pro`, `gpt_oss_120b`) dependem de provedores ou têm valores conflitantes.
- Parada pelo critério do mantenedor (D8): o que resta no topo do relatório não rende com página oficial legível. Cobertura final: 1188 com plano, 518 não verificados.

## Resultado da tarefa 6 (lotes 3 e 4, escopo e APIs)

- Escopo (decisão do mantenedor, 2026-12-02): skills, repositórios do GitHub, sites úteis e hardware (relógios, óculos, sistemas embarcados) saem da contagem de cobertura. Apps e plataformas com plano continuam. Denominador: 1455 produtos.
- APIs oficiais: AWS Price List e Azure Retail Prices deram 11 produtos de nuvem, cada um com uma dimensão representativa (região e dimensão na `observacao`). OpenRouter e semelhantes não entraram: o preço é de roteamento e varia por provedor.
- Lote de SaaS lido nas páginas oficiais: `zapier`, `apify`, `gitbook`, `codacy`, `ngrok`, `browserbase`, `checkly`, `chromatic`, `cartesia`, `airbyte`, `mastra`, `hex`, `help-scout`, `planetscale`, `glitchtip` e `baserow`.
- Cobertura: 1055 de 1455 (72,5%). A meta de 80% não foi atingida; a automação e a atualização contínua ficam na DT-21.

## Releitura dos 12 migrados (2026-12-02)

- Relidos nas páginas oficiais: `composio` (Pro de US$ 29 virou Standard de US$ 18 por assento, marcado como em breve), `firecrawl` (planos anuais mudaram: Hobby 16, Standard 83, Growth 333; o Scale saiu), `langfuse`, `pinecone` (entrou o plano Builder, US$ 20), `runway`, `suno` (Premier e Platinum entraram) e `elevenlabs` (Free, Starter, Creator e Pro confirmados; Scale e Business mantêm a nota de 2026-11-20).
- Seguem com o valor de 2026-11-20 porque a página respondeu 403: `grok`, `midjourney`, `mistral`, `napkin` e `perplexity`. A `observacao` de cada um já diz isso.
