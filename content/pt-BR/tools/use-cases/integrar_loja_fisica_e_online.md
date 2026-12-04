---
id: integrar_loja_fisica_e_online
tipo: caso-de-uso
nome: Integrar loja física e online com catálogo e estoque únicos
aliases:
  - varejo-omnichannel-media-empresa
  - Varejo omnichannel (média empresa)
descricao: Integrar loja física e online com catálogo único, estoque, pagamentos, CRM e busca eficiente no site.
funcionalidadesNecessarias:
  - "[[integracao_de_apis|Integração de APIs]]"
  - "[[automacao_de_workflow|Automação de workflow]]"
  - "[[busca_semantica|Busca semântica]]"
categorias:
  - "[[ecommerce_lojas|E-commerce e lojas]]"
  - "[[erp|ERP]]"
  - "[[crm|CRM]]"
  - "[[pagamentos|Pagamentos]]"
  - "[[busca_analitico|Busca]]"
  - "[[analitico_olap|Banco analítico (OLAP)]]"
  - "[[bi_dashboards|BI e dashboards]]"
criteriosDesempate:
  - custo
  - privacidade-de-dados
  - lock-in
criterioPadrao: lock-in
porte:
  - media
segmentos:
  - varejo-ecommerce
nicho: varejo com lojas físicas e online
nivel: caso
eixo: cenario
macro: "[[negocio_por_setor|Negócio por setor]]"
variacoes:
  - id: omni-loja-estoque-crm
    nome: Loja, estoque e CRM
    descricao: Plataforma de e-commerce integrada a ERP e CRM.
    funcionalidades:
      - "[[integracao_de_apis|Integração de APIs]]"
      - "[[automacao_de_workflow|Automação de workflow]]"
    parametros:
      - chave: Porte
        valor: Rede de varejo de médio porte
        fonte: editorial
      - chave: Regulação aplicável
        valor: Código de Defesa do Consumidor e legislação fiscal
        fonte: não verificado
      - chave: Volume típico
        valor: Milhares de pedidos por dia
        fonte: editorial
  - id: omni-busca-pagamento
    nome: Busca e pagamento
    descricao: Busca de produto, pagamento e painel de vendas.
    funcionalidades:
      - "[[busca_semantica|Busca semântica]]"
      - "[[integracao_de_apis|Integração de APIs]]"
    excecao: ""
    parametros:
      - chave: Porte
        valor: Rede de varejo de médio porte
        fonte: editorial
      - chave: Regulação aplicável
        valor: Regras do Pix e do arranjo de pagamentos do Banco Central
        fonte: não verificado
      - chave: Volume típico
        valor: Milhares de buscas por dia
        fonte: editorial
tags:
  - caso-de-uso
  - ferramenta
---
# Integrar loja física e online com catálogo e estoque únicos
## Descrição
Integrar loja física e online com catálogo único, estoque, pagamentos, CRM e busca eficiente no site.
## Quando aplicar
- Unificar estoque entre lojas e e-commerce
- Personalizar a oferta com dados de clientes
## Pilha por categoria
- [[ecommerce_lojas|E-commerce e lojas]] - vitrine e checkout
- [[erp|ERP]] - estoque e financeiro integrados
- [[crm|CRM]] - histórico do cliente
- [[pagamentos|Pagamentos]] - adquirência e meios locais
- [[busca_analitico|Busca e analítico]] - busca no catálogo
- [[bi_dashboards|BI e dashboards]] - indicadores por canal
## Critérios de desempate
- **custo:** menor gasto total (assinatura, tokens, tempo)
- **privacidade-de-dados:** onde os dados são processados e se treinam o modelo
- **lock-in:** facilidade de trocar de fornecedor depois
- **Critério padrão deste caso:** lock-in. Integração entre canais cria dependências, e escolher peças com APIs abertas mantém a troca possível.
## Relacionamentos
- **Mapa:** [[hub_tools|Mapa de Ferramentas de Engenharia]]
- **Porte:** média empresa
- **Macro:** [[negocio_por_setor|Negócio por setor]]
