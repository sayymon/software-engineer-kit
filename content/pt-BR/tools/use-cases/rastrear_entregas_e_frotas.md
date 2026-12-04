---
id: rastrear_entregas_e_frotas
tipo: caso-de-uso
nome: Rastrear entregas e frotas em tempo real
aliases:
  - logistica-media-empresa
  - Logística (média empresa)
descricao: Rastrear entregas e frotas em tempo real com eventos, séries temporais, jobs agendados e aplicativo para motoristas.
funcionalidadesNecessarias:
  - "[[integracao_de_apis|Integração de APIs]]"
  - "[[automacao_de_workflow|Automação de workflow]]"
  - "[[geracao_de_codigo|Geração de código]]"
  - "[[edicao_de_codebase|Edição de codebase]]"
categorias:
  - "[[mensageria_streaming|Mensageria e streaming]]"
  - "[[serie_temporal|Série temporal]]"
  - "[[filas_jobs_background|Filas e jobs em background]]"
  - "[[observabilidade_apm|Observabilidade e APM]]"
  - "[[frameworks_mobile|Frameworks de mobile]]"
criteriosDesempate:
  - custo
  - privacidade-de-dados
  - lock-in
criterioPadrao: custo
porte:
  - media
segmentos:
  - logistica
nicho: transporte, armazenagem e entregas
nivel: caso
eixo: cenario
macro: "[[negocio_por_setor|Negócio por setor]]"
variacoes:
  - id: logistica-rastreamento-filas
    nome: Rastreamento e filas de eventos
    descricao: Eventos de entrega, mensagens e jobs.
    funcionalidades:
      - "[[integracao_de_apis|Integração de APIs]]"
      - "[[automacao_de_workflow|Automação de workflow]]"
    parametros:
      - chave: Porte
        valor: Operadora logística de médio porte
        fonte: editorial
      - chave: Regulação aplicável
        valor: Nenhuma específica
        fonte: editorial
      - chave: Volume típico
        valor: Milhões de eventos de rastreamento por dia
        fonte: editorial
  - id: logistica-app-motorista
    nome: Aplicativo do motorista
    descricao: App móvel para rota e comprovante de entrega.
    funcionalidades:
      - "[[geracao_de_codigo|Geração de código]]"
      - "[[edicao_de_codebase|Edição de codebase]]"
    excecao: ""
    parametros:
      - chave: Porte
        valor: Operadora logística de médio porte
        fonte: editorial
      - chave: Regulação aplicável
        valor: LGPD para dados de localização de motoristas
        fonte: não verificado
      - chave: Volume típico
        valor: Milhares de motoristas ativos
        fonte: editorial
tags:
  - caso-de-uso
  - ferramenta
---
# Rastrear entregas e frotas em tempo real
## Descrição
Rastrear entregas e frotas em tempo real com eventos, séries temporais, jobs agendados e aplicativo para motoristas.
## Quando aplicar
- Rastrear veículos e entregas
- Orquestrar rotas e processamentos em lote
## Pilha por categoria
- [[mensageria_streaming|Mensageria e streaming]] - eventos de rastreamento
- [[serie_temporal|Série temporal]] - histórico de posições e sensores
- [[filas_jobs_background|Filas e jobs em background]] - processamentos agendados
- [[observabilidade_apm|Observabilidade e APM]] - saúde dos serviços
- [[frameworks_mobile|Frameworks de mobile]] - aplicativo do motorista
## Critérios de desempate
- **custo:** menor gasto total (assinatura, tokens, tempo)
- **privacidade-de-dados:** onde os dados são processados e se treinam o modelo
- **lock-in:** facilidade de trocar de fornecedor depois
- **Critério padrão deste caso:** custo. Volume alto de eventos faz o custo por mensagem e por gigabyte armazenado pesar na conta.
## Relacionamentos
- **Mapa:** [[hub_tools|Mapa de Ferramentas de Engenharia]]
- **Porte:** média empresa
- **Macro:** [[negocio_por_setor|Negócio por setor]]
