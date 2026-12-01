---
id: amazon_dynamodb
tipo: ferramenta
nome: Amazon DynamoDB
formasDeEntrega:
  - SOFTWARE
  - SERVICO
empresa: "[[amazon_web_services|Amazon Web Services]]"
aliases:
  - Amazon DynamoDB
categorias:
  - "[[chave_valor_cache|Chave-valor e cache]]"
estruturasDeDados:
  - "[[tabela_hash|Tabela hash]]"
padroes:
  - "[[cache_aside|Cache-aside]]"
  - "[[database_per_service|Database per Service]]"
  - "[[sharding|Sharding]]"
funcionalidades: []
casosDeUso: []
modelos: []
modeloContratacao:
  - subscription
precoUSD: não verificado
plataformas:
  - cloud
  - self-hosted
  - linux
  - cli
linguagens:
  - agnostica
porte:
  - pequena
  - media
  - grande
segmentos:
  - geral
restricoes:
  - preço não verificado nas páginas oficiais; confirme antes de contratar
dataVerificacao: 2026-11-21
fontePreco: não verificado
tags:
  - ferramenta
  - chave-valor-cache
destaques:
  - categoria: chave_valor_cache
    nivel: qualidade-maxima
    criterio: não verificado
---
# Amazon DynamoDB (ferramenta)
## Informações Básicas
- **Tipos:** SOFTWARE, SERVICO
- **Empresa/Fabricante:** [[amazon_web_services|Amazon Web Services]]
- **Website:** https://aws.amazon.com/dynamodb/
- **Categorias:** [[chave_valor_cache|Chave-valor e cache]]
- **Modelo de contratação:** subscription
- **Preço (USD):** não verificado (página oficial: https://aws.amazon.com/dynamodb/pricing/)
- **Data de verificação:** 2026-11-21
- **Fonte do preço:** não verificado
## Descrição
Banco chave-valor e documento serverless da AWS com latência de milissegundos.
## Quando Utilizar
- Referência da faixa qualidade máxima em [[chave_valor_cache|Chave-valor e cache]].
- Escolha quando a qualidade, a escala ou o suporte máximos justificam o custo.
### Quando NÃO utilizar
- Quando o orçamento é restrito e as faixas mais baratas já resolvem o problema.
## Compatibilidade e Plataformas
- **Plataformas:** cloud, self-hosted, linux, cli
- **Linguagens:** agnostica
- **Porte:** pequena, media, grande
- **Segmentos:** geral
## Restrições e Especificações
- preço não verificado nas páginas oficiais; confirme antes de contratar
## Alternativas
- [[redis|Redis (ferramenta)]]
- Valkey
- DragonflyDB
- [[upstash|Upstash]]
- Redis Cloud
- Amazon ElastiCache
- Azure Managed Redis
- Google Memorystore
## Custo e Contratação
- não verificado (página oficial: https://aws.amazon.com/dynamodb/pricing/)
- **Fonte:** não verificado
## Relacionamentos
- **Empresa:** [[amazon_web_services|Amazon Web Services]]
- **Categorias:** [[chave_valor_cache|Chave-valor e cache]]
- **Nota anterior:** [[amazon_dynamodb|Amazon DynamoDB]]
- **Mapa:** [[hub_tools|Mapa de Ferramentas de Engenharia]]
