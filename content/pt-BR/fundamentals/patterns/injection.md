---
id: injection
tipo: padrao
nome: Injeção
descricao: Entrada controlada pelo atacante altera a interpretação de uma consulta, comando ou template.
fonte_ids:
  - owasp_secure_coding
status: rascunho
publico: false
familia: distribuido-arquitetura
fontes:
  - id: owasp_secure_coding
    tipo: artigo
    titulo: OWASP Secure Coding Practices Quick Reference Guide
    link: https://owasp.org/www-project-secure-coding-practices-quick-reference-guide/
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
  - "[[injection|Injeção]]"
---
# Injeção

Afeta aplicações e APIs. Use consultas parametrizadas, validação contextual, codificação de saída e testes de regressão. Não trate uma lista de bloqueio como defesa suficiente.

**Escopo:** esta é uma seleção curada para decisões de engenharia e para o fluxo [[seguranca|Segurança]]. Ela não é um inventário exaustivo.
