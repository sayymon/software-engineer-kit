---
id: iceberg
tipo: ferramenta
nome: Apache Iceberg
formasDeEntrega:
  - SOFTWARE
  - BIBLIOTECA
empresa: "[[apache_software_foundation|Apache Software Foundation]]"
aliases:
  - Iceberg
website: https://iceberg.apache.org
categorias:
  - "[[warehouse_lakehouse|Data warehouse e lakehouse]]"
funcionalidades: []
casosDeUso: []
modelos: []
modeloContratacao:
  - open-source
  - free
plataformas:
  - linux
  - self-hosted
  - cloud
  - cli
linguagens:
  - agnostica
porte:
  - media
  - grande
segmentos:
  - geral
  - dados-analytics
restricoes:
  - exige catálogo e manutenção de arquivo e metadado
dataVerificacao: 2026-12-02
licenca:
  - Apache-2.0
tags:
  - ferramenta
  - dados
  - lakehouse
destaques:
  - categoria: warehouse_lakehouse
    nivel: essencial
    criterio: formato de tabela aberto com transação e evolução de schema, licença Apache-2.0 lida em 2026-12-02
---
# Apache Iceberg
## Informações Básicas
- **Tipos:** SOFTWARE, BIBLIOTECA
- **Empresa/Fabricante:** [[apache_software_foundation|Apache Software Foundation]]
- **Website:** https://iceberg.apache.org
- **Categorias:** [[warehouse_lakehouse|Data warehouse e lakehouse]]
- **Modelo de contratação:** open-source, free
- **Preço (USD):** gratuito, Apache-2.0
- **Data de verificação:** 2026-12-02
- **Fonte do preço:** https://github.com/apache/iceberg
## Descrição
Formato de tabela aberto para lakehouse com transação, evolução de schema, partição oculta e viagem no tempo.
## Quando Utilizar
- Tabela analítica que precisa de escrita concorrente e histórico
- Lakehouse com múltiplos motores de consulta
- Evolução de schema sem reescrever tudo
### Quando NÃO utilizar
- Arquivo pequeno de uso único
- Ambiente sem catálogo e sem manutenção de metadado
## Compatibilidade e Plataformas
- **Plataformas:** linux, self-hosted, cloud, cli
- **Linguagens:** agnostica
- **Porte:** media, grande
- **Segmentos:** geral, dados-analytics
## Restrições e Especificações
- Compactação e expiração de snapshot precisam de rotina
- Catálogo é parte da arquitetura
- Clareza de partição evita varredura cara
## Alternativas
- [[hudi|Apache Hudi]]
- Delta Lake
## Custo e Contratação
- Gratuito, licença Apache-2.0, lida no repositório em 2026-12-02
- **Fonte:** https://github.com/apache/iceberg
## Relacionamentos
- **Empresa:** [[apache_software_foundation|Apache Software Foundation]]
- **Categorias:** [[warehouse_lakehouse|Data warehouse e lakehouse]]
