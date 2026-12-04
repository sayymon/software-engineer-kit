---
id: entregar_projetos_de_design_e_sites
tipo: caso-de-uso
nome: Entregar projetos de design e sites para clientes
aliases:
  - agencia-e-freelancer-pequena-empresa
  - Agência e freelancer (pequena empresa)
descricao: Entregar projetos de design e sites para clientes com gestão de tarefas, contratos e produção visual eficientes.
funcionalidadesNecessarias:
  - "[[geracao_de_imagem|Geração de imagem]]"
  - "[[geracao_de_codigo|Geração de código]]"
  - "[[automacao_de_workflow|Automação de workflow]]"
  - "[[integracao_de_apis|Integração de APIs]]"
categorias:
  - "[[gestao_projetos|Gestão de projetos]]"
  - "[[design_para_codigo|Design para código]]"
  - "[[cms|CMS]]"
  - "[[edicao_imagem|Edição de imagem]]"
  - "[[assinatura_eletronica|Assinatura eletrônica]]"
criteriosDesempate:
  - custo
  - privacidade-de-dados
  - lock-in
criterioPadrao: custo
porte:
  - pequena
segmentos:
  - marketing-agencias
nicho: agências, estúdios e freelancers
nivel: caso
eixo: cenario
macro: "[[negocio_por_setor|Negócio por setor]]"
variacoes:
  - id: agencia-design-entrega
    nome: Design e entrega ao cliente
    descricao: Protótipo, edição de imagem e site para clientes.
    funcionalidades:
      - "[[geracao_de_imagem|Geração de imagem]]"
      - "[[geracao_de_codigo|Geração de código]]"
    parametros:
      - chave: Porte
        valor: Agência pequena ou freelancer
        fonte: editorial
      - chave: Regulação aplicável
        valor: Nenhuma específica
        fonte: editorial
      - chave: Volume típico
        valor: Dezenas de entregas de design por mês
        fonte: editorial
  - id: agencia-projetos-contratos
    nome: Projetos e contratos
    descricao: Gestão de entregas e assinatura de propostas.
    funcionalidades:
      - "[[automacao_de_workflow|Automação de workflow]]"
      - "[[integracao_de_apis|Integração de APIs]]"
    excecao: ""
    parametros:
      - chave: Porte
        valor: Agência pequena ou freelancer
        fonte: editorial
      - chave: Regulação aplicável
        valor: Código Civil e Lei 14.063/2020 sobre assinaturas eletrônicas
        fonte: não verificado
      - chave: Volume típico
        valor: Dezenas de contratos por ano
        fonte: editorial
tags:
  - caso-de-uso
  - ferramenta
---
# Entregar projetos de design e sites para clientes
## Descrição
Entregar projetos de design e sites para clientes com gestão de tarefas, contratos e produção visual eficientes.
## Quando aplicar
- Gerir vários clientes em paralelo
- Entregar site e identidade visual
## Pilha por categoria
- [[gestao_projetos|Gestão de projetos]] - tarefas e prazos por cliente
- [[design_para_codigo|Design para código]] - do protótipo ao site
- [[cms|CMS]] - sites entregues ao cliente
- [[edicao_imagem|Edição de imagem]] - peças e retoques
- [[assinatura_eletronica|Assinatura eletrônica]] - contratos e aprovações
## Critérios de desempate
- **custo:** menor gasto total (assinatura, tokens, tempo)
- **privacidade-de-dados:** onde os dados são processados e se treinam o modelo
- **lock-in:** facilidade de trocar de fornecedor depois
- **Critério padrão deste caso:** custo. Agências pequenas têm margem curta e várias contas de cliente, então a ferramenta barata e flexível vence.
## Relacionamentos
- **Mapa:** [[hub_tools|Mapa de Ferramentas de Engenharia]]
- **Porte:** pequena empresa
- **Macro:** [[negocio_por_setor|Negócio por setor]]
