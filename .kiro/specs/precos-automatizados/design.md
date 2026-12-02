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

## Riscos
- Valor de API por dimensão pode enganar (região, faixa). Mitigação: R1.3 e a `observacao` com região e dimensão.
- Extração de página pode ler promoção ou moeda errada. Mitigação: R2.2 e a conferência humana.
- Sites mudam de layout: a extração quebra em silêncio. Mitigação: proposta traz o trecho lido; diferença grande de valor entre duas leituras vira alerta.

## Perguntas para o dono
1. A pesquisa de nota nova (R3) deve bloquear o merge ou só aparecer no relatório?
2. Posso pedir a chave gratuita do GCP Cloud Billing (D7), ou GCP fica manual?
3. Vale incluir um navegador sem interface (Playwright, já no projeto) para as páginas com JavaScript na fase 2?
