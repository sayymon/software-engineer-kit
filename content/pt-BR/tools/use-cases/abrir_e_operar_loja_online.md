---
id: abrir_e_operar_loja_online
tipo: caso-de-uso
nome: Abrir e operar uma loja online
aliases:
  - loja-virtual-pequena-empresa
  - Loja virtual (pequena empresa)
descricao: Abrir e operar uma loja online com catálogo, pagamentos, e-mails de relacionamento e atendimento ao cliente.
funcionalidadesNecessarias:
  - "[[geracao_de_texto|Geração de texto]]"
  - "[[geracao_de_imagem|Geração de imagem]]"
  - "[[integracao_de_apis|Integração de APIs]]"
categorias:
  - "[[ecommerce_lojas|E-commerce e lojas]]"
  - "[[pagamentos|Pagamentos]]"
  - "[[automacao_marketing|Automação de marketing]]"
  - "[[suporte_atendimento|Suporte e atendimento]]"
  - "[[analytics_produto_web|Analytics web]]"
  - "[[analytics_de_produto|Analytics de produto]]"
criteriosDesempate:
  - custo
  - privacidade-de-dados
  - lock-in
criterioPadrao: custo
porte:
  - pequena
segmentos:
  - varejo-ecommerce
nicho: comércio eletrônico de pequeno porte
nivel: caso
eixo: cenario
macro: "[[negocio_por_setor|Negócio por setor]]"
variacoes:
  - id: loja-plataforma-catalogo
    nome: Plataforma e catálogo
    descricao: Loja pronta ou aberta com descrição de produto por IA.
    funcionalidades:
      - "[[geracao_de_texto|Geração de texto]]"
      - "[[geracao_de_imagem|Geração de imagem]]"
    parametros:
      - chave: Porte
        valor: Loja virtual pequena
        fonte: editorial
      - chave: Regulação aplicável
        valor: Código de Defesa do Consumidor
        fonte: não verificado
      - chave: Volume típico
        valor: Centenas de pedidos por mês
        fonte: editorial
  - id: loja-pagamento-pos-venda
    nome: Pagamento e pós-venda
    descricao: Checkout, e-mail de carrinho e atendimento.
    funcionalidades:
      - "[[integracao_de_apis|Integração de APIs]]"
      - "[[geracao_de_texto|Geração de texto]]"
    excecao: ""
    parametros:
      - chave: Porte
        valor: Loja virtual pequena
        fonte: editorial
      - chave: Regulação aplicável
        valor: Regras do Pix e do arranjo de pagamentos do Banco Central
        fonte: não verificado
      - chave: Volume típico
        valor: Centenas de pagamentos por mês
        fonte: editorial
tags:
  - caso-de-uso
  - ferramenta
---
# Abrir e operar uma loja online
## Descrição
Abrir e operar uma loja online com catálogo, pagamentos, e-mails de relacionamento e atendimento ao cliente.
## Quando aplicar
- Lançar a primeira loja online
- Migrar de marketplace para loja própria
## Pilha por categoria
- [[ecommerce_lojas|E-commerce e lojas]] - catálogo e checkout
- [[pagamentos|Pagamentos]] - recebimento por cartão, Pix e boleto
- [[automacao_marketing|Automação de marketing]] - campanhas e carrinho abandonado
- [[suporte_atendimento|Suporte e atendimento]] - atendimento ao cliente
- [[analytics_produto_web|Analytics de produto e web]] - medir visitas e conversão
## Critérios de desempate
- **custo:** menor gasto total (assinatura, tokens, tempo)
- **privacidade-de-dados:** onde os dados são processados e se treinam o modelo
- **lock-in:** facilidade de trocar de fornecedor depois
- **Critério padrão deste caso:** custo. Margem pequena exige custo previsível, e a taxa por venda pesa mais que a mensalidade.
## Relacionamentos
- **Mapa:** [[hub_tools|Mapa de Ferramentas de Engenharia]]
- **Porte:** pequena empresa
- **Macro:** [[negocio_por_setor|Negócio por setor]]
