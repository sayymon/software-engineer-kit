# Design Document

## Decisões propostas

| # | Decisão | Motivo |
|---|---|---|
| D1 | Ferramenta de linha de comando em `tools/precos/`, no padrão de `precos:organizar`: `precos:importar` (APIs), `precos:propor` (SaaS) e `precos:frescor` | Reaproveita o jeito do repositório; nada roda no build |
| D2 | Importadores nunca escrevem direto: geram arquivos em `content/data/precos` numa branch e o PR é a revisão | Mantém a regra de revisão humana e o histórico |
| D3 | Tabela de mapeamento versionada em `tools/precos/mapeamento.yaml` (produto, oferta, filtro, unidade, nome do plano) | Escolher a dimensão é decisão editorial, não do código |
| D4 | Propostas de SaaS ficam em `private/` ou fora do git, nunca em `content/` | Evita publicar leitura ruidosa |
| D5 | Sem navegador no início. Páginas que exigem JavaScript ou respondem 403 entram numa lista "leitura manual" do relatório | Mantém a ferramenta simples e sem dependência nova |
| D6 | Execução agendada na CI só para o relatório de frescor; importação e proposta rodam sob demanda | Nada muda o catálogo sem uma pessoa |
| D8 | Agregadores entram como sinal (descoberta e mudança), não como fonte do valor. Medido em 2026-12-02: o ComparEdge cobre 26 de 375 produtos não verificados (7%), com datas de verificação de 2026-06-28 a 2026-07-16, e a licença dele é "uso não comercial com atribuição", com `marketData` marcado como restrito | O dado não serve para gravar, e copiá-lo conflita com o CC BY 4.0 do conteúdo |
| D9 | Workflow agendado semanal em `.github/workflows/precos-frescor.yml`: roda `precos:frescor` e a consulta de sinais e abre PR em rascunho | Automatiza a descoberta sem tirar a conferência humana |
| D10 | APIs da AWS e da Azure ficam como importador: não pedem autenticação (testado em 2026-12-02), só o GCP pede chave | Fonte oficial e sem fricção |
| D7 | GCP Cloud Billing só entra se o dono criar a chave e a guardar no ambiente (`GCP_BILLING_API_KEY`), nunca no repositório | Regra de segredos do projeto |

## Componentes

| Caminho | Mudança |
|---|---|
| `tools/precos/importar.ts` | lê AWS e Azure, aplica o mapeamento, gera planos |
| `tools/precos/propor.ts` | lê a página oficial, extrai candidatos, grava proposta |
| `tools/precos/frescor.ts` | relatório por segmento |
| `tools/precos/mapeamento.yaml` | produto para oferta, filtro e unidade |
| `lib/content/cobertura-precos.ts` | `IDS_SEM_PRECO` e segmentos fora da contagem, citados no relatório |
| `tools/validate/checks/precos.ts` | lista notas novas sem plano e sem motivo |

## Agregadores avaliados (2026-12-02)

| Fonte | Acesso | Cobertura | Observação |
|---|---|---|---|
| ComparEdge `api/v2` | sem chave, 495 ferramentas, tiers com preço mensal e anual | 26 dos 375 não verificados | verificado em jun e jul de 2026; licença não comercial com atribuição |
| PricePulse | sem chave, `api/companies?changed=true` e `feed.xml` | 40 a 90 empresas, contagem inconsistente entre páginas | útil como sinal de mudança |
| SaaS Price Watch | JSON público estático | pequena | só descoberta |
| SaaS Price Pulse, SaaS Price DB | API em lista de espera ou não confirmada | não medida | fora por ora |
| ToolCompare (`toolcompare.net/data`) | descrito como JSON público sem chave, 512 produtos, CC BY 4.0, com URL, data e a frase lida por plano | não medida | em 2026-12-02 o domínio responde "Parked Domain" (Hostinger) e não serve o dataset; a licença CC BY 4.0 seria compatível com o nosso conteúdo. Reavaliar se voltar |
| VerifiedPricing (`verifiedpricing.com/developers`) | exige chave de conta, acesso antecipado e termos de agente | não medida | leituras automáticas das páginas dos fornecedores, "nenhuma verificada por humano"; registros revisados por pessoa existem, mas à parte |

## Medição do VerifiedPricing (2026-12-02, com chave)

- Acesso: `https://verifiedpricing.com/api/v1`, `Authorization: Bearer`, 1.000 consultas por dia e 10.000 por mês, 1 unidade por busca, o mesmo orçamento para REST e MCP. Disparos em paralelo recebem `global_rate_limit` (429): a rotina precisa ser serial, com pausa e recuo.
- Cobertura: 20 de 375 produtos sem plano aparecem (5%). Desses, só 6 têm valor em dólar (`datadog`, `firebase`, `grafana_cloud`, `snowflake`, `bigcommerce`, `activecampaign`); 11 vêm em euro (capturados da Finlândia, em outubro de 2026), e os demais sem valor (`heap`, `servicenow`, `adp`).
- Acerto onde há dólar: `zapier` (19,99, 0 e 69) e `okta` (6, 14 e 17) batem com as páginas oficiais; `langfuse` volta vazio. As observações trazem valor e período, mas quase nunca o nome do plano, e têm de 2 meses de idade.
- Termos: permitem navegar, comparar, citar e compartilhar com a URL de origem e a data junto.
- Decisão: segue como sinal (D8). Serve para descobrir produtos e checar valores já lidos, não como fonte de gravação.

## Teste do Playwright (2026-12-02, 12 páginas)

Chromium com `locale en-US`, fuso de Nova York e `Accept-Language` em inglês, lendo o texto da página renderizada.

- Leram preço em dólar: `datadog` (Pro 15 e Enterprise 23 por host por mês, o que bate com o VerifiedPricing), `midjourney` (Basic 10, Standard 30, Pro 60, Mega 120, a página que dava 403 no `urllib`), `hubspot` (Starter a partir de 7 por assento, vários hubs), `contentful` (Free 0, Lite 300 por mês) e `slack` (mostra preço cheio e preço promocional lado a lado, ainda ambíguo).
- Moeda errada: `stripe`, `docusign`, `canva` e `activecampaign` seguem em reais, porque o país é decidido pelo IP, não pelo navegador. Falta testar parâmetro de moeda ou rota por país em cada site.
- Sem texto de preço: `heap` e `hetzner`. Bloqueio: `mistral` (403).
- Leitura útil: 5 de 12 (cerca de 40%), contra 65 de 329 (20%) da sonda sem navegador. Ainda exige conferência humana (R2.3).

## Resultado do `precos:propor --navegador` (2026-12-02, 40 mais referenciados sem plano)

- 19 com candidatos em dólar (47%), 5 em moeda errada (`canva`, `activecampaign`, `enotas`, `mailchimp`, `stripe`), 10 sem texto de preço (a maioria de serviços AWS, onde o importador de API é o caminho certo), 3 bloqueadas (`contabilizei`, `adobe_photoshop`, `adobe_premiere_pro`) e 3 com erro de rede.
- "Candidato" não é plano: traz valor, moeda, período, nome provável e a marca de promoção, e uma pessoa confere na página antes de gravar. Páginas com muitos valores (`grafana_cloud`, `fastly_compute`, 40 candidatos) pedem a leitura do trecho.
- As propostas ficam em `private/propostas-precos/` (fora do git, D4). O comando não escreve em `content/`.

## Fonte candidata: SourceForge (registrada em 2026-12-03, a avaliar)

- Indicada pelo dono: `https://sourceforge.net/software/vendors/`, com preço inicial e avaliações de software comercial.
- Já verificado: o `robots.txt` não proíbe `/software/` para robôs comuns; a leitura simples (`curl`) recebe 403. Falta testar com o Playwright e ler os termos de uso (citar preço e avaliação, compatibilidade com CC BY 4.0).
- Papel provável, como as demais agregadoras (decisão 0): sinal e descoberta de produtos, e segunda opinião no valor lido na página oficial. Não é a fonte do valor gravado, porque agregadora não é o preço do fornecedor. As avaliações podem alimentar o critério de destaque, desde que a licença permita.
- Entra na tarefa 7 (sinais), depois da leitura dos termos.

## Rotina agendada (tarefa 7)

### Decisões

| # | Decisão | Motivo |
|---|---|---|
| D11 | Workflow `.github/workflows/precos-automatico.yml`, toda segunda às 06:00 UTC e sob demanda (`workflow_dispatch` com `limite` de propostas e `sinais` ligado ou não) | Ritmo semanal basta: preço de SaaS muda em meses |
| D12 | Duas trilhas. Oficial: `precos:importar --atualizar` troca o valor dos planos de AWS e Azure cuja API mudou. SaaS: frescor e sinais escolhem até 15 produtos e `precos:propor --navegador` lê a página oficial. A trilha SaaS nunca escreve em `content/` | API é fonte estruturada e pode virar diff; página lida é só proposta |
| D13 | O PR é sempre rascunho, na branch `precos/auto` (recriada a cada execução), com o rótulo `precos-auto`. Se já há um aberto, a rotina o atualiza em vez de abrir outro. Um PR exige diferença em arquivo: quando nenhum plano da trilha oficial mudou e só há propostas, a rotina atualiza uma issue com o mesmo rótulo e o mesmo relatório | Evita enxurrada de PRs e mantém uma fila só de conferência |
| D14 | Só o `GITHUB_TOKEN` da execução e, opcional, o segredo `VERIFIEDPRICING_KEY`. O PR aberto pelo `GITHUB_TOKEN` não dispara o `pr.yml`, então a rotina chama `gh workflow run pr.yml --ref <branch>` no fim, para o PR ter os checks | Limitação do GitHub; `pr.yml` já aceita `workflow_dispatch` |
| D15 | Falha de um produto não derruba a rotina. O corpo do PR lista produto, etapa e motivo (R7.2) | Uma página fora do ar não pode parar as outras |
| D16 | VerifiedPricing no máximo 150 buscas por execução, uma de cada vez com pausa de 1,5 s e recuo no 429 (orçamento de 1.000 por dia, dividido com uso manual) | Medido em 2026-12-02 |

### Fluxo

```mermaid
flowchart TD
  A[cron semanal ou dispatch] --> B[checkout, npm ci, instala Chromium]
  B --> C[precos:frescor<br/>planos vencidos por segmento]
  B --> D[precos:importar --atualizar<br/>AWS e Azure]
  B --> E[precos:sinais<br/>VerifiedPricing e PricePulse]
  C --> F[fila de candidatos<br/>vencidos + sinais + maiores sem plano]
  E --> F
  F --> G[precos:propor --navegador<br/>até 15 produtos]
  D --> H[arquivos de planos alterados]
  G --> I[propostas em artefato do workflow<br/>fora de content/]
  H --> J[commit na branch precos/auto-data]
  I --> K[relatório em Markdown]
  J --> L[PR rascunho com rótulo precos-auto]
  K --> L
  L --> M[gh workflow run pr.yml na branch]
  M --> N[pessoa confere, grava os planos do relatório e faz o merge]
```

### Endpoints acionados

| Etapa | Chamada | Chave | Papel |
|---|---|---|---|
| Importar AWS | `GET pricing.us-east-1.amazonaws.com/offers/v1.0/aws/index.json`, depois o índice de regiões da oferta e o arquivo `current` da região | não | fonte do valor |
| Importar Azure | `GET prices.azure.com/api/retail/prices?$filter=serviceName eq '…' and armRegionName eq '…' and priceType eq 'Consumption'`, seguindo `NextPageLink` | não | fonte do valor |
| Sinal VerifiedPricing | `GET verifiedpricing.com/api/v1/prices?product_id=product:<domínio>` com `Authorization: Bearer` | `VERIFIEDPRICING_KEY` | sinal: produto novo, valor diferente do gravado |
| Sinal PricePulse | `GET api/companies?changed=true` e `feed.xml` | não | sinal de mudança |
| Sinal ComparEdge | `api/v2`, só leitura para sinalizar | não | sinal; nada é copiado (licença não comercial) |
| Proposta SaaS | página de preço oficial, lida no Chromium (`locale en-US`) | não | proposta para conferência |
| Abrir PR | `gh pr create --draft`, `gh pr edit`, `gh workflow run pr.yml` | `GITHUB_TOKEN` | entrega |

### Lógica

1. **Frescor** (`precos:frescor --json`): planos com mais de 365 dias entram na fila como "vencido".
2. **Importar** (`precos:importar --atualizar`): para cada linha do `mapeamento.yaml`, se o valor da API difere do plano gravado de mesmo nome em mais de 0,5%, o arquivo é reescrito com o valor novo, a `data` de hoje e a `fonte`. O histórico fica no git; o merge do PR é a conferência (R4.2). Produto sem arquivo ganha o arquivo, como hoje.
3. **Sinais** (`precos:sinais`): três casos.
   - **Divergência:** produto com plano e valor em dólar do agregador diferente do gravado em mais de 5%, na mesma unidade de período, vira candidato "mudança".
   - **Descoberta:** produto sem plano que aparece com valor em dólar vira candidato "descoberta".
   - **Mudança declarada:** o PricePulse marca `changed` e o nome casa com um produto do catálogo.
   Moeda diferente de dólar é descartada, como no `propor`. Cada sinal grava de onde veio e a data.
4. **Fila**: união de vencidos, sinais e os mais referenciados sem plano, sem repetir, ordenada por prioridade (sinal de mudança, vencido, descoberta, referências) e cortada em `limite` (15).
5. **Propor**: para cada item da fila, `precos:propor --navegador` com a URL forçada quando o produto partilha o site. O resultado vira artefato do workflow e uma tabela no PR (produto, estado, candidatos em dólar, sinal que motivou).
6. **PR**: commit só do que a trilha oficial alterou, mais o relatório `private/relatorio-precos-auto.md` no corpo (não commitado). Se nada mudou e a fila está vazia, a rotina termina sem abrir PR.

### Limites e riscos

- Página de SaaS lida pelo Chromium pode vir em reais, bloqueada ou sem preço: a proposta registra o estado. A rotina não guarda contador entre execuções: o relatório lista os "candidatos a leitura manual" e a pessoa os move para `tools/precos/leitura-manual.json`, com o motivo, para a fila deixar de tentá-los.
- Mudar o repositório para aceitar PR criado por Actions e cadastrar `VERIFIEDPRICING_KEY` são ações do dono (D14).
- A rotina não acessa `~/.config`: a chave só existe como segredo do repositório.

## Riscos
- Valor de API por dimensão pode enganar (região, faixa). Mitigação: R1.3 e a `observacao` com região e dimensão.
- Extração de página pode ler promoção ou moeda errada. Mitigação: R2.2 e a conferência humana.
- Sites mudam de layout: a extração quebra em silêncio. Mitigação: proposta traz o trecho lido; diferença grande de valor entre duas leituras vira alerta.

## Decisões do dono (2026-12-02)

| # | Pergunta | Decisão |
|---|---|---|
| 0 | Agregadores só como sinal (D8) | Aceito |
| 1 | Pesquisa de nota nova (R3) | Bloqueia o merge: o check `precos` falha para nota ou linha nova sem plano e sem motivo registrado |
| 2 | Chave do GCP Cloud Billing (D7) | Em aberto: a chave só serviria para ler SKUs de uns 10 produtos do Google Cloud (`google_cloud`, BigQuery, Spanner, Run, Pub/Sub, Bigtable, GKE, Memorystore, Workflows). Sem a chave, o Playwright (decisão 3) tenta as páginas e o restante fica manual. Pedir a chave só se a leitura por página não bastar |
| 3 | Playwright | Aceito para as páginas com JavaScript, na fase 2 (D5 passa a incluir `precos:propor --navegador`) |
