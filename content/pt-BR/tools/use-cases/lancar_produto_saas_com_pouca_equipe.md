---
id: lancar_produto_saas_com_pouca_equipe
tipo: caso-de-uso
nome: Lançar um produto SaaS com pouca equipe
aliases:
  - startup-saas-inicial-pequena-empresa
  - Startup SaaS inicial (pequena empresa)
descricao: Lançar um produto SaaS com pouca equipe, usando pilha moderna, PaaS, autenticação, pagamentos e agente de código para ganhar velocidade.
funcionalidadesNecessarias:
  - "[[geracao_de_codigo|Geração de código]]"
  - "[[edicao_de_codebase|Edição de codebase]]"
  - "[[deploy_gerenciado|Deploy gerenciado]]"
  - "[[integracao_de_apis|Integração de APIs]]"
categorias:
  - "[[frameworks_frontend_web|Frameworks de frontend web]]"
  - "[[frameworks_backend|Frameworks de backend]]"
  - "[[banco_relacional|Banco relacional]]"
  - "[[paas_aplicacoes|PaaS de aplicações]]"
  - "[[autenticacao_identidade|Autenticação e identidade]]"
  - "[[pagamentos|Pagamentos]]"
  - "[[agente_codigo|Agente de código]]"
criteriosDesempate:
  - custo
  - privacidade-de-dados
  - lock-in
criterioPadrao: lock-in
porte:
  - pequena
segmentos:
  - software-saas
nicho: produto de software em estágio inicial
nivel: caso
eixo: cenario
macro: "[[negocio_por_setor|Negócio por setor]]"
variacoes:
  - id: saas-stack-mvp
    nome: Stack do MVP
    descricao: Frontend, backend e banco para lançar rápido.
    funcionalidades:
      - "[[geracao_de_codigo|Geração de código]]"
      - "[[edicao_de_codebase|Edição de codebase]]"
    parametros:
      - chave: Porte
        valor: Startup em fase inicial
        fonte: editorial
      - chave: Regulação aplicável
        valor: Nenhuma específica
        fonte: editorial
      - chave: Volume típico
        valor: Dezenas de requisições por segundo no lançamento
        fonte: editorial
  - id: saas-deploy-auth-pagamento
    nome: Deploy, autenticação e cobrança
    descricao: PaaS, login e pagamento recorrente.
    funcionalidades:
      - "[[deploy_gerenciado|Deploy gerenciado]]"
      - "[[integracao_de_apis|Integração de APIs]]"
    excecao: ""
    parametros:
      - chave: Porte
        valor: Startup em fase inicial
        fonte: editorial
      - chave: Regulação aplicável
        valor: LGPD e Código de Defesa do Consumidor
        fonte: não verificado
      - chave: Volume típico
        valor: Centenas de assinantes pagantes
        fonte: editorial
tags:
  - caso-de-uso
  - ferramenta
---
# Lançar um produto SaaS com pouca equipe
## Descrição
Lançar um produto SaaS com pouca equipe, usando pilha moderna, PaaS, autenticação, pagamentos e agente de código para ganhar velocidade.
## Quando aplicar
- Construir o primeiro MVP
- Validar o produto com poucos clientes
## Pilha por categoria
- [[frameworks_frontend_web|Frameworks de frontend web]] - interface do produto
- [[frameworks_backend|Frameworks de backend]] - API e regras de negócio
- [[banco_relacional|Banco relacional]] - dados do produto
- [[paas_aplicacoes|PaaS de aplicações]] - deploy sem operar servidores
- [[autenticacao_identidade|Autenticação e identidade]] - login e contas
- [[pagamentos|Pagamentos]] - cobrança dos clientes
- [[agente_codigo|Agente de código]] - mais velocidade para um time pequeno
## Critérios de desempate
- **custo:** menor gasto total (assinatura, tokens, tempo)
- **privacidade-de-dados:** onde os dados são processados e se treinam o modelo
- **lock-in:** facilidade de trocar de fornecedor depois
- **Critério padrão deste caso:** lock-in. No início a velocidade importa, mas escolher peças portáveis evita refazer a base quando o produto crescer.
## Relacionamentos
- **Mapa:** [[hub_tools|Mapa de Ferramentas de Engenharia]]
- **Porte:** pequena empresa
- **Macro:** [[negocio_por_setor|Negócio por setor]]
