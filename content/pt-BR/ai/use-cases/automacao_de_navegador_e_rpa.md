---
id: automacao_de_navegador_e_rpa
tipo: caso-de-uso
nome: Automação de navegador e RPA
aliases: []
descricao: Automatizar tarefas repetitivas em sites e sistemas sem API.
funcionalidadesNecessarias:
  - "[[uso_de_computador|Uso de computador]]"
  - "[[web_scraping_funcionalidade|Web scraping]]"
  - "[[tool_use_funcionalidade|Tool use]]"
  - "[[saida_estruturada|Saída estruturada]]"
  - "[[mcp|MCP]]"
categorias:
  - "[[testes_qa|Testes e QA]]"
  - "[[agentes_computador_navegador|Agentes que usam computador e navegador]]"
  - "[[web_scraping|Ferramentas de web scraping]]"
  - "[[mcp_navegador_testes|MCP de navegador e testes]]"
  - "[[automacao_nocode|Automação e no-code]]"
criteriosDesempate:
  - custo
  - privacidade-de-dados
  - lock-in
criterioPadrao: privacidade-de-dados
porte:
  - pequena
  - media
  - grande
segmentos:
  - escritorio-produtividade
  - servicos-profissionais
nicho: ""
nivel: caso
eixo: tarefa
macro: "[[automacao_e_integracoes|Automação e integrações]]"
variacoes:
  - id: rpa-script-navegador
    nome: Script de navegador
    descricao: Cliques e digitação programados com seletores estáveis.
    funcionalidades:
      - "[[web_scraping_funcionalidade|Web scraping]]"
      - "[[uso_de_computador|Uso de computador]]"
    parametros:
      - chave: Linguagem ou runtime
        valor: JavaScript, TypeScript ou Python
        fonte: editorial
      - chave: Navegadores suportados
        valor: Chromium, Firefox e WebKit, além de Chrome e Edge, no Playwright
        fonte: https://playwright.dev/docs/browsers
      - chave: Escala típica
        valor: Dezenas de fluxos programados
        fonte: editorial
    verificadoEm: 2026-11-22
  - id: rpa-agente-navegador
    nome: Agente de navegador
    descricao: Modelo que decide cliques a partir da página.
    funcionalidades:
      - "[[uso_de_computador|Uso de computador]]"
      - "[[tool_use_funcionalidade|Tool use]]"
    excecao: ""
    parametros:
      - chave: Linguagem ou runtime
        valor: Python com agente de navegador
        fonte: editorial
      - chave: Ambiente de execução
        valor: Navegador controlado por modelo
        fonte: editorial
      - chave: Escala típica
        valor: Tarefas variáveis sem seletor fixo
        fonte: editorial
  - id: rpa-extracao-estruturada
    nome: Extração estruturada
    descricao: Páginas convertidas em dados limpos.
    funcionalidades:
      - "[[web_scraping_funcionalidade|Web scraping]]"
      - "[[saida_estruturada|Saída estruturada]]"
    excecao: ""
    parametros:
      - chave: Linguagem ou runtime
        valor: Python com extrator de páginas
        fonte: editorial
      - chave: Ambiente de execução
        valor: Navegador sem interface
        fonte: editorial
      - chave: Escala típica
        valor: Milhares de páginas convertidas em dados
        fonte: editorial
  - id: rpa-mcp-navegador
    nome: Navegador via MCP
    descricao: Controle do navegador por agente com servidor MCP.
    funcionalidades:
      - "[[mcp|MCP]]"
      - "[[uso_de_computador|Uso de computador]]"
    excecao: ""
    parametros:
      - chave: Linguagem ou runtime
        valor: Servidor MCP, padrão aberto, ligado ao agente
        fonte: https://modelcontextprotocol.io/docs/getting-started/intro
      - chave: Ambiente de execução
        valor: Navegador controlado por servidor MCP
        fonte: editorial
      - chave: Escala típica
        valor: Sessões interativas de um agente
        fonte: editorial
    verificadoEm: 2026-11-22
  - id: rpa-fluxo-agendado
    nome: Rotina agendada
    descricao: Execução diária com alerta de falha.
    funcionalidades:
      - "[[automacao_de_workflow|Automação de workflow]]"
      - "[[integracao_de_apis|Integração de APIs]]"
    excecao: ""
    parametros:
      - chave: Linguagem ou runtime
        valor: Plataforma de fluxos com agendador
        fonte: editorial
      - chave: Ambiente de execução
        valor: Servidor ou nuvem
        fonte: editorial
      - chave: Escala típica
        valor: Execução diária com alerta de falha
        fonte: editorial
tags:
  - caso-de-uso
  - ia
---
# Automação de navegador e RPA
## Descrição
Automatizar tarefas repetitivas em sites e sistemas sem API.
## Quando aplicar
- Preenchimento de formulários e extração de telas
- Testes e rotinas em portais
## Funcionalidades necessárias
- [[uso_de_computador|Uso de computador]] - Operação de interfaces gráficas por captura de tela, cliques e digitação.
- [[web_scraping_funcionalidade|Web scraping]] - Coleta e estruturação de conteúdo de páginas web.
- [[tool_use_funcionalidade|Tool use]] - Capacidade do modelo de chamar funções e ferramentas externas com argumentos estruturados.
- [[saida_estruturada|Saída estruturada]] - Respostas que seguem um esquema, como JSON validado, para uso direto por programas.
- [[mcp|MCP]] - Model Context Protocol, padrão para expor ferramentas e dados a agentes de forma uniforme.
## Critérios de desempate
- **custo:** menor gasto total (assinatura, tokens, tempo)
- **privacidade-de-dados:** onde os dados são processados e se treinam o modelo
- **lock-in:** facilidade de trocar de fornecedor depois
- **Critério padrão deste caso:** privacidade-de-dados. Robôs usam credenciais e leem telas e o isolamento da sessão importa.
## Relacionamentos
- **Mapa:** [[hub_ai_tools|Mapa de Ferramentas de IA]]
- **Índice:** Casos de Uso de IA
- **Macro:** [[automacao_e_integracoes|Automação e integrações]]
