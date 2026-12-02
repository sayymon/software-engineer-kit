---
id: loki
tipo: ferramenta
nome: Grafana Loki
formasDeEntrega:
  - SOFTWARE
  - PLATAFORMA
empresa: "[[grafana_labs|Grafana Labs]]"
aliases:
  - Loki
website: https://grafana.com/oss/loki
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
  - logs
destaques:
  - categoria: observabilidade_apm
    nivel: essencial
    criterio: backend de logs indexado por rótulos, licença AGPL-3.0-only lida em 2026-12-02
---
# Grafana Loki
## Informações Básicas
- **Tipos:** SOFTWARE, PLATAFORMA
- **Empresa/Fabricante:** [[grafana_labs|Grafana Labs]]
- **Website:** https://grafana.com/oss/loki
- **Categorias:** [[observabilidade_apm|Observabilidade e APM]]
- **Modelo de contratação:** open-source, free
- **Preço (USD):** software gratuito, AGPL-3.0; serviço gerenciado à parte
- **Data de verificação:** 2026-12-02
- **Fonte do preço:** https://github.com/grafana/loki
## Descrição
Backend de logs que indexa rótulos e guarda o conteúdo em armazenamento de objeto, pensado para volume alto e consulta por fluxo.
## Quando Utilizar
- Centralizar log de vários serviços com custo controlado
- Correlacionar log com métrica e rastro no mesmo painel
- Consulta por rótulo e busca textual em janela de tempo
### Quando NÃO utilizar
- Como substituto de rastreamento distribuído ou de métrica
- Quando a política interna restringe copyleft de rede
## Compatibilidade e Plataformas
- **Plataformas:** linux, self-hosted, cloud, cli
- **Linguagens:** agnostica
- **Porte:** pequena, media, grande
- **Segmentos:** geral, desenvolvimento-software, devops-infra
## Restrições e Especificações
- Índice por rótulo exige disciplina de cardinalidade
- Retenção e custo de armazenamento precisam de política explícita
- AGPL-3.0: revise a obrigação antes de oferecer versão modificada como serviço
## Alternativas
- [[opensearch|OpenSearch]]
- [[tempo|Grafana Tempo]]
## Custo e Contratação
- Gratuito, licença AGPL-3.0-only, lida no repositório em 2026-12-02
- **Fonte:** https://github.com/grafana/loki
## Relacionamentos
- **Empresa:** [[grafana_labs|Grafana Labs]]
- **Categorias:** [[observabilidade_apm|Observabilidade e APM]]
