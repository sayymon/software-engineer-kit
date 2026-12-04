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
  - "[[sustentar_sistemas_financeiros_em_escala|Sustentar sistemas financeiros em escala]]"
  - "[[tratar_eventos_e_telemetria_de_rede|Tratar eventos e telemetria de rede em escala]]"
  - "[[conectar_vendedores_e_compradores_em_escala|Conectar vendedores e compradores em escala]]"
  - "[[arquitetura_e_system_design|Arquitetura e system design]]"
  - "[[engenharia_de_dados_e_etl|Engenharia de dados e ETL]]"
  - "[[rastrear_entregas_e_frotas|Rastrear entregas e frotas em tempo real]]"
modelos: []
modeloContratacao:
  - subscription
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
  - casoDeUso: rastrear_entregas_e_frotas
    nivel: qualidade-maxima
    criterio: não verificado
  - casoDeUso: tratar_eventos_e_telemetria_de_rede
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
