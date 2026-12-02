---
id: kubescape
tipo: ferramenta
nome: Kubescape
formasDeEntrega:
  - SOFTWARE
  - BIBLIOTECA
empresa: "[[armo|ARMO]]"
aliases:
  - Kubescape
website: https://kubescape.io
categorias:
  - "[[seguranca_nuvem|Segurança de nuvem]]"
funcionalidades: []
casosDeUso:
  - "[[seguranca_de_codigo_e_dependencias|Segurança de código e dependências]]"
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
  - seguranca
  - devops-infra
restricoes:
  - a plataforma gerenciada tem preço e política próprios
dataVerificacao: 2026-12-02
licenca:
  - Apache-2.0
tags:
  - ferramenta
  - seguranca
  - kubernetes
destaques:
  - categoria: seguranca_nuvem
    nivel: essencial
    criterio: varredura de configuração e risco em Kubernetes, licença Apache-2.0 lida em 2026-12-02
---
# Kubescape
## Informações Básicas
- **Tipos:** SOFTWARE, BIBLIOTECA
- **Empresa/Fabricante:** [[armo|ARMO]]
- **Website:** https://kubescape.io
- **Categorias:** [[seguranca_nuvem|Segurança de nuvem]]
- **Modelo de contratação:** open-source, free
- **Preço (USD):** gratuito, Apache-2.0; plataforma gerenciada à parte
- **Data de verificação:** 2026-12-02
- **Fonte do preço:** https://github.com/kubescape/kubescape
## Descrição
Plataforma de segurança para Kubernetes que varre configuração, risco, compliance e imagem no IDE, no pipeline e no cluster.
## Quando Utilizar
- Portão de configuração de Kubernetes no pipeline
- Auditoria de compliance e de risco em cluster existente
- Triagem de exposição antes de publicar manifesto
### Quando NÃO utilizar
- Como substituto de revisão de arquitetura ou de teste de penetração
- Em cluster sem autorização e sem janela acordada
## Compatibilidade e Plataformas
- **Plataformas:** linux, cli, self-hosted
- **Linguagens:** agnostica
- **Porte:** media, grande
- **Segmentos:** geral, seguranca, devops-infra
## Restrições e Especificações
- Regra e framework de compliance precisam de dono e revisão
- Resultado sem contexto gera ruído; priorize por exposição e dado
- A plataforma gerenciada tem custo e política próprios
## Alternativas
- [[trivy|Trivy]]
- kube-bench
## Custo e Contratação
- Gratuito, licença Apache-2.0, lida no repositório em 2026-12-02
- **Fonte:** https://github.com/kubescape/kubescape
## Relacionamentos
- **Empresa:** [[armo|ARMO]]
- **Categorias:** [[seguranca_nuvem|Segurança de nuvem]]
