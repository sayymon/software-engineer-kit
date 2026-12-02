---
id: keda
tipo: ferramenta
nome: KEDA
formasDeEntrega:
  - SOFTWARE
empresa: "[[keda_comunidade|KEDA (comunidade)]]"
aliases:
  - Kubernetes Event-driven Autoscaling
website: https://keda.sh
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
restricoes:
  - exige fonte de evento confiável e limite de escala bem definido
dataVerificacao: 2026-12-02
licenca:
  - Apache-2.0
tags:
  - ferramenta
  - kubernetes
  - escalonamento
destaques:
  - categoria: containers_orquestracao
    nivel: custo-beneficio
    criterio: escalonamento por evento em Kubernetes, licença Apache-2.0 lida em 2026-12-02
---
# KEDA
## Informações Básicas
- **Tipos:** SOFTWARE
- **Empresa/Fabricante:** [[keda_comunidade|KEDA (comunidade)]]
- **Website:** https://keda.sh
- **Categorias:** [[containers_orquestracao|Containers e orquestração]]
- **Modelo de contratação:** open-source, free
- **Preço (USD):** gratuito, Apache-2.0
- **Data de verificação:** 2026-12-02
- **Fonte do preço:** https://github.com/kedacore/keda
## Descrição
Componente de escalonamento por evento para Kubernetes que ajusta a quantidade de réplicas a partir de fila, métrica ou fonte externa.
## Quando Utilizar
- Carga intermitente que não deve manter réplica parada
- Fila ou evento como sinal de escala
- Escala até zero para reduzir custo
### Quando NÃO utilizar
- Como substituto de limite de concorrência e backpressure na aplicação
- Quando a fonte de evento não é confiável ou tem latência alta
## Compatibilidade e Plataformas
- **Plataformas:** linux, cli, self-hosted
- **Linguagens:** agnostica
- **Porte:** media, grande
- **Segmentos:** geral, devops-infra
## Restrições e Especificações
- Defina mínimo, máximo e comportamento em falha da fonte
- Escala rápida sem aquecimento pode degradar a latência
- Métrica errada produz oscilação; teste com carga real
## Alternativas
- [[kubernetes|Kubernetes]]
## Custo e Contratação
- Gratuito, licença Apache-2.0, lida no repositório em 2026-12-02
- **Fonte:** https://github.com/kedacore/keda
## Relacionamentos
- **Empresa:** [[keda_comunidade|KEDA (comunidade)]]
- **Categorias:** [[containers_orquestracao|Containers e orquestração]]
