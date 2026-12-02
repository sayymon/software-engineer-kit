---
id: qdrant
tipo: ferramenta
nome: Qdrant
formasDeEntrega:
  - SOFTWARE
  - PLATAFORMA
empresa: "[[qdrant_comunidade|Qdrant (comunidade)]]"
aliases:
  - Qdrant Vector Database
website: https://qdrant.tech
categorias:
  - "[[vector_store|Vector store]]"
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
  - api
linguagens:
  - agnostica
porte:
  - pequena
  - media
  - grande
segmentos:
  - geral
  - desenvolvimento-software
restricoes:
  - o serviço gerenciado tem preço e política próprios
dataVerificacao: 2026-12-02
licenca:
  - Apache-2.0
tags:
  - ferramenta
  - ia
  - banco-vetorial
destaques:
  - categoria: vector_store
    nivel: essencial
    criterio: busca vetorial com filtro e execução local, licença Apache-2.0 lida em 2026-12-02
---
# Qdrant
## Informações Básicas
- **Tipos:** SOFTWARE, PLATAFORMA
- **Empresa/Fabricante:** [[qdrant_comunidade|Qdrant (comunidade)]]
- **Website:** https://qdrant.tech
- **Categorias:** [[vector_store|Vector store]]
- **Modelo de contratação:** open-source, free
- **Preço (USD):** gratuito, Apache-2.0; serviço gerenciado à parte
- **Data de verificação:** 2026-12-02
- **Fonte do preço:** https://github.com/qdrant/qdrant
## Descrição
Banco vetorial para busca por similaridade, com filtro por metadado, replicação e execução local ou em nuvem.
## Quando Utilizar
- Busca semântica e RAG com filtro de metadado
- Recomendação e deduplicação por vetor
- Necessidade de controle sobre o índice e o dado
### Quando NÃO utilizar
- Busca simples por palavra-chave
- Quando o volume não justifica um banco vetorial dedicado
## Compatibilidade e Plataformas
- **Plataformas:** linux, self-hosted, cloud, api
- **Linguagens:** agnostica
- **Porte:** pequena, media, grande
- **Segmentos:** geral, desenvolvimento-software
## Restrições e Especificações
- Dimensão do vetor e métrica precisam ser fixadas antes da carga
- Índice e memória crescem com o volume; dimensione antes
- O serviço gerenciado tem custo e política próprios
## Alternativas
- [[pgvector|pgvector]]
- Weaviate
- [[pinecone|Pinecone]]
## Custo e Contratação
- Gratuito, licença Apache-2.0, lida no repositório em 2026-12-02
- **Fonte:** https://github.com/qdrant/qdrant
## Relacionamentos
- **Empresa:** [[qdrant_comunidade|Qdrant (comunidade)]]
- **Categorias:** [[vector_store|Vector store]]
