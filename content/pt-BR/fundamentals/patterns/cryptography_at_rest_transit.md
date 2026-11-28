---
id: cryptography_at_rest_transit
tipo: padrao
nome: Criptografia em trânsito e repouso
descricao: Protege dados com algoritmos e gerenciamento de chaves adequados ao contexto.
fonte_ids:
  - owasp_cryptographic
status: rascunho
publico: false
familia: distribuido-arquitetura
fontes:
  - id: owasp_cryptographic
    tipo: artigo
    titulo: OWASP Cryptographic Storage Cheat Sheet
    link: https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html
    status_revisao: revisada
    proxima_revisao: 2027-11-28
dataVerificacao: 2026-11-28
tags:
  - categoria:defesa
  - seguranca
padroesRelacionados:
  - "[[seguranca_de_codigo_e_dependencias|Segurança de código e dependências]]"
notaCompleta:
  - "[[cryptography_at_rest_transit|Criptografia em trânsito e repouso]]"
---
# Criptografia em trânsito e repouso

Reduz leitura indevida quando o controle de chaves está correto. Defina classificação, retenção e recuperação de chaves. Criptografia não impede abuso por uma identidade já autorizada.

**Escopo:** esta é uma seleção curada para decisões de engenharia e para o fluxo [[seguranca|Segurança]]. Ela não é um inventário exaustivo.
