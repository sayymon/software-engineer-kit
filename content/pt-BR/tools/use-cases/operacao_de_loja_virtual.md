---
id: operacao_de_loja_virtual
tipo: caso-de-uso
nome: Operação de loja virtual
aliases: []
descricao: Montar e operar loja online com catálogo, pagamento, logística e atendimento.
funcionalidadesNecessarias:
  - "[[integracao_de_apis|Integração de APIs]]"
  - "[[automacao_de_workflow|Automação de workflow]]"
  - "[[geracao_de_texto|Geração de texto]]"
  - "[[geracao_de_imagem|Geração de imagem]]"
  - "[[busca_semantica|Busca semântica]]"
categorias:
  - "[[ecommerce_lojas|E-commerce e lojas]]"
  - "[[edicao_imagem|Edição de imagem]]"
  - "[[pagamentos|Pagamentos]]"
  - "[[automacao_nocode|Automação e no-code]]"
  - "[[busca_analitico|Busca]]"
  - "[[analitico_olap|Banco analítico (OLAP)]]"
criteriosDesempate:
  - custo
  - privacidade-de-dados
  - lock-in
criterioPadrao: custo
porte:
  - pequena
  - media
  - grande
segmentos:
  - varejo-ecommerce
nicho: ""
nivel: caso
eixo: tarefa
macro: "[[negocio_e_operacao|Negócio e operação]]"
variacoes:
  - id: loja-plataforma-ecommerce
    nome: Plataforma de loja
    descricao: Catálogo, carrinho e páginas.
    funcionalidades:
      - "[[integracao_de_apis|Integração de APIs]]"
      - "[[automacao_de_workflow|Automação de workflow]]"
    parametros:
      - chave: Porte
        valor: Loja pequena ou média
        fonte: editorial
      - chave: Regulação aplicável
        valor: Código de Defesa do Consumidor
        fonte: não verificado
      - chave: Volume típico
        valor: Centenas de pedidos por mês
        fonte: editorial
  - id: loja-catalogo-ia
    nome: Catálogo com IA
    descricao: Descrições e imagens de produto em lote.
    funcionalidades:
      - "[[geracao_de_texto|Geração de texto]]"
      - "[[geracao_de_imagem|Geração de imagem]]"
    excecao: ""
    parametros:
      - chave: Porte
        valor: Loja com milhares de produtos
        fonte: editorial
      - chave: Regulação aplicável
        valor: Nenhuma específica
        fonte: editorial
      - chave: Volume típico
        valor: Milhares de fichas de produto
        fonte: editorial
  - id: loja-pagamento-checkout
    nome: Pagamento e checkout
    descricao: Cartão, Pix e antifraude.
    funcionalidades:
      - "[[integracao_de_apis|Integração de APIs]]"
      - "[[automacao_de_workflow|Automação de workflow]]"
    excecao: ""
    parametros:
      - chave: Porte
        valor: Loja de pequena a grande escala
        fonte: editorial
      - chave: Regulação aplicável
        valor: Regras do Pix e do arranjo de pagamentos do Banco Central
        fonte: não verificado
      - chave: Volume típico
        valor: Milhares de transações por mês
        fonte: editorial
  - id: loja-automacao-pedidos
    nome: Automação de pedidos
    descricao: Estoque, etiqueta e notificação.
    funcionalidades:
      - "[[automacao_de_workflow|Automação de workflow]]"
      - "[[integracao_de_apis|Integração de APIs]]"
    excecao: ""
    parametros:
      - chave: Porte
        valor: Loja em crescimento
        fonte: editorial
      - chave: Regulação aplicável
        valor: Nenhuma específica
        fonte: editorial
      - chave: Volume típico
        valor: Centenas de pedidos por dia
        fonte: editorial
  - id: loja-busca-recomendacao
    nome: Busca e recomendação
    descricao: Busca de catálogo e sugestões.
    funcionalidades:
      - "[[busca_semantica|Busca semântica]]"
      - "[[geracao_de_embeddings|Geração de embeddings]]"
    excecao: ""
    parametros:
      - chave: Porte
        valor: Loja grande
        fonte: editorial
      - chave: Regulação aplicável
        valor: Nenhuma específica
        fonte: editorial
      - chave: Volume típico
        valor: Milhões de buscas por mês
        fonte: editorial
tags:
  - caso-de-uso
  - ferramenta
---
# Operação de loja virtual
## Descrição
Montar e operar loja online com catálogo, pagamento, logística e atendimento.
## Quando aplicar
- Loja própria em plataforma
- Venda em marketplace
## Funcionalidades necessárias
- [[integracao_de_apis|Integração de APIs]] - Conexão de modelos e agentes a APIs e serviços de terceiros.
- [[automacao_de_workflow|Automação de workflow]] - Execução automática de processos entre sistemas, com gatilhos e ações.
- [[geracao_de_texto|Geração de texto]] - Produção de texto livre ou orientado por instruções, de rascunhos a respostas longas.
- [[geracao_de_imagem|Geração de imagem]] - Criação e edição de imagens a partir de prompts e referências.
- [[busca_semantica|Busca semântica]] - Recuperação de itens por similaridade de significado, em vez de palavras exatas.
## Critérios de desempate
- **custo:** menor gasto total (assinatura, tokens, tempo)
- **privacidade-de-dados:** onde os dados são processados e se treinam o modelo
- **lock-in:** facilidade de trocar de fornecedor depois
- **Critério padrão deste caso:** custo. Margem de varejo é estreita e taxas de plataforma pesam por pedido.
## Relacionamentos
- **Mapa:** [[hub_tools|Mapa de Ferramentas de Engenharia]]
- **Macro:** [[negocio_e_operacao|Negócio e operação]]
