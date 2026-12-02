---
id: confluent_cloud
tipo: ferramenta
nome: Confluent Cloud
formasDeEntrega:
  - SOFTWARE
  - SERVICO
empresa: "[[confluent_inc|Confluent Inc]]"
aliases:
  - Confluent Cloud
categorias:
  - "[[mensageria_streaming|Mensageria e streaming]]"
funcionalidades: []
casosDeUso:
  - "[[bancos_e_seguros_grande_empresa|Bancos e seguros (grande empresa)]]"
  - "[[telecom_grande_empresa|Telecom (grande empresa)]]"
  - "[[marketplace_e_plataformas_grande_empresa|Marketplace e plataformas (grande empresa)]]"
  - "[[arquitetura_e_system_design|Arquitetura e system design]]"
  - "[[engenharia_de_dados_e_etl|Engenharia de dados e ETL]]"
  - "[[logistica_media_empresa|Logística (média empresa)]]"
modelos: []
modeloContratacao:
  - subscription
precoUSD: 0
plataformas:
  - cloud
  - self-hosted
  - linux
  - api
linguagens:
  - agnostica
porte:
  - media
  - grande
segmentos:
  - geral
restricoes:
  - plano gratuito verificado; consumo acima do incluído é cobrado (plano Basic a US$ 0/mês; Standard a partir de ~US$ 385/mês)
dataVerificacao: 2026-11-21
fontePreco: https://www.confluent.io/confluent-cloud/pricing/
tags:
  - ferramenta
  - mensageria-streaming
destaques:
  - categoria: captura_mudancas_event_store
    nivel: qualidade-maxima
    criterio: não verificado
  - categoria: mensageria_streaming
    nivel: qualidade-maxima
    criterio: não verificado
  - casoDeUso: arquitetura_e_system_design
    variacao: arq-mensageria
    nivel: qualidade-maxima
    criterio: não verificado
  - casoDeUso: engenharia_de_dados_e_etl
    variacao: etl-streaming-eventos
    nivel: qualidade-maxima
    criterio: não verificado
  - casoDeUso: logistica_media_empresa
    nivel: qualidade-maxima
    criterio: não verificado
  - casoDeUso: telecom_grande_empresa
    nivel: qualidade-maxima
    criterio: não verificado
---
# Confluent Cloud
## Informações Básicas
- **Tipos:** SOFTWARE, SERVICO
- **Empresa/Fabricante:** [[confluent_inc|Confluent Inc]]
- **Website:** https://www.confluent.io
- **Categorias:** [[mensageria_streaming|Mensageria e streaming]]
- **Modelo de contratação:** subscription
- **Preço (USD):** US$ 0 por plano Basic a US$ 0/mês; Standard a partir de ~US$ 385/mês (plano Basic, página oficial consultada em 2026-11-21)
- **Data de verificação:** 2026-11-21
- **Fonte do preço:** https://www.confluent.io/confluent-cloud/pricing/
## Descrição
[[apache_kafka|Kafka]] gerenciado com conectores e governança.
## Quando Utilizar
- Referência da faixa qualidade máxima em [[mensageria_streaming|Mensageria e streaming]].
- Escolha quando a qualidade, a escala ou o suporte máximos justificam o custo.
### Quando NÃO utilizar
- Quando o orçamento é restrito e as faixas mais baratas já resolvem o problema.
## Compatibilidade e Plataformas
- **Plataformas:** cloud, self-hosted, linux, api
- **Linguagens:** agnostica
- **Porte:** media, grande
- **Segmentos:** geral
## Restrições e Especificações
- plano gratuito verificado; consumo acima do incluído é cobrado (plano Basic a US$ 0/mês; Standard a partir de ~US$ 385/mês)
## Alternativas
- [[rabbitmq|RabbitMQ]]
- [[nats|NATS]]
- [[apache_kafka|Apache Kafka]]
- [[amazon_sqs|Amazon SQS]]
- [[google|Google]] [[publish_subscribe|Pub/Sub]]
- Redpanda
- [[amazon_msk|Amazon MSK (ferramenta)]]
- Azure Event Hubs
## Custo e Contratação
- US$ 0 por plano Basic a US$ 0/mês; Standard a partir de ~US$ 385/mês (plano Basic, página oficial consultada em 2026-11-21)
- **Fonte:** https://www.confluent.io/confluent-cloud/pricing/
## Relacionamentos
- **Empresa:** [[confluent_inc|Confluent Inc]]
- **Categorias:** [[mensageria_streaming|Mensageria e streaming]]
- **Mapa:** [[hub_tools|Mapa de Ferramentas de Engenharia]]
