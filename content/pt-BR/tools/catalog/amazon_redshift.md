---
id: amazon_redshift
tipo: ferramenta
nome: Amazon Redshift
formasDeEntrega:
  - PLATAFORMA
  - SERVICO
empresa: "[[amazon_web_services|Amazon Web Services]]"
aliases:
  - Amazon Redshift
categorias:
  - "[[warehouse_lakehouse|Data warehouse e lakehouse]]"
funcionalidades: []
casosDeUso:
  - "[[analise_de_dados_e_bi|Análise de dados e BI]]"
  - "[[bancos_e_seguros_grande_empresa|Bancos e seguros (grande empresa)]]"
  - "[[engenharia_de_dados_e_etl|Engenharia de dados e ETL]]"
  - "[[industria_e_supply_chain_grande_empresa|Indústria e supply chain (grande empresa)]]"
modelos: []
modeloContratacao:
  - subscription
precoUSD: 0.543
plataformas:
  - cloud
  - web
  - cli
linguagens:
  - sql
porte:
  - media
  - grande
segmentos:
  - geral
restricoes:
  - precoUSD é a tarifa de hora (provisionado, a partir de), não um valor mensal
dataVerificacao: 2026-11-21
fontePreco: https://aws.amazon.com/redshift/pricing/
tags:
  - ferramenta
  - warehouse-lakehouse
destaques:
  - categoria: warehouse_lakehouse
    nivel: qualidade-maxima
    criterio: não verificado
  - casoDeUso: analise_de_dados_e_bi
    variacao: bi-warehouse-consulta
    nivel: qualidade-maxima
    criterio: não verificado
  - casoDeUso: bancos_e_seguros_grande_empresa
    nivel: qualidade-maxima
    criterio: não verificado
  - casoDeUso: engenharia_de_dados_e_etl
    variacao: etl-transformacao-sql
    nivel: qualidade-maxima
    criterio: não verificado
  - casoDeUso: industria_e_supply_chain_grande_empresa
    variacao: supply-analitica-telemetria
    nivel: qualidade-maxima
    criterio: não verificado
---
# Amazon Redshift (ferramenta)
## Informações Básicas
- **Tipos:** PLATAFORMA, SERVICO
- **Empresa/Fabricante:** [[amazon_web_services|Amazon Web Services]]
- **Website:** https://aws.amazon.com/redshift/
- **Categorias:** [[warehouse_lakehouse|Data warehouse e lakehouse]]
- **Modelo de contratação:** subscription
- **Preço (USD):** US$ 0.54 por hora (provisionado, a partir de) (plano Provisioned, página oficial consultada em 2026-11-21)
- **Data de verificação:** 2026-11-21
- **Fonte do preço:** https://aws.amazon.com/redshift/pricing/
## Descrição
Data warehouse gerenciado da AWS.
## Quando Utilizar
- Referência da faixa qualidade máxima em [[warehouse_lakehouse|Data warehouse e lakehouse]].
- Escolha quando a qualidade, a escala ou o suporte máximos justificam o custo.
### Quando NÃO utilizar
- Quando o orçamento é restrito e as faixas mais baratas já resolvem o problema.
## Compatibilidade e Plataformas
- **Plataformas:** cloud, web, cli
- **Linguagens:** sql
- **Porte:** media, grande
- **Segmentos:** geral
## Restrições e Especificações
- precoUSD é a tarifa de hora (provisionado, a partir de), não um valor mensal
## Alternativas
- [[clickhouse|ClickHouse]]
- DuckDB
- Trino
- [[motherduck|MotherDuck]]
- [[google_bigquery|Google BigQuery]]
- [[amazon_athena|Amazon Athena]]
- [[snowflake|Snowflake]]
- Databricks
## Custo e Contratação
- US$ 0.54 por hora (provisionado, a partir de) (plano Provisioned, página oficial consultada em 2026-11-21)
- **Fonte:** https://aws.amazon.com/redshift/pricing/
## Relacionamentos
- **Empresa:** [[amazon_web_services|Amazon Web Services]]
- **Categorias:** [[warehouse_lakehouse|Data warehouse e lakehouse]]
- **Nota anterior:** [[amazon_redshift|Amazon Redshift]]
- **Mapa:** [[hub_tools|Mapa de Ferramentas de Engenharia]]
