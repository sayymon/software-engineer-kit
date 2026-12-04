---
id: vender_e_entregar_curso_online
tipo: caso-de-uso
nome: Produzir, vender e entregar um curso online
aliases:
  - infoproduto-e-curso-online-pequena-empresa
  - Infoproduto e curso online (pequena empresa)
descricao: Produzir, vender e entregar um curso online com página de vendas, cobrança recorrente, e-mails e vídeos bem editados.
funcionalidadesNecessarias:
  - "[[geracao_de_texto|Geração de texto]]"
  - "[[integracao_de_apis|Integração de APIs]]"
  - "[[geracao_de_video|Geração de vídeo]]"
  - "[[transcricao_de_audio|Transcrição de áudio]]"
categorias:
  - "[[cms|CMS]]"
  - "[[pagamentos|Pagamentos]]"
  - "[[cobranca_assinaturas_billing|Cobrança e assinaturas (billing)]]"
  - "[[email_transacional_marketing|E-mail transacional e marketing]]"
  - "[[edicao_video|Edição de vídeo]]"
criteriosDesempate:
  - custo
  - privacidade-de-dados
  - lock-in
criterioPadrao: custo
porte:
  - pequena
segmentos:
  - educacao
  - midia-criadores
nicho: criadores que vendem cursos e conteúdo digital
nivel: caso
eixo: cenario
macro: "[[negocio_por_setor|Negócio por setor]]"
variacoes:
  - id: infoproduto-pagina-vendas
    nome: Página de vendas e checkout
    descricao: Site, cobrança e e-mail de lançamento.
    funcionalidades:
      - "[[geracao_de_texto|Geração de texto]]"
      - "[[integracao_de_apis|Integração de APIs]]"
    parametros:
      - chave: Porte
        valor: Criador independente ou pequena empresa
        fonte: editorial
      - chave: Regulação aplicável
        valor: Código de Defesa do Consumidor
        fonte: não verificado
      - chave: Volume típico
        valor: Dezenas de vendas por dia
        fonte: editorial
  - id: infoproduto-producao-aulas
    nome: Produção de aulas em vídeo
    descricao: Gravação, edição e legendas das aulas.
    funcionalidades:
      - "[[geracao_de_video|Geração de vídeo]]"
      - "[[transcricao_de_audio|Transcrição de áudio]]"
    excecao: ""
    parametros:
      - chave: Porte
        valor: Criador independente ou pequena empresa
        fonte: editorial
      - chave: Regulação aplicável
        valor: Nenhuma específica
        fonte: editorial
      - chave: Volume típico
        valor: Dezenas de horas de aula por curso
        fonte: editorial
tags:
  - caso-de-uso
  - ferramenta
---
# Produzir, vender e entregar um curso online
## Descrição
Produzir, vender e entregar um curso online com página de vendas, cobrança recorrente, e-mails e vídeos bem editados.
## Quando aplicar
- Lançar um curso ou mentoria
- Vender assinatura de comunidade
## Pilha por categoria
- [[cms|CMS]] - página de vendas e área de conteúdo
- [[pagamentos|Pagamentos]] - cobrança no checkout
- [[cobranca_assinaturas_billing|Cobrança e assinaturas (billing)]] - recorrência e planos
- [[email_transacional_marketing|E-mail transacional e marketing]] - sequência de e-mails
- [[edicao_video|Edição de vídeo]] - aulas bem acabadas
## Critérios de desempate
- **custo:** menor gasto total (assinatura, tokens, tempo)
- **privacidade-de-dados:** onde os dados são processados e se treinam o modelo
- **lock-in:** facilidade de trocar de fornecedor depois
- **Critério padrão deste caso:** custo. Antes de validar a oferta, o custo fixo baixo permite testar o produto com menos risco.
## Relacionamentos
- **Mapa:** [[hub_tools|Mapa de Ferramentas de Engenharia]]
- **Porte:** pequena empresa
- **Macro:** [[negocio_por_setor|Negócio por setor]]
