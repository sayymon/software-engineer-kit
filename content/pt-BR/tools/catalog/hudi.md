---
id: hudi
tipo: ferramenta
nome: Apache Hudi
formasDeEntrega:
  - SOFTWARE
  - BIBLIOTECA
empresa: "[[apache_software_foundation|Apache Software Foundation]]"
aliases:
  - Hudi
website: https://hudi.apache.org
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
  - exige configuração de tabela, compactação e limpeza
dataVerificacao: 2026-12-02
licenca:
  - Apache-2.0
tags:
  - ferramenta
  - dados
  - lakehouse
destaques:
  - categoria: warehouse_lakehouse
    nivel: custo-beneficio
    criterio: tabela com upsert e processamento incremental, licença Apache-2.0 lida em 2026-12-02
---
# Apache Hudi
## Informações Básicas
- **Tipos:** SOFTWARE, BIBLIOTECA
- **Empresa/Fabricante:** [[apache_software_foundation|Apache Software Foundation]]
- **Website:** https://hudi.apache.org
- **Categorias:** [[warehouse_lakehouse|Data warehouse e lakehouse]]
- **Modelo de contratação:** open-source, free
- **Preço (USD):** gratuito, Apache-2.0
- **Data de verificação:** 2026-12-02
- **Fonte do preço:** https://github.com/apache/hudi
## Descrição
Formato de tabela para lakehouse com upsert, delete e processamento incremental sobre arquivo em armazenamento de objeto.
## Quando Utilizar
- Tabela que precisa de atualização e exclusão frequentes
- Pipeline incremental com latência menor
- Lakehouse com carga de CDC
### Quando NÃO utilizar
- Tabela apenas append-only e simples
- Sem rotina de compactação e limpeza
## Compatibilidade e Plataformas
- **Plataformas:** linux, self-hosted, cloud, cli
- **Linguagens:** agnostica
- **Porte:** media, grande
- **Segmentos:** geral, dados-analytics
## Restrições e Especificações
- Compactação e limpeza são obrigatórias para não degradar
- Escolha do tipo de tabela muda custo de leitura e escrita
- CDC sem contrato de dado propaga erro
## Alternativas
- [[iceberg|Apache Iceberg]]
- Delta Lake
## Custo e Contratação
- Gratuito, licença Apache-2.0, lida no repositório em 2026-12-02
- **Fonte:** https://github.com/apache/hudi
## Relacionamentos
- **Empresa:** [[apache_software_foundation|Apache Software Foundation]]
- **Categorias:** [[warehouse_lakehouse|Data warehouse e lakehouse]]
