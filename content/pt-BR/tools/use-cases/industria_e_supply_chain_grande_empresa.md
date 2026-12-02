---
id: industria_e_supply_chain_grande_empresa
tipo: caso-de-uso
nome: Indústria e supply chain (grande empresa)
aliases:
  - industria-e-supply-chain-grande-empresa
descricao: Conectar planta, fornecedores e finanças com ERP corporativo, dados de sensores, data warehouse e RH global.
funcionalidadesNecessarias: []
categorias:
  - "[[erp|ERP]]"
  - "[[serie_temporal|Série temporal]]"
  - "[[warehouse_lakehouse|Data warehouse e lakehouse]]"
  - "[[bi_dashboards|BI e dashboards]]"
  - "[[rh_folha|RH e folha]]"
  - "[[mensageria_streaming|Mensageria e streaming]]"
criteriosDesempate:
  - custo
  - privacidade-de-dados
  - lock-in
criterioPadrao: lock-in
porte:
  - grande
segmentos:
  - industria
  - logistica
nicho: grandes indústrias e cadeias de suprimento
nivel: caso
eixo: cenario
macro: "[[negocios_por_porte_e_segmento|Negócios por porte e segmento]]"
variacoes:
  - id: supply-erp-global
    nome: ERP global e RH
    descricao: ERP, folha e integração entre unidades.
    funcionalidades:
      - "[[integracao_de_apis|Integração de APIs]]"
      - "[[automacao_de_workflow|Automação de workflow]]"
    parametros:
      - chave: Porte
        valor: Indústria global de grande porte
        fonte: editorial
      - chave: Regulação aplicável
        valor: Legislação fiscal de cada país e LGPD
        fonte: não verificado
      - chave: Volume típico
        valor: Milhares de colaboradores no ERP
        fonte: editorial
  - id: supply-analitica-telemetria
    nome: Analítica e telemetria
    descricao: Séries temporais, data warehouse e BI.
    funcionalidades:
      - "[[integracao_de_apis|Integração de APIs]]"
      - "[[saida_estruturada|Saída estruturada]]"
    excecao: ""
    parametros:
      - chave: Porte
        valor: Indústria global de grande porte
        fonte: editorial
      - chave: Regulação aplicável
        valor: Nenhuma específica
        fonte: editorial
      - chave: Volume típico
        valor: Milhões de eventos de telemetria por dia
        fonte: editorial
tags:
  - caso-de-uso
  - ferramenta
---
# Indústria e supply chain (grande empresa)
## Descrição
Conectar planta, fornecedores e finanças com ERP corporativo, dados de sensores, data warehouse e RH global.
## Quando aplicar
- Planejar produção e compras em escala
- Analisar dados de várias plantas
## Pilha por categoria
- [[erp|ERP]] - processos corporativos integrados
- [[serie_temporal|Série temporal]] - dados de sensores das plantas
- [[warehouse_lakehouse|Data warehouse e lakehouse]] - análise consolidada
- [[bi_dashboards|BI e dashboards]] - visão executiva
- [[rh_folha|RH e folha]] - gestão de pessoas global
- [[mensageria_streaming|Mensageria e streaming]] - integração entre sistemas
## Critérios de desempate
- **custo:** menor gasto total (assinatura, tokens, tempo)
- **privacidade-de-dados:** onde os dados são processados e se treinam o modelo
- **lock-in:** facilidade de trocar de fornecedor depois
- **Critério padrão deste caso:** lock-in. Sistemas centrais duram muito e custam caro para migrar, então o custo de saída pesa na decisão.
## Relacionamentos
- **Mapa:** [[hub_tools|Mapa de Ferramentas de Engenharia]]
- **Porte:** grande empresa
- **Macro:** [[negocios_por_porte_e_segmento|Negócios por porte e segmento]]
