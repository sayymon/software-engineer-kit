---
id: input_validation
tipo: padrao
nome: Validação de entradas
descricao: Verifica entradas conforme o contexto esperado antes de processá-las.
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
  - categoria:defesa
  - seguranca
padroesRelacionados:
  - "[[seguranca_de_codigo_e_dependencias|Segurança de código e dependências]]"
notaCompleta:
  - "[[input_validation|Validação de entradas]]"
---
# Validação de entradas

Reduz injeção, parsing inseguro e dados fora do contrato. Valide no limite de confiança e codifique a saída no contexto. A validação não elimina falhas de lógica nem deve ser tratada como filtro universal.

**Escopo:** esta é uma seleção curada para decisões de engenharia e para o fluxo [[seguranca|Segurança]]. Ela não é um inventário exaustivo.
