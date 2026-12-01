---
id: amazon_eks
tipo: ferramenta
nome: Amazon EKS
formasDeEntrega:
  - SOFTWARE
  - PLATAFORMA
empresa: "[[amazon_web_services|Amazon Web Services]]"
aliases:
  - Amazon EKS
categorias:
  - "[[containers_orquestracao|Containers e orquestração]]"
funcionalidades: []
casosDeUso: []
modelos: []
modeloContratacao:
  - subscription
precoUSD: 0.1
plataformas:
  - cloud
linguagens:
  - agnostica
porte:
  - pequena
  - media
  - grande
segmentos:
  - geral
restricoes:
  - precoUSD é a tarifa de cluster por hora, não um valor mensal
dataVerificacao: 2026-11-21
fontePreco: https://aws.amazon.com/eks/pricing/
tags:
  - ferramenta
  - containers-orquestracao
destaques:
  - categoria: containers_orquestracao
    nivel: qualidade-maxima
    criterio: não verificado
---
# Amazon EKS
## Informações Básicas
- **Tipos:** SOFTWARE, PLATAFORMA
- **Empresa/Fabricante:** [[amazon_web_services|Amazon Web Services]]
- **Website:** https://aws.amazon.com/eks/
- **Categorias:** [[containers_orquestracao|Containers e orquestração]]
- **Modelo de contratação:** subscription
- **Preço (USD):** US$ 0.1 por cluster por hora (plano Standard, página oficial consultada em 2026-11-21)
- **Data de verificação:** 2026-11-21
- **Fonte do preço:** https://aws.amazon.com/eks/pricing/
## Descrição
Kubernetes gerenciado na AWS.
## Quando Utilizar
- Referência da faixa qualidade máxima em [[containers_orquestracao|Containers e orquestração]].
- Escolha quando a qualidade, a escala ou o suporte máximos justificam o custo.
### Quando NÃO utilizar
- Quando o orçamento é restrito e as faixas mais baratas já resolvem o problema.
## Compatibilidade e Plataformas
- **Plataformas:** cloud
- **Linguagens:** agnostica
- **Porte:** pequena, media, grande
- **Segmentos:** geral
## Restrições e Especificações
- precoUSD é a tarifa de cluster por hora, não um valor mensal
## Alternativas
- [[podman|Podman]]
- K3s
- Rancher Desktop
- [[docker_desktop|Docker Desktop]]
- OrbStack
- [[kubernetes|Kubernetes (ferramenta)]]
- Google Kubernetes Engine
- Red Hat OpenShift
## Custo e Contratação
- US$ 0.1 por cluster por hora (plano Standard, página oficial consultada em 2026-11-21)
- **Fonte:** https://aws.amazon.com/eks/pricing/
## Relacionamentos
- **Empresa:** [[amazon_web_services|Amazon Web Services]]
- **Categorias:** [[containers_orquestracao|Containers e orquestração]]
- **Mapa:** [[hub_tools|Mapa de Ferramentas de Engenharia]]
