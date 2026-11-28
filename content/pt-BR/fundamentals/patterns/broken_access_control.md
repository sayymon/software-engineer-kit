---
id: broken_access_control
tipo: padrao
nome: Falha de controle de acesso
descricao: A aplicação permite uma ação ou recurso além da autorização efetiva do sujeito.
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
  - "[[broken_access_control|Falha de controle de acesso]]"
---
# Falha de controle de acesso

Pode expor dados ou permitir ações indevidas. Centralize decisões, aplique menor privilégio, negue por padrão e teste caminhos permitidos e negados. RBAC, ABAC ou ACL são modelos, enquanto Middleware pode aplicar a decisão.

**Escopo:** esta é uma seleção curada para decisões de engenharia e para o fluxo [[seguranca|Segurança]]. Ela não é um inventário exaustivo.
