---
id: tempo
tipo: ferramenta
nome: Grafana Tempo
formasDeEntrega:
  - SOFTWARE
  - PLATAFORMA
empresa: "[[grafana_labs|Grafana Labs]]"
aliases:
  - Tempo
website: https://grafana.com/oss/tempo/
categorias:
  - "[[observabilidade_apm|Observabilidade e APM]]"
funcionalidades: []
casosDeUso:
  - "[[resposta_a_incidentes|Resposta a incidentes]]"
modelos: []
modeloContratacao:
  - open-source
  - free
plataformas:
  - linux
  - self-hosted
  - cloud
  - cli
linguagens:
  - agnostica
porte:
  - pequena
  - media
  - grande
segmentos:
  - geral
  - desenvolvimento-software
  - devops-infra
restricoes:
  - licença AGPL-3.0 impõe obrigações a quem oferece versão modificada pela rede
  - o serviço gerenciado tem preço e política próprios
dataVerificacao: 2026-12-02
licenca:
  - AGPL-3.0-only
tags:
  - ferramenta
  - observabilidade
  - rastreamento
destaques:
  - categoria: observabilidade_apm
    nivel: custo-beneficio
    criterio: backend de rastreamento distribuído, licença AGPL-3.0-only lida em 2026-12-02
---
# Grafana Tempo
## Informações Básicas
- **Tipos:** SOFTWARE, PLATAFORMA
- **Empresa/Fabricante:** [[grafana_labs|Grafana Labs]]
- **Website:** https://grafana.com/oss/tempo/
- **Categorias:** [[observabilidade_apm|Observabilidade e APM]]
- **Modelo de contratação:** open-source, free
- **Preço (USD):** software gratuito, AGPL-3.0; serviço gerenciado à parte
- **Data de verificação:** 2026-12-02
- **Fonte do preço:** https://github.com/grafana/tempo
## Descrição
Backend de rastreamento distribuído que guarda rastros em armazenamento de objeto e integra com o ecossistema de observabilidade.
## Quando Utilizar
- Investigar latência entre serviços com rastro ponta a ponta
- Correlacionar rastro com log e métrica
- Guardar volume alto de rastro com custo controlado
### Quando NÃO utilizar
- Como substituto de métrica ou de log
- Quando a política interna restringe copyleft de rede
## Compatibilidade e Plataformas
- **Plataformas:** linux, self-hosted, cloud, cli
- **Linguagens:** agnostica
- **Porte:** pequena, media, grande
- **Segmentos:** geral, desenvolvimento-software, devops-infra
## Restrições e Especificações
- Amostragem precisa ser decidida antes do volume crescer
- Instrumentação consistente é pré-requisito para o rastro ser útil
- AGPL-3.0: revise a obrigação antes de oferecer versão modificada como serviço
## Alternativas
- [[loki|Grafana Loki]]
- Jaeger
## Custo e Contratação
- Gratuito, licença AGPL-3.0-only, lida no repositório em 2026-12-02
- **Fonte:** https://github.com/grafana/tempo
## Relacionamentos
- **Empresa:** [[grafana_labs|Grafana Labs]]
- **Categorias:** [[observabilidade_apm|Observabilidade e APM]]
