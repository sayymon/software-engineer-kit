---
id: conectar_vendedores_e_compradores_em_escala
tipo: caso-de-uso
nome: Conectar vendedores e compradores em escala
aliases:
  - marketplace-e-plataformas-grande-empresa
  - Marketplace e plataformas (grande empresa)
descricao: Conectar vendedores e compradores em escala com pagamentos divididos, busca, eventos, jobs duráveis e observabilidade.
funcionalidadesNecessarias:
  - "[[integracao_de_apis|Integração de APIs]]"
  - "[[automacao_de_workflow|Automação de workflow]]"
  - "[[busca_semantica|Busca semântica]]"
  - "[[geracao_de_embeddings|Geração de embeddings]]"
categorias:
  - "[[pagamentos|Pagamentos]]"
  - "[[mensageria_streaming|Mensageria e streaming]]"
  - "[[busca_analitico|Busca]]"
  - "[[analitico_olap|Banco analítico (OLAP)]]"
  - "[[observabilidade_apm|Observabilidade e APM]]"
  - "[[filas_jobs_background|Filas e jobs em background]]"
  - "[[banco_relacional|Banco relacional]]"
  - "[[serverless_edge|Serverless]]"
  - "[[edge_computing|Edge computing]]"
criteriosDesempate:
  - custo
  - privacidade-de-dados
  - lock-in
criterioPadrao: lock-in
porte:
  - grande
segmentos:
  - varejo-ecommerce
  - software-saas
nicho: plataformas de dois lados e marketplaces
nivel: caso
eixo: cenario
macro: "[[negocio_por_setor|Negócio por setor]]"
variacoes:
  - id: marketplace-pagamentos-eventos
    nome: Pagamentos e eventos
    descricao: Pagamento split, mensageria e jobs.
    funcionalidades:
      - "[[integracao_de_apis|Integração de APIs]]"
      - "[[automacao_de_workflow|Automação de workflow]]"
    parametros:
      - chave: Porte
        valor: Marketplace de grande porte
        fonte: editorial
      - chave: Regulação aplicável
        valor: Regras do Pix e do arranjo de pagamentos do Banco Central
        fonte: não verificado
      - chave: Volume típico
        valor: Milhões de transações por mês
        fonte: editorial
  - id: marketplace-busca-escala
    nome: Busca e escala
    descricao: Busca de catálogo, banco relacional e edge.
    funcionalidades:
      - "[[busca_semantica|Busca semântica]]"
      - "[[geracao_de_embeddings|Geração de embeddings]]"
    excecao: ""
    parametros:
      - chave: Porte
        valor: Marketplace de grande porte
        fonte: editorial
      - chave: Regulação aplicável
        valor: Nenhuma específica
        fonte: editorial
      - chave: Volume típico
        valor: Milhões de buscas por dia
        fonte: editorial
tags:
  - caso-de-uso
  - ferramenta
---
# Conectar vendedores e compradores em escala
## Descrição
Conectar vendedores e compradores em escala com pagamentos divididos, busca, eventos, jobs duráveis e observabilidade.
## Quando aplicar
- Repassar valores entre várias partes
- Manter busca e eventos em alta escala
## Pilha por categoria
- [[pagamentos|Pagamentos]] - split e repasse
- [[mensageria_streaming|Mensageria e streaming]] - eventos da plataforma
- [[busca_analitico|Busca e analítico]] - busca de ofertas
- [[observabilidade_apm|Observabilidade e APM]] - estabilidade da plataforma
- [[filas_jobs_background|Filas e jobs em background]] - processos duráveis
- [[banco_relacional|Banco relacional]] - dados transacionais
- [[serverless_edge|Serverless e edge]] - picos e latência global
## Critérios de desempate
- **custo:** menor gasto total (assinatura, tokens, tempo)
- **privacidade-de-dados:** onde os dados são processados e se treinam o modelo
- **lock-in:** facilidade de trocar de fornecedor depois
- **Critério padrão deste caso:** lock-in. Plataformas crescem por anos, e componentes de dados e eventos portáveis facilitam evoluir a arquitetura.
## Relacionamentos
- **Mapa:** [[hub_tools|Mapa de Ferramentas de Engenharia]]
- **Porte:** grande empresa
- **Macro:** [[negocio_por_setor|Negócio por setor]]
