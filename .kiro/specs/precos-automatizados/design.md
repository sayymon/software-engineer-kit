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

## Riscos
- Valor de API por dimensão pode enganar (região, faixa). Mitigação: R1.3 e a `observacao` com região e dimensão.
- Extração de página pode ler promoção ou moeda errada. Mitigação: R2.2 e a conferência humana.
- Sites mudam de layout: a extração quebra em silêncio. Mitigação: proposta traz o trecho lido; diferença grande de valor entre duas leituras vira alerta.

## Perguntas para o dono
0. Aceita que agregadores sejam só sinal (D8), dado o limite de licença e de cobertura?
1. A pesquisa de nota nova (R3) deve bloquear o merge ou só aparecer no relatório?
2. Posso pedir a chave gratuita do GCP Cloud Billing (D7), ou GCP fica manual?
3. Vale incluir um navegador sem interface (Playwright, já no projeto) para as páginas com JavaScript na fase 2?
