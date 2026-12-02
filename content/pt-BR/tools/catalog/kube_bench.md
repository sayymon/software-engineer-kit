---
id: kube_bench
tipo: ferramenta
nome: kube-bench
formasDeEntrega:
  - SOFTWARE
empresa: "[[aqua_security_software_ltd|Aqua Security Software Ltd]]"
aliases:
  - kube bench
website: https://github.com/aquasecurity/kube-bench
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
  - verifica conformidade com o benchmark escolhido; não substitui teste de penetração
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
    criterio: verificação de configuração do Kubernetes contra benchmark, licença Apache-2.0 lida em 2026-12-02
---
# kube-bench
## Informações Básicas
- **Tipos:** SOFTWARE
- **Empresa/Fabricante:** [[aqua_security_software_ltd|Aqua Security Software Ltd]]
- **Website:** https://github.com/aquasecurity/kube-bench
- **Categorias:** [[seguranca_nuvem|Segurança de nuvem]]
- **Modelo de contratação:** open-source, free
- **Preço (USD):** gratuito, Apache-2.0
- **Data de verificação:** 2026-12-02
- **Fonte do preço:** https://github.com/aquasecurity/kube-bench
## Descrição
Verificador de configuração do Kubernetes que compara o cluster com um benchmark de segurança e aponta o controle que falhou.
## Quando Utilizar
- Auditoria periódica de cluster e nó
- Portão de conformidade antes de promover ambiente
- Evidência para revisão de segurança
### Quando NÃO utilizar
- Como substituto de teste de penetração ou de análise de risco
- Em cluster sem autorização e sem janela acordada
## Compatibilidade e Plataformas
- **Plataformas:** linux, cli, self-hosted
- **Linguagens:** agnostica
- **Porte:** media, grande
- **Segmentos:** geral, seguranca, devops-infra
## Restrições e Especificações
- O benchmark precisa ser escolhido e versionado
- Resultado exige triagem; nem todo controle se aplica ao ambiente
- Rode com permissão mínima e guarde a evidência
## Alternativas
- [[kubescape|Kubescape]]
- [[kube_hunter|kube-hunter]]
## Custo e Contratação
- Gratuito, licença Apache-2.0, lida no repositório em 2026-12-02
- **Fonte:** https://github.com/aquasecurity/kube-bench
## Relacionamentos
- **Empresa:** [[aqua_security_software_ltd|Aqua Security Software Ltd]]
- **Categorias:** [[seguranca_nuvem|Segurança de nuvem]]
