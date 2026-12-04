---
id: controlar_vendas_e_estoque_de_loja_local
tipo: caso-de-uso
nome: Controlar vendas, estoque e nota fiscal de uma loja local
aliases:
  - comercio-local-pequena-empresa
  - Comércio local (pequena empresa)
descricao: Organizar vendas, estoque, nota fiscal e indicadores de uma loja de bairro ou MEI com ferramentas acessíveis.
funcionalidadesNecessarias:
  - "[[integracao_de_apis|Integração de APIs]]"
  - "[[automacao_de_workflow|Automação de workflow]]"
  - "[[saida_estruturada|Saída estruturada]]"
categorias:
  - "[[erp|ERP]]"
  - "[[fiscal_contabilidade_brasil|Fiscal e contabilidade (Brasil)]]"
  - "[[pagamentos|Pagamentos]]"
  - "[[bi_dashboards|BI e dashboards]]"
criteriosDesempate:
  - custo
  - privacidade-de-dados
  - lock-in
criterioPadrao: custo
porte:
  - pequena
segmentos:
  - varejo-ecommerce
nicho: lojas físicas e MEI
nivel: caso
eixo: cenario
macro: "[[negocio_por_setor|Negócio por setor]]"
variacoes:
  - id: comercio-gestao-fiscal
    nome: Gestão e nota fiscal
    descricao: ERP simples, MEI e emissão de notas.
    funcionalidades:
      - "[[integracao_de_apis|Integração de APIs]]"
      - "[[automacao_de_workflow|Automação de workflow]]"
    parametros:
      - chave: Porte
        valor: Comércio de bairro
        fonte: editorial
      - chave: Regulação aplicável
        valor: Legislação de NF-e e NFS-e
        fonte: não verificado
      - chave: Volume típico
        valor: Centenas de notas por mês
        fonte: editorial
  - id: comercio-pagamentos-vendas
    nome: Pagamentos e relatório de vendas
    descricao: Maquininha, Pix e painel de vendas.
    funcionalidades:
      - "[[integracao_de_apis|Integração de APIs]]"
      - "[[saida_estruturada|Saída estruturada]]"
    excecao: ""
    parametros:
      - chave: Porte
        valor: Comércio de bairro
        fonte: editorial
      - chave: Regulação aplicável
        valor: Regras do Pix e do arranjo de pagamentos do Banco Central
        fonte: não verificado
      - chave: Volume típico
        valor: Centenas de vendas por mês
        fonte: editorial
tags:
  - caso-de-uso
  - ferramenta
---
# Controlar vendas, estoque e nota fiscal de uma loja local
## Descrição
Organizar vendas, estoque, nota fiscal e indicadores de uma loja de bairro ou MEI com ferramentas acessíveis.
## Quando aplicar
- Formalizar como MEI e emitir notas
- Controlar estoque e caixa da loja
## Pilha por categoria
- [[erp|ERP]] - estoque e caixa
- [[fiscal_contabilidade_brasil|Fiscal e contabilidade (Brasil)]] - formalização e notas
- [[pagamentos|Pagamentos]] - recebimento no balcão
- [[bi_dashboards|BI e dashboards]] - indicadores de vendas
## Critérios de desempate
- **custo:** menor gasto total (assinatura, tokens, tempo)
- **privacidade-de-dados:** onde os dados são processados e se treinam o modelo
- **lock-in:** facilidade de trocar de fornecedor depois
- **Critério padrão deste caso:** custo. Comércio local opera com margem baixa, e cada mensalidade precisa se pagar em vendas.
## Relacionamentos
- **Mapa:** [[hub_tools|Mapa de Ferramentas de Engenharia]]
- **Porte:** pequena empresa
- **Macro:** [[negocio_por_setor|Negócio por setor]]
