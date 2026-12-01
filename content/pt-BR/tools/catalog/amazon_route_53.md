---
id: amazon_route_53
tipo: ferramenta
nome: Amazon Route 53
formasDeEntrega:
  - SERVICO
  - SAAS
empresa: "[[amazon_web_services|Amazon Web Services]]"
aliases:
  - Amazon Route 53
categorias:
  - "[[dns_dominios|DNS e domínios]]"
funcionalidades: []
casosDeUso: []
modelos: []
modeloContratacao:
  - subscription
precoUSD: 0.5
plataformas:
  - web
  - api
  - cli
linguagens:
  - agnostica
porte:
  - pequena
  - media
  - grande
segmentos:
  - geral
restricoes:
  - precoUSD é a tarifa de zona hospedada por mês, não um valor mensal
dataVerificacao: 2026-11-21
fontePreco: https://aws.amazon.com/route53/pricing/
tags:
  - ferramenta
  - dns-dominios
destaques:
  - categoria: dns_dominios
    nivel: qualidade-maxima
    criterio: não verificado
---
# Amazon Route 53
## Informações Básicas
- **Tipos:** SERVICO, SAAS
- **Empresa/Fabricante:** [[amazon_web_services|Amazon Web Services]]
- **Website:** https://aws.amazon.com/route53/
- **Categorias:** [[dns_dominios|DNS e domínios]]
- **Modelo de contratação:** subscription
- **Preço (USD):** US$ 0.5 por zona hospedada por mês (plano Standard, página oficial consultada em 2026-11-21)
- **Data de verificação:** 2026-11-21
- **Fonte do preço:** https://aws.amazon.com/route53/pricing/
## Descrição
DNS gerenciado da AWS com health checks e roteamento por latência.
## Quando Utilizar
- Referência da faixa qualidade máxima em [[dns_dominios|DNS e domínios]].
- Escolha quando a qualidade, a escala ou o suporte máximos justificam o custo.
### Quando NÃO utilizar
- Quando o orçamento é restrito e as faixas mais baratas já resolvem o problema.
## Compatibilidade e Plataformas
- **Plataformas:** web, api, cli
- **Linguagens:** agnostica
- **Porte:** pequena, media, grande
- **Segmentos:** geral
## Restrições e Especificações
- precoUSD é a tarifa de zona hospedada por mês, não um valor mensal
## Alternativas
- [[cloudflare_dns|Cloudflare DNS]]
- DuckDNS
- Hurricane Electric DNS
- [[porkbun|Porkbun]]
- Namecheap
- Cloudflare Registrar
- NS1 (IBM)
- Azure DNS
## Custo e Contratação
- US$ 0.5 por zona hospedada por mês (plano Standard, página oficial consultada em 2026-11-21)
- **Fonte:** https://aws.amazon.com/route53/pricing/
## Relacionamentos
- **Empresa:** [[amazon_web_services|Amazon Web Services]]
- **Categorias:** [[dns_dominios|DNS e domínios]]
- **Mapa:** [[hub_tools|Mapa de Ferramentas de Engenharia]]
