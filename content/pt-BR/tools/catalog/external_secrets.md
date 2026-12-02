---
id: external_secrets
tipo: ferramenta
nome: External Secrets Operator
formasDeEntrega:
  - SOFTWARE
empresa: "[[external_secrets_comunidade|External Secrets (comunidade)]]"
aliases:
  - external-secrets
website: https://external-secrets.io
categorias:
  - "[[containers_orquestracao|Containers e orquestração]]"
funcionalidades: []
casosDeUso: []
modelos: []
modeloContratacao:
  - open-source
  - free
plataformas:
  - linux
  - cli
  - self-hosted
linguagens:
  - agnostica
porte:
  - media
  - grande
segmentos:
  - geral
  - devops-infra
  - seguranca
restricoes:
  - exige provedor de segredo confiável e política de rotação
dataVerificacao: 2026-12-02
licenca:
  - Apache-2.0
tags:
  - ferramenta
  - kubernetes
  - segredos
destaques:
  - categoria: containers_orquestracao
    nivel: essencial
    criterio: sincronização de segredo externo para Kubernetes, licença Apache-2.0 lida em 2026-12-02
---
# External Secrets Operator
## Informações Básicas
- **Tipos:** SOFTWARE
- **Empresa/Fabricante:** [[external_secrets_comunidade|External Secrets (comunidade)]]
- **Website:** https://external-secrets.io
- **Categorias:** [[containers_orquestracao|Containers e orquestração]]
- **Modelo de contratação:** open-source, free
- **Preço (USD):** gratuito, Apache-2.0
- **Data de verificação:** 2026-12-02
- **Fonte do preço:** https://github.com/external-secrets/external-secrets
## Descrição
Operador que lê segredo de um provedor externo e materializa como segredo do Kubernetes, com atualização e escopo por namespace.
## Quando Utilizar
- Segredo centralizado em provedor externo
- Rotação sem editar manifesto
- Separação entre quem administra segredo e quem consome
### Quando NÃO utilizar
- Quando o segredo pode ficar no próprio cluster sem risco
- Sem política de acesso e rotação definida
## Compatibilidade e Plataformas
- **Plataformas:** linux, cli, self-hosted
- **Linguagens:** agnostica
- **Porte:** media, grande
- **Segmentos:** geral, devops-infra, seguranca
## Restrições e Especificações
- A credencial do operador precisa de permissão mínima
- Sincronização não elimina segredo exposto em log ou imagem
- Teste a rotação e a falha do provedor
## Alternativas
- [[hashicorp_vault|HashiCorp Vault]]
- [[cert_manager|cert-manager]]
## Custo e Contratação
- Gratuito, licença Apache-2.0, lida no repositório em 2026-12-02
- **Fonte:** https://github.com/external-secrets/external-secrets
## Relacionamentos
- **Empresa:** [[external_secrets_comunidade|External Secrets (comunidade)]]
- **Categorias:** [[containers_orquestracao|Containers e orquestração]]
