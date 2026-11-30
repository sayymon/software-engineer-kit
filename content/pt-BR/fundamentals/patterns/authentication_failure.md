---
id: authentication_failure
tipo: padrao
nome: Falha de autenticação
descricao: Controles de identidade permitem acesso indevido ou não resistem ao ciclo de vida da credencial.
fonte_ids:
  - owasp_authn
  - owasp_top_10_2025
status: rascunho
publico: false
familia: distribuido-arquitetura
fontes:
  - id: owasp_authn
    tipo: artigo
    titulo: "OWASP Authentication"
    link: https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html
    status_revisao: pendente
    proxima_revisao: 2027-11-29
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
padroes:
  - "[[seguranca_de_codigo_e_dependencias|Segurança de código e dependências]]"
  - "[[owasp_top_10_2025|OWASP Top 10]]"
notaCompleta:
  - "[[authentication_failure|Falha de autenticação]]"
---
# Falha de autenticação

Use autenticação adequada ao risco, gestão de sessão, proteção contra abuso e rotação de credenciais. Não confunda autenticação com autorização.

**Escopo:** esta é uma seleção curada para decisões de engenharia e para o fluxo [[seguranca|Segurança]]. Ela não é um inventário exaustivo.

## Mapa de ataque e defesa
A linha cheia é o caminho do ataque. A linha tracejada aponta onde cada defesa interrompe ou detecta.
```mermaid
flowchart TD
  A0["Ataque: obtém credenciais vazadas ou tenta senhas em massa"]:::ataque
  A1["Ataque: dispara muitas tentativas de login"]:::ataque
  A2["Ataque: rouba ou forja token ou sessão"]:::ataque
  A3["Ataque: mantém o acesso"]:::ataque
  A0 --> A1 --> A2 --> A3
  D0("Defesa: MFA e bloqueio de senhas conhecidas"):::defesa
  D0 -.-> A0
  D1("Defesa: limite por conta e por origem, com atraso"):::defesa
  D1 -.-> A1
  D2("Defesa: validar assinatura, algoritmo, emissor, audiência e expiração"):::defesa
  D2 -.-> A2
  D3("Defesa: expiração curta, revogação e alerta de uso anômalo"):::defesa
  D3 -.-> A3
  linkStyle default stroke:#8a94a6,stroke-width:2px
  classDef ataque fill:#fde8e8,stroke:#b42318,color:#1f1f1f
  classDef defesa fill:#e6f4ea,stroke:#1e7f45,color:#1f1f1f,stroke-dasharray: 4 2
```

| Etapa do ataque | Defesa | Fundamento | Ferramenta ou serviço |
| --- | --- | --- | --- |
| 1. obtém credenciais vazadas ou tenta senhas em massa | MFA e bloqueio de senhas conhecidas | [[authentication_failure|Falha de autenticação]] | provedor de identidade |
| 2. dispara muitas tentativas de login | limite por conta e por origem, com atraso | [[rate_limiting|Rate Limiting]] | [[kong_gateway|Kong Gateway]], [[nginx|NGINX]] |
| 3. rouba ou forja token ou sessão | validar assinatura, algoritmo, emissor, audiência e expiração | [[cryptography_at_rest_transit|Criptografia em trânsito e repouso]] | [[spring_security|Spring Security]], [[auth_js|Auth.js]] |
| 4. mantém o acesso | expiração curta, revogação e alerta de uso anômalo | [[security_logging_monitoring|Logging e monitoramento de segurança]] | [[opentelemetry|OpenTelemetry]] |

## Em Java
- Use o resource server do Spring Security para JWT; senhas com bcrypt ou Argon2.

## Em Node
- Fixe os algoritmos aceitos na verificação do JWT; cookies `HttpOnly`, `Secure` e `SameSite`.
- Não guarde token em `localStorage`.

## O que a defesa não cobre
MFA não protege uma sessão já roubada.
