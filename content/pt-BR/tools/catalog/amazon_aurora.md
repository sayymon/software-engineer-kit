---
id: amazon_aurora
tipo: ferramenta
nome: Amazon Aurora
formasDeEntrega:
  - SOFTWARE
  - SERVICO
empresa: "[[amazon_web_services|Amazon Web Services]]"
aliases:
  - Amazon Aurora
categorias:
  - "[[banco_relacional|Banco relacional]]"
funcionalidades: []
casosDeUso:
  - "[[arquitetura_e_system_design|Arquitetura e system design]]"
  - "[[operar_produto_financeiro|Operar um produto financeiro com dados consistentes e identidade segura]]"
modelos: []
modeloContratacao:
  - subscription
  - enterprise
plataformas:
  - cloud
  - self-hosted
  - linux
  - cli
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
  - banco-relacional
destaques:
  - categoria: banco_relacional
    nivel: qualidade-maxima
    criterio: não verificado
  - casoDeUso: arquitetura_e_system_design
    variacao: arq-escolha-dados
    nivel: qualidade-maxima
    criterio: não verificado
  - casoDeUso: operar_produto_financeiro
    nivel: qualidade-maxima
    criterio: não verificado
---
# Amazon Aurora (ferramenta)
## Informações Básicas
- **Tipos:** SOFTWARE, SERVICO
- **Empresa/Fabricante:** [[amazon_web_services|Amazon Web Services]]
- **Website:** https://aws.amazon.com/rds/aurora/
- **Categorias:** [[banco_relacional|Banco relacional]]
- **Modelo de contratação:** subscription, enterprise
- **Preço (USD):** não verificado (página oficial: https://aws.amazon.com/rds/aurora/pricing/)
- **Data de verificação:** 2026-11-21
- **Fonte do preço:** não verificado
## Descrição
MySQL e Postgres gerenciados da AWS com alta disponibilidade e desempenho elevado.
## Quando Utilizar
- Referência da faixa qualidade máxima em [[banco_relacional|Banco relacional]].
- Escolha quando a qualidade, a escala ou o suporte máximos justificam o custo.
### Quando NÃO utilizar
- Quando o orçamento é restrito e as faixas mais baratas já resolvem o problema.
## Compatibilidade e Plataformas
- **Plataformas:** cloud, self-hosted, linux, cli
- **Linguagens:** sql
- **Porte:** media, grande
- **Segmentos:** geral
## Restrições e Especificações
- preço não verificado nas páginas oficiais; confirme antes de contratar
## Alternativas
- [[postgresql|PostgreSQL]]
- MariaDB
- SQLite
- [[neon|Neon]]
- PlanetScale
- CockroachDB
- Google Cloud Spanner
- Azure SQL Database
## Custo e Contratação
- não verificado (página oficial: https://aws.amazon.com/rds/aurora/pricing/)
- **Fonte:** não verificado
## Relacionamentos
- **Empresa:** [[amazon_web_services|Amazon Web Services]]
- **Categorias:** [[banco_relacional|Banco relacional]]
- **Nota anterior:** [[amazon_aurora|Amazon Aurora]]
- **Mapa:** [[hub_tools|Mapa de Ferramentas de Engenharia]]
