---
id: artex
tipo: ferramenta
nome: ARTEX
formasDeEntrega:
  - SOFTWARE
  - PLATAFORMA
empresa: "[[baarai|BaaRai]]"
aliases:
  - AR-TEX
website: https://github.com/BaaRai/ARTEX
categorias:
  - "[[seguranca_ofensiva|Segurança ofensiva]]"
funcionalidades: []
casosDeUso: []
modelos: []
modeloContratacao:
  - open-source
  - free
plataformas:
  - linux
  - self-hosted
linguagens:
  - agnostica
porte:
  - media
  - grande
segmentos:
  - seguranca
  - desenvolvimento-software
restricoes:
  - exige autorização e escopo definido antes de testar qualquer alvo
  - o uso do modelo consome cota ou API paga à parte
  - licença AGPL-3.0 impõe obrigações a quem distribui versão modificada ou oferece o serviço pela rede
dataVerificacao: 2026-12-02
licenca:
  - AGPL-3.0-only
tags:
  - ferramenta
  - seguranca-ofensiva
  - ia
destaques:
  - categoria: seguranca_ofensiva
    nivel: qualidade-maxima
    criterio: agente autônomo de pentest com evidência, escopo e aprovação, AGPL-3.0, conforme README em 2026-12-02
---
# ARTEX
## Informações Básicas
- **Tipos:** SOFTWARE, PLATAFORMA
- **Empresa/Fabricante:** [[baarai|BaaRai]]
- **Website:** https://github.com/BaaRai/ARTEX
- **Categorias:** [[seguranca_ofensiva|Segurança ofensiva]]
- **Modelo de contratação:** open-source, free
- **Preço (USD):** software gratuito, AGPL-3.0; o uso do modelo consome cota ou API paga à parte
- **Data de verificação:** 2026-12-02
- **Fonte do preço:** https://github.com/BaaRai/ARTEX
## Descrição
Sistema autônomo de teste de penetração, auto-hospedado e independente de modelo, em que um planejador distribui intenções para agentes que executam ferramentas reais. Cada achado fica ligado ao ativo e à evidência de tráfego que o sustenta.
## Quando Utilizar
- Teste de penetração autorizado com escopo e ativos declarados
- Times que querem cobertura de ativos e trilha de evidência por achado
- Ambientes que exigem execução auto-hospedada e escolha do provedor de modelo
### Quando NÃO utilizar
- Sem autorização escrita, escopo aprovado e janela acordada
- Como substituto de revisão humana em decisão de risco ou de correção
- Em rede de produção sem isolamento, limite de taxa e regras de aprovação
## Compatibilidade e Plataformas
- **Plataformas:** linux, docker, self-hosted
- **Linguagens:** agnostica
- **Porte:** media, grande
- **Segmentos:** seguranca, desenvolvimento-software
## Restrições e Especificações
- Exige escopo, regras de aprovação, orçamento de tokens e limite de ruído configurados
- Saída de ferramenta é tratada como dado não confiável; mantenha a fronteira contra injeção de prompt
- AGPL-3.0: uso interno é livre; distribuir versão modificada ou oferecer o serviço pela rede exige cumprir a licença
- O modelo escolhido define custo, qualidade e limites de dados; revise a política de privacidade do provedor
## Alternativas
- [[nuclei|Nuclei]]
- [[nmap|Nmap]]
- [[metasploit|Metasploit]]
- [[zap|OWASP ZAP]]
- [[burp_suite|Burp Suite]]
## Custo e Contratação
- Software gratuito, licença AGPL-3.0, lida no repositório em 2026-12-02
- **Fonte:** https://github.com/BaaRai/ARTEX
## Relacionamentos
- **Empresa:** [[baarai|BaaRai]]
- **Categorias:** [[seguranca_ofensiva|Segurança ofensiva]]
- **Conceito:** [[aplicacoes_perifericas|Aplicações periféricas]]
