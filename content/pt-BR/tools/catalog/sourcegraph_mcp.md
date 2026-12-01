---
id: sourcegraph_mcp
tipo: ferramenta
nome: Sourcegraph MCP
formasDeEntrega:
  - SERVIDOR_MCP
empresa: "[[sourcegraph_inc|Sourcegraph Inc]]"
aliases:
  - Sourcegraph MCP
categorias:
  - "[[mcp_codigo_repositorio|MCP de código e repositório]]"
funcionalidades: []
casosDeUso: []
modelos: []
modeloContratacao:
  - subscription
precoUSD: 16000
plataformas:
  - cli
  - api
linguagens:
  - agnostica
porte:
  - media
  - grande
segmentos:
  - desenvolvimento-software
restricoes:
  - requer cliente compatível com MCP
  - confirme o transporte (stdio ou HTTP) na documentação do servidor
  - precoUSD é a tarifa de ano (contrato mínimo), não um valor mensal
dataVerificacao: 2026-11-21
fontePreco: https://sourcegraph.com/pricing
tags:
  - ferramenta
  - mcp-codigo-repositorio
destaques:
  - categoria: mcp_codigo_repositorio
    nivel: qualidade-maxima
    criterio: não verificado
---
# Sourcegraph MCP
## Informações Básicas
- **Tipos:** SERVIDOR_MCP
- **Empresa/Fabricante:** [[sourcegraph_inc|Sourcegraph Inc]]
- **Website:** https://sourcegraph.com/docs/api/mcp
- **Categorias:** [[mcp_codigo_repositorio|MCP de código e repositório]]
- **Modelo de contratação:** subscription
- **Preço (USD):** US$ 16000 por ano (contrato mínimo) (plano Enterprise, página oficial consultada em 2026-11-21)
- **Data de verificação:** 2026-11-21
- **Fonte do preço:** https://sourcegraph.com/pricing
## Descrição
Busca de código em larga escala exposta por MCP.
## Quando Utilizar
- Referência da faixa qualidade máxima em [[mcp_codigo_repositorio|MCP de código e repositório]].
- Escolha quando a qualidade, a escala ou o suporte máximos justificam o custo.
### Quando NÃO utilizar
- Quando o orçamento é restrito e as faixas mais baratas já resolvem o problema.
## Compatibilidade e Plataformas
- **Plataformas:** cli, api
- **Linguagens:** agnostica
- **Porte:** media, grande
- **Segmentos:** desenvolvimento-software
## Restrições e Especificações
- requer cliente compatível com MCP
- confirme o transporte (stdio ou HTTP) na documentação do servidor
- precoUSD é a tarifa de ano (contrato mínimo), não um valor mensal
## Alternativas
- [[mcp_filesystem|MCP Filesystem]]
- MCP Git
- MCP Memory
- [[github_mcp_server|GitHub MCP Server]]
- Context7
- Serena
- Sentry MCP
- CircleCI MCP
## Custo e Contratação
- US$ 16000 por ano (contrato mínimo) (plano Enterprise, página oficial consultada em 2026-11-21)
- **Fonte:** https://sourcegraph.com/pricing
## Relacionamentos
- **Empresa:** [[sourcegraph_inc|Sourcegraph Inc]]
- **Categorias:** [[mcp_codigo_repositorio|MCP de código e repositório]]
- **Mapa:** [[hub_tools|Mapa de Ferramentas de Engenharia]]
