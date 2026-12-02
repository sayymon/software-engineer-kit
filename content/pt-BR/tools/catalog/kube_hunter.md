---
id: kube_hunter
tipo: ferramenta
nome: kube-hunter
formasDeEntrega:
  - SOFTWARE
empresa: "[[aqua_security_software_ltd|Aqua Security Software Ltd]]"
aliases:
  - kube hunter
website: https://github.com/aquasecurity/kube-hunter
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
  - ferramenta ofensiva; exige autorização escrita, escopo e janela
dataVerificacao: 2026-12-02
licenca:
  - Apache-2.0
tags:
  - ferramenta
  - seguranca
  - kubernetes
destaques:
  - categoria: seguranca_nuvem
    nivel: custo-beneficio
    criterio: teste de exposição em cluster Kubernetes, licença Apache-2.0 lida em 2026-12-02
---
# kube-hunter
## Informações Básicas
- **Tipos:** SOFTWARE
- **Empresa/Fabricante:** [[aqua_security_software_ltd|Aqua Security Software Ltd]]
- **Website:** https://github.com/aquasecurity/kube-hunter
- **Categorias:** [[seguranca_nuvem|Segurança de nuvem]]
- **Modelo de contratação:** open-source, free
- **Preço (USD):** gratuito, Apache-2.0
- **Data de verificação:** 2026-12-02
- **Fonte do preço:** https://github.com/aquasecurity/kube-hunter
## Descrição
Ferramenta de teste de exposição em Kubernetes que procura superfície acessível e configuração fraca em cluster e nó.
## Quando Utilizar
- Teste autorizado de cluster antes de expor serviço
- Validação de correção após achado de configuração
- Exercício de segurança com escopo definido
### Quando NÃO utilizar
- Sem autorização escrita e sem janela acordada
- Em produção sem isolamento e sem plano de interrupção
## Compatibilidade e Plataformas
- **Plataformas:** linux, cli, self-hosted
- **Linguagens:** agnostica
- **Porte:** media, grande
- **Segmentos:** geral, seguranca, devops-infra
## Restrições e Especificações
- Ferramenta ofensiva; trate o alvo e o horário como contrato
- Resultado pode incluir falso positivo; valide antes de corrigir
- Guarde evidência e remova artefato temporário
## Alternativas
- [[kube_bench|kube-bench]]
- [[kubescape|Kubescape]]
## Custo e Contratação
- Gratuito, licença Apache-2.0, lida no repositório em 2026-12-02
- **Fonte:** https://github.com/aquasecurity/kube-hunter
## Relacionamentos
- **Empresa:** [[aqua_security_software_ltd|Aqua Security Software Ltd]]
- **Categorias:** [[seguranca_nuvem|Segurança de nuvem]]
