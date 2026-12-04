---
id: gerir_pedidos_e_entrega_de_restaurante
tipo: caso-de-uso
nome: Gerir pedidos, estoque e relacionamento de restaurante e delivery
aliases:
  - restaurante-e-delivery-pequena-empresa
  - Restaurante e delivery (pequena empresa)
descricao: Gerir pedidos, estoque, pagamentos, nota fiscal e relacionamento com clientes de um restaurante ou operação de delivery.
funcionalidadesNecessarias:
  - "[[integracao_de_apis|Integração de APIs]]"
  - "[[automacao_de_workflow|Automação de workflow]]"
  - "[[geracao_de_texto|Geração de texto]]"
categorias:
  - "[[erp|ERP]]"
  - "[[pagamentos|Pagamentos]]"
  - "[[fiscal_contabilidade_brasil|Fiscal e contabilidade (Brasil)]]"
  - "[[suporte_atendimento|Suporte e atendimento]]"
  - "[[automacao_marketing|Automação de marketing]]"
criteriosDesempate:
  - custo
  - privacidade-de-dados
  - lock-in
criterioPadrao: custo
porte:
  - pequena
segmentos:
  - alimentacao
nicho: restaurantes, lanchonetes e delivery
nivel: caso
eixo: cenario
macro: "[[negocio_por_setor|Negócio por setor]]"
variacoes:
  - id: restaurante-gestao-fiscal
    nome: Gestão e fiscal
    descricao: ERP de salão, estoque e nota fiscal.
    funcionalidades:
      - "[[integracao_de_apis|Integração de APIs]]"
      - "[[automacao_de_workflow|Automação de workflow]]"
    parametros:
      - chave: Porte
        valor: Restaurante ou delivery pequeno
        fonte: editorial
      - chave: Regulação aplicável
        valor: Legislação de NF-e e NFS-e
        fonte: não verificado
      - chave: Volume típico
        valor: Centenas de pedidos por semana
        fonte: editorial
  - id: restaurante-pedidos-atendimento
    nome: Pedidos e atendimento
    descricao: Pagamento, chat com cliente e promoções.
    funcionalidades:
      - "[[integracao_de_apis|Integração de APIs]]"
      - "[[geracao_de_texto|Geração de texto]]"
    excecao: ""
    parametros:
      - chave: Porte
        valor: Restaurante ou delivery pequeno
        fonte: editorial
      - chave: Regulação aplicável
        valor: Código de Defesa do Consumidor
        fonte: não verificado
      - chave: Volume típico
        valor: Centenas de conversas por semana
        fonte: editorial
tags:
  - caso-de-uso
  - ferramenta
---
# Gerir pedidos, estoque e relacionamento de restaurante e delivery
## Descrição
Gerir pedidos, estoque, pagamentos, nota fiscal e relacionamento com clientes de um restaurante ou operação de delivery.
## Quando aplicar
- Controlar estoque e fichas técnicas
- Emitir nota fiscal e receber por vários meios
## Pilha por categoria
- [[erp|ERP]] - estoque, financeiro e vendas
- [[pagamentos|Pagamentos]] - maquininha e pagamentos online
- [[fiscal_contabilidade_brasil|Fiscal e contabilidade (Brasil)]] - emissão de nota fiscal
- [[suporte_atendimento|Suporte e atendimento]] - atendimento por WhatsApp e redes
- [[automacao_marketing|Automação de marketing]] - promoções e fidelidade
## Critérios de desempate
- **custo:** menor gasto total (assinatura, tokens, tempo)
- **privacidade-de-dados:** onde os dados são processados e se treinam o modelo
- **lock-in:** facilidade de trocar de fornecedor depois
- **Critério padrão deste caso:** custo. Operação com margem apertada pede ferramentas com mensalidade baixa e sem taxas escondidas.
## Relacionamentos
- **Mapa:** [[hub_tools|Mapa de Ferramentas de Engenharia]]
- **Porte:** pequena empresa
- **Macro:** [[negocio_por_setor|Negócio por setor]]
