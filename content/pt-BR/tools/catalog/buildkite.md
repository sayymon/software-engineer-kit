---
id: buildkite
tipo: ferramenta
nome: Buildkite
formasDeEntrega:
  - SERVICO
  - PLATAFORMA
empresa: "[[buildkite_pty_ltd|Buildkite Pty Ltd]]"
aliases:
  - Buildkite
website: https://buildkite.com
categorias:
  - "[[ci_cd_deploy|CI-CD e deploy]]"
funcionalidades: []
casosDeUso:
  - "[[automacao_de_desenvolvimento|Automação de desenvolvimento]]"
modelos: []
modeloContratacao:
  - free
  - subscription
  - enterprise
plataformas:
  - cloud
  - web
  - linux
  - macos
  - windows
  - self-hosted
linguagens:
  - agnostica
porte:
  - media
  - grande
segmentos:
  - geral
  - desenvolvimento-software
  - devops-infra
restricoes:
  - o modelo combina painel gerenciado com agentes executados na infraestrutura do cliente
  - o custo cresce por usuário ativo e por minuto de agente hospedado
dataVerificacao: 2026-12-02
tags:
  - ferramenta
  - ci-cd
destaques:
  - categoria: ci_cd_deploy
    nivel: qualidade-maxima
    criterio: agentes auto-hospedados e escala, Pro a US$ 30 por usuário ativo/mês, preço lido em 2026-12-02
---
# Buildkite
## Informações Básicas
- **Tipos:** SERVICO, PLATAFORMA
- **Empresa/Fabricante:** [[buildkite_pty_ltd|Buildkite Pty Ltd]]
- **Website:** https://buildkite.com
- **Categorias:** [[ci_cd_deploy|CI-CD e deploy]]
- **Modelo de contratação:** free, subscription, enterprise
- **Preço (USD):** plano gratuito; Pro a US$ 30 por usuário ativo/mês (preço lido em 2026-12-02)
- **Data de verificação:** 2026-12-02
- **Fonte do preço:** https://buildkite.com/pricing
## Descrição
Plataforma de integração e entrega contínuas com painel gerenciado e agentes que rodam na infraestrutura de quem usa.
## Quando Utilizar
- Time que quer manter o executor na própria infraestrutura
- Pipeline com escala alta e concorrência variável
- Monorepo e teste que precisam de agente especializado
### Quando NÃO utilizar
- Time pequeno que quer executor totalmente gerenciado sem operação
- Quando a operação de agente não tem dono
## Compatibilidade e Plataformas
- **Plataformas:** cloud, web, linux, macos, windows, self-hosted
- **Linguagens:** agnostica
- **Porte:** media, grande
- **Segmentos:** geral, desenvolvimento-software, devops-infra
## Restrições e Especificações
- Agente auto-hospedado exige atualização, isolamento e limite
- Custo por usuário ativo e minuto hospedado precisa de visibilidade
- Segredo do agente tem escopo e rotação
## Alternativas
- [[github_actions|GitHub Actions]]
- [[circleci|CircleCI]]
## Custo e Contratação
- Gratuito até 5 usuários e 2.000 vCPU-min; Pro US$ 30 por usuário ativo/mês
- **Fonte:** https://buildkite.com/pricing (lido em 2026-12-02)
## Relacionamentos
- **Empresa:** [[buildkite_pty_ltd|Buildkite Pty Ltd]]
- **Categorias:** [[ci_cd_deploy|CI-CD e deploy]]
