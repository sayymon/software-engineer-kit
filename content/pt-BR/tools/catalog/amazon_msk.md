---
id: amazon_msk
tipo: ferramenta
nome: Amazon MSK
formasDeEntrega:
  - SOFTWARE
  - SERVICO
empresa: "[[amazon_web_services|Amazon Web Services]]"
aliases:
  - Amazon MSK
categorias:
  - "[[mensageria_streaming|Mensageria e streaming]]"
funcionalidades: []
casosDeUso:
  - "[[arquitetura_e_system_design|Arquitetura e system design]]"
  - "[[engenharia_de_dados_e_etl|Engenharia de dados e ETL]]"
  - "[[logistica_media_empresa|Logística (média empresa)]]"
  - "[[telecom_grande_empresa|Telecom (grande empresa)]]"
modelos: []
modeloContratacao:
  - subscription
precoUSD: 0.204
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
  - precoUSD é a tarifa de hora (broker kafka.m7g.large), não um valor mensal
dataVerificacao: 2026-11-21
fontePreco: https://aws.amazon.com/msk/pricing/
tags:
  - ferramenta
  - mensageria-streaming
destaques:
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
# Amazon MSK (ferramenta)
## Informações Básicas
- **Tipos:** SOFTWARE, SERVICO
- **Empresa/Fabricante:** [[amazon_web_services|Amazon Web Services]]
- **Website:** https://aws.amazon.com/msk/
- **Categorias:** [[mensageria_streaming|Mensageria e streaming]]
- **Modelo de contratação:** subscription
- **Preço (USD):** US$ 0.2 por hora (broker kafka.m7g.large) (plano Provisioned, página oficial consultada em 2026-11-21)
- **Data de verificação:** 2026-11-21
- **Fonte do preço:** https://aws.amazon.com/msk/pricing/
## Descrição
[[apache_kafka|Kafka]] gerenciado da AWS.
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
- precoUSD é a tarifa de hora (broker kafka.m7g.large), não um valor mensal
## Alternativas
- [[rabbitmq|RabbitMQ]]
- [[nats|NATS]]
- [[apache_kafka|Apache Kafka]]
- [[amazon_sqs|Amazon SQS]]
- [[google|Google]] [[publish_subscribe|Pub/Sub]]
- Redpanda
- [[confluent_cloud|Confluent Cloud]]
- Azure Event Hubs
## Custo e Contratação
- US$ 0.2 por hora (broker kafka.m7g.large) (plano Provisioned, página oficial consultada em 2026-11-21)
- **Fonte:** https://aws.amazon.com/msk/pricing/
## Relacionamentos
- **Empresa:** [[amazon_web_services|Amazon Web Services]]
- **Categorias:** [[mensageria_streaming|Mensageria e streaming]]
- **Nota anterior:** [[amazon_msk|Amazon MSK]]
- **Mapa:** [[hub_tools|Mapa de Ferramentas de Engenharia]]
