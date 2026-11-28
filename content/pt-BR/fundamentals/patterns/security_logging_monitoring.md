---
id: security_logging_monitoring
tipo: padrao
nome: Logging e monitoramento de segurança
descricao: Registra eventos relevantes, correlaciona sinais e gera alertas acionáveis.
fonte_ids:
  - owasp_logging
status: rascunho
publico: false
familia: distribuido-arquitetura
fontes:
  - id: owasp_logging
    tipo: artigo
    titulo: OWASP Logging Cheat Sheet
    link: https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
    status_revisao: revisada
    proxima_revisao: 2027-11-28
dataVerificacao: 2026-11-28
tags:
  - categoria:defesa
  - seguranca
padroesRelacionados:
  - "[[seguranca_de_codigo_e_dependencias|Segurança de código e dependências]]"
notaCompleta:
  - "[[security_logging_monitoring|Logging e monitoramento de segurança]]"
---
# Logging e monitoramento de segurança

Apoia detecção, investigação e resposta. Registre contexto suficiente sem dados sensíveis desnecessários, proteja integridade e defina retenção. Logs isolados não garantem detecção nem substituem correção.

**Escopo:** esta é uma seleção curada para decisões de engenharia e para o fluxo [[seguranca|Segurança]]. Ela não é um inventário exaustivo.
