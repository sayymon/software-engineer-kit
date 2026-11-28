---
id: ssrf
tipo: padrao
nome: Server-Side Request Forgery
descricao: Uma aplicação é induzida a realizar requisições para destinos que o usuário não deveria alcançar.
fonte_ids:
  - owasp_top_10_2025
status: rascunho
publico: false
familia: distribuido-arquitetura
fontes:
  - id: owasp_top_10_2025
    tipo: artigo
    titulo: OWASP Top 10 2025
    link: https://owasp.org/projects/top-ten/
    status_revisao: revisada
    proxima_revisao: 2027-11-28
dataVerificacao: 2026-11-28
tags:
  - categoria:ataque
  - seguranca
padroesRelacionados:
  - "[[seguranca_de_codigo_e_dependencias|Segurança de código e dependências]]"
  - "[[owasp_top_10_2025|OWASP Top 10]]"
notaCompleta:
  - "[[ssrf|Server-Side Request Forgery]]"
---
# Server-Side Request Forgery

Restrinja destinos por allowlist e rede, valide resolução e proteja metadados. Considere redirecionamentos e mudanças de DNS. Não publique procedimentos de exploração.

**Escopo:** esta é uma seleção curada para decisões de engenharia e para o fluxo [[seguranca|Segurança]]. Ela não é um inventário exaustivo.
