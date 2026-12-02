---
id: clerk
tipo: ferramenta
nome: Clerk
formasDeEntrega:
  - SAAS
  - PLATAFORMA
empresa: "[[clerk_inc|Clerk Inc]]"
aliases:
  - Clerk
categorias:
  - "[[autenticacao_identidade|Autenticação e identidade]]"
funcionalidades: []
casosDeUso:
  - "[[gestao_de_segredos_e_credenciais|Gestão de segredos e credenciais]]"
  - "[[bancos_e_seguros_grande_empresa|Bancos e seguros (grande empresa)]]"
  - "[[fintech_media_empresa|Fintech (média empresa)]]"
  - "[[setor_publico_grande_empresa|Setor público (grande empresa)]]"
modelos: []
modeloContratacao:
  - subscription
precoUSD: 0
plataformas:
  - web
  - self-hosted
  - api
linguagens:
  - javascript
  - typescript
porte:
  - pessoa-fisica
  - pequena
  - media
  - grande
segmentos:
  - geral
restricoes:
  - plano gratuito verificado; consumo acima do incluído é cobrado (plano gratuito até 50 mil usuários)
dataVerificacao: 2026-11-21
fontePreco: https://clerk.com/pricing
tags:
  - ferramenta
  - autenticacao-identidade
destaques:
  - categoria: autenticacao_identidade
    nivel: custo-beneficio
    criterio: não verificado
  - casoDeUso: bancos_e_seguros_grande_empresa
    variacao: banco-identidade-conformidade
    nivel: custo-beneficio
    criterio: não verificado
  - casoDeUso: fintech_media_empresa
    variacao: fintech-identidade-seguranca
    nivel: custo-beneficio
    criterio: não verificado
  - casoDeUso: gestao_de_segredos_e_credenciais
    variacao: segredos-identidade
    nivel: custo-beneficio
    criterio: não verificado
  - casoDeUso: setor_publico_grande_empresa
    variacao: publico-identidade-iac
    nivel: custo-beneficio
    criterio: não verificado
---
# Clerk
## Informações Básicas
- **Tipos:** SAAS, PLATAFORMA
- **Empresa/Fabricante:** [[clerk_inc|Clerk Inc]]
- **Website:** https://clerk.com
- **Categorias:** [[autenticacao_identidade|Autenticação e identidade]]
- **Modelo de contratação:** subscription
- **Preço (USD):** US$ 0 por plano gratuito até 50 mil usuários (plano Free, página oficial consultada em 2026-11-21)
- **Data de verificação:** 2026-11-21
- **Fonte do preço:** https://clerk.com/pricing
## Descrição
Autenticação pronta com componentes de UI e gestão de usuários.
## Quando Utilizar
- Referência da faixa melhor custo-benefício em [[autenticacao_identidade|Autenticação e identidade]].
- Escolha para o melhor equilíbrio entre custo, capacidade e esforço de adoção.
### Quando NÃO utilizar
- Quando o orçamento precisa ser zero ou o requisito é o máximo de recursos corporativos.
## Compatibilidade e Plataformas
- **Plataformas:** web, self-hosted, api
- **Linguagens:** javascript, typescript
- **Porte:** pessoa-fisica, pequena, media, grande
- **Segmentos:** geral
## Restrições e Especificações
- plano gratuito verificado; consumo acima do incluído é cobrado (plano gratuito até 50 mil usuários)
## Alternativas
- [[keycloak|Keycloak]]
- SuperTokens
- authentik
- Auth0
- Firebase Authentication
- [[okta_workforce_identity|Okta Workforce Identity]]
- Microsoft Entra ID
- PingOne
## Custo e Contratação
- US$ 0 por plano gratuito até 50 mil usuários (plano Free, página oficial consultada em 2026-11-21)
- **Fonte:** https://clerk.com/pricing
## Relacionamentos
- **Empresa:** [[clerk_inc|Clerk Inc]]
- **Categorias:** [[autenticacao_identidade|Autenticação e identidade]]
- **Mapa:** [[hub_tools|Mapa de Ferramentas de Engenharia]]
