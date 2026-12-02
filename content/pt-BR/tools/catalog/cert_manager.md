---
id: cert_manager
tipo: ferramenta
nome: cert-manager
formasDeEntrega:
  - SOFTWARE
empresa: "[[cert_manager_comunidade|cert-manager (comunidade)]]"
aliases:
  - cert manager
website: https://cert-manager.io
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
  - exige emissor confiável e política de renovação testada
dataVerificacao: 2026-12-02
licenca:
  - Apache-2.0
tags:
  - ferramenta
  - kubernetes
  - tls
destaques:
  - categoria: containers_orquestracao
    nivel: essencial
    criterio: emissão e renovação de certificado TLS em Kubernetes, licença Apache-2.0 lida em 2026-12-02
---
# cert-manager
## Informações Básicas
- **Tipos:** SOFTWARE
- **Empresa/Fabricante:** [[cert_manager_comunidade|cert-manager (comunidade)]]
- **Website:** https://cert-manager.io
- **Categorias:** [[containers_orquestracao|Containers e orquestração]]
- **Modelo de contratação:** open-source, free
- **Preço (USD):** gratuito, Apache-2.0
- **Data de verificação:** 2026-12-02
- **Fonte do preço:** https://github.com/cert-manager/cert-manager
## Descrição
Controlador que emite, renova e distribui certificados TLS em Kubernetes, integrado a emissores internos e externos.
## Quando Utilizar
- TLS automatizado em cluster com muitos serviços
- Renovação sem intervenção manual
- Emissor interno e rotação com política clara
### Quando NÃO utilizar
- Como substituto de gestão de chave e segredo
- Sem plano de falha para emissor indisponível
## Compatibilidade e Plataformas
- **Plataformas:** linux, cli, self-hosted
- **Linguagens:** agnostica
- **Porte:** media, grande
- **Segmentos:** geral, devops-infra, seguranca
## Restrições e Especificações
- Emissor e conta precisam de permissão mínima
- Renovação automática exige alerta para falha e certificado perto de expirar
- Teste a recuperação antes de depender do controlador
## Alternativas
- [[hashicorp_vault|HashiCorp Vault]]
## Custo e Contratação
- Gratuito, licença Apache-2.0, lida no repositório em 2026-12-02
- **Fonte:** https://github.com/cert-manager/cert-manager
## Relacionamentos
- **Empresa:** [[cert_manager_comunidade|cert-manager (comunidade)]]
- **Categorias:** [[containers_orquestracao|Containers e orquestração]]
