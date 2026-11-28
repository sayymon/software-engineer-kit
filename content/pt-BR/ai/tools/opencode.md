---
id: opencode
tipo: ferramenta
nome: OpenCode
tipos:
  - SOFTWARE
aliases:
  - OpenCode
  - opencode
categorias:
  - "[[agente_codigo|Agente de código]]"
funcionalidades:
  - "[[geracao_de_codigo|Geração de código]]"
  - "[[edicao_de_codebase|Edição de codebase]]"
  - "[[tool_use_funcionalidade|Tool use]]"
  - "[[mcp|MCP]]"
casosDeUso:
  - "[[automacao_de_desenvolvimento|Automação de desenvolvimento]]"
  - "[[programacao_em_par|Programação em par]]"
modelos: []
modeloContratacao:
  - open-source
  - free
precoUSD: não verificado
plataformas:
  - cli
linguagens:
  - agnostica
porte:
  - pessoa-fisica
  - pequena
  - media
  - grande
segmentos:
  - desenvolvimento-software
restricoes:
  - o agente é gratuito, mas o custo dos modelos depende do provedor e da conta configurados
  - preço de planos pagos não verificado nas páginas oficiais
licenca:
  - MIT
dataVerificacao: 2026-11-28
fontePreco: não verificado
precoMedio: 0
tags:
  - ferramenta
  - ia
  - agente-codigo
  - cli
---
# OpenCode
## 📋 Informações Básicas
- **Tipos:** SOFTWARE
- **Website:** https://opencode.ai
- **Repositório:** https://github.com/anomalyco/opencode
- **Categorias:** [[agente_codigo|Agente de código]]
- **Modelo de contratação:** open-source, free
- **Licença:** MIT
- **Data de verificação:** 2026-11-28
## 📝 Descrição
Agente de código aberto que roda no terminal e funciona com modelos de vários provedores. Lê as instruções do projeto em `AGENTS.md`, aceita agentes definidos em arquivos e conecta ferramentas por MCP. Neste repositório, os agentes por papel são gerados em `.opencode/agents/`, e o OpenCode pede confirmação antes de editar arquivos e rodar comandos.
## ⏰ Quando Utilizar
- Quando o time quer um agente de terminal de código aberto e livre para trocar de provedor de modelo.
- Quando as instruções do projeto já estão em `AGENTS.md` e precisam servir a mais de um agente.
### Quando NÃO utilizar
- Quando o time precisa de suporte comercial e de SLA do fornecedor do agente.
## 🔒 Restrições e Especificações
- o agente é gratuito, mas o custo dos modelos depende do provedor e da conta configurados
- preço de planos pagos não verificado nas páginas oficiais
## 🆚 Alternativas
- [[claude_code|Claude Code]]
- [[kiro_cli|Kiro CLI]]
## 📚 Documentação
- https://opencode.ai
- https://github.com/anomalyco/opencode
## 🔗 Relacionamentos
- **Categorias:** [[agente_codigo|Agente de código]]
- **Funcionalidades:** [[geracao_de_codigo|Geração de código]], [[edicao_de_codebase|Edição de codebase]], [[tool_use_funcionalidade|Tool use]], [[mcp|MCP]]
- **Mapa:** [[hub_ai_tools|Mapa de Ferramentas de IA]]
