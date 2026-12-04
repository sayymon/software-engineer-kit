---
id: coletar_dados_do_chao_de_fabrica
tipo: caso-de-uso
nome: Coletar dados do chão de fábrica e integrá-los ao ERP
aliases:
  - industria-media-empresa
  - Indústria (média empresa)
descricao: Coletar dados de máquinas, acompanhar produção e integrar o chão de fábrica ao ERP com painéis simples.
funcionalidadesNecessarias:
  - "[[integracao_de_apis|Integração de APIs]]"
  - "[[automacao_de_workflow|Automação de workflow]]"
  - "[[saida_estruturada|Saída estruturada]]"
categorias:
  - "[[serie_temporal|Série temporal]]"
  - "[[erp|ERP]]"
  - "[[bi_dashboards|BI e dashboards]]"
  - "[[observabilidade_apm|Observabilidade e APM]]"
  - "[[aplicativos_self_hosted|Aplicativos self-hosted]]"
criteriosDesempate:
  - custo
  - privacidade-de-dados
  - lock-in
criterioPadrao: lock-in
porte:
  - media
segmentos:
  - industria
nicho: manufatura e automação industrial
nivel: caso
eixo: cenario
macro: "[[negocio_por_setor|Negócio por setor]]"
variacoes:
  - id: industria-telemetria-chao-fabrica
    nome: Telemetria do chão de fábrica
    descricao: Séries temporais de máquinas e alertas.
    funcionalidades:
      - "[[integracao_de_apis|Integração de APIs]]"
      - "[[automacao_de_workflow|Automação de workflow]]"
    parametros:
      - chave: Porte
        valor: Indústria de médio porte
        fonte: editorial
      - chave: Regulação aplicável
        valor: Nenhuma específica
        fonte: editorial
      - chave: Volume típico
        valor: Milhares de sensores no chão de fábrica
        fonte: editorial
  - id: industria-erp-indicadores
    nome: ERP e indicadores
    descricao: Produção integrada ao ERP e painéis de OEE.
    funcionalidades:
      - "[[integracao_de_apis|Integração de APIs]]"
      - "[[saida_estruturada|Saída estruturada]]"
    excecao: ""
    parametros:
      - chave: Porte
        valor: Indústria de médio porte
        fonte: editorial
      - chave: Regulação aplicável
        valor: Legislação fiscal e contábil brasileira
        fonte: não verificado
      - chave: Volume típico
        valor: Dezenas de indicadores por turno
        fonte: editorial
tags:
  - caso-de-uso
  - ferramenta
---
# Coletar dados do chão de fábrica e integrá-los ao ERP
## Descrição
Coletar dados de máquinas, acompanhar produção e integrar o chão de fábrica ao ERP com painéis simples.
## Quando aplicar
- Monitorar sensores e paradas de máquina
- Integrar produção, estoque e financeiro
## Pilha por categoria
- [[serie_temporal|Série temporal]] - dados de sensores
- [[erp|ERP]] - produção, estoque e custos
- [[bi_dashboards|BI e dashboards]] - indicadores de produção
- [[observabilidade_apm|Observabilidade e APM]] - alertas de falhas
- [[aplicativos_self_hosted|Aplicativos self-hosted]] - serviços próprios na rede da fábrica
## Critérios de desempate
- **custo:** menor gasto total (assinatura, tokens, tempo)
- **privacidade-de-dados:** onde os dados são processados e se treinam o modelo
- **lock-in:** facilidade de trocar de fornecedor depois
- **Critério padrão deste caso:** lock-in. Sistemas industriais duram décadas, então formatos abertos e software portável evitam dependência do fornecedor.
## Relacionamentos
- **Mapa:** [[hub_tools|Mapa de Ferramentas de Engenharia]]
- **Porte:** média empresa
- **Macro:** [[negocio_por_setor|Negócio por setor]]
