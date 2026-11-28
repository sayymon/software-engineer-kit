---
id: secrets_management
tipo: padrao
nome: Gestão de segredos
descricao: Controla criação, armazenamento, distribuição, rotação e revogação de credenciais.
fonte_ids:
  - owasp_secrets
status: rascunho
publico: false
familia: distribuido-arquitetura
fontes:
  - id: owasp_secrets
    tipo: artigo
    titulo: OWASP Secrets Management Cheat Sheet
    link: https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html
    status_revisao: revisada
    proxima_revisao: 2027-11-28
dataVerificacao: 2026-11-28
tags:
  - categoria:defesa
  - seguranca
padroesRelacionados:
  - "[[seguranca_de_codigo_e_dependencias|Segurança de código e dependências]]"
notaCompleta:
  - "[[secrets_management|Gestão de segredos]]"
---
# Gestão de segredos

Reduz exposição e persistência de credenciais. Use cofres e rotação compatíveis com o ciclo de vida. Não registre segredos em código, logs ou artefatos. A rotação não corrige permissões excessivas.

**Escopo:** esta é uma seleção curada para decisões de engenharia e para o fluxo [[seguranca|Segurança]]. Ela não é um inventário exaustivo.
