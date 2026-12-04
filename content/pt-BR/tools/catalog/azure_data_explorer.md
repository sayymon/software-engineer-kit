---
id: azure_data_explorer
tipo: ferramenta
nome: Azure Data Explorer
formasDeEntrega:
  - SOFTWARE
  - SERVICO
empresa: "[[microsoft|Microsoft]]"
aliases:
  - Azure Data Explorer
categorias:
  - "[[serie_temporal|Série temporal]]"
funcionalidades: []
casosDeUso:
  - "[[conectar_planta_fornecedores_e_financas|Conectar planta, fornecedores e finanças ao ERP corporativo]]"
  - "[[analisar_safras_e_operacao_de_campo|Analisar safras e integrar a operação de campo ao ERP]]"
  - "[[coletar_dados_do_chao_de_fabrica|Coletar dados do chão de fábrica e integrá-los ao ERP]]"
modelos: []
modeloContratacao:
  - subscription
plataformas:
  - cloud
  - self-hosted
  - linux
  - api
linguagens:
  - sql
porte:
  - media
  - grande
segmentos:
  - geral
restricoes:
  - preço não verificado nas páginas oficiais; confirme antes de contratar
dataVerificacao: 2026-11-21
tags:
  - ferramenta
  - serie-temporal
destaques:
  - categoria: serie_temporal
    nivel: qualidade-maxima
    criterio: não verificado
  - casoDeUso: analisar_safras_e_operacao_de_campo
    nivel: qualidade-maxima
    criterio: não verificado
  - casoDeUso: coletar_dados_do_chao_de_fabrica
    nivel: qualidade-maxima
    criterio: não verificado
---
# Azure Data Explorer
## Informações Básicas
- **Tipos:** SOFTWARE, SERVICO
- **Empresa/Fabricante:** [[microsoft|Microsoft]]
- **Website:** https://azure.microsoft.com/products/data-explorer
- **Categorias:** [[serie_temporal|Série temporal]]
- **Modelo de contratação:** subscription
- **Preço (USD):** não verificado (página oficial: https://azure.microsoft.com/pricing/details/data-explorer/)
- **Data de verificação:** 2026-11-21
- **Fonte do preço:** não verificado
## Descrição
Análise de telemetria e logs em grande volume com linguagem Kusto.
## Quando Utilizar
- Referência da faixa qualidade máxima em [[serie_temporal|Série temporal]].
- Escolha quando a qualidade, a escala ou o suporte máximos justificam o custo.
### Quando NÃO utilizar
- Quando o orçamento é restrito e as faixas mais baratas já resolvem o problema.
## Compatibilidade e Plataformas
- **Plataformas:** cloud, self-hosted, linux, api
- **Linguagens:** sql
- **Porte:** media, grande
- **Segmentos:** geral
## Restrições e Especificações
- preço não verificado nas páginas oficiais; confirme antes de contratar
## Alternativas
- [[timescaledb|TimescaleDB]]
- VictoriaMetrics
- QuestDB
- [[influxdb_cloud|InfluxDB Cloud]]
- Timescale Cloud
- [[amazon_timestream|Amazon Timestream (ferramenta)]]
- Google Cloud Bigtable
- KX kdb Insights
## Custo e Contratação
- não verificado (página oficial: https://azure.microsoft.com/pricing/details/data-explorer/)
- **Fonte:** não verificado
## Relacionamentos
- **Empresa:** [[microsoft|Microsoft]]
- **Categorias:** [[serie_temporal|Série temporal]]
- **Mapa:** [[hub_tools|Mapa de Ferramentas de Engenharia]]
