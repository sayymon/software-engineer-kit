---
id: prompt_injection
tipo: padrao
nome: Prompt injection
descricao: Entrada influencia um sistema de IA a ignorar limites, instruções ou separação de dados.
fonte_ids:
  - owasp_llm_pi
  - owasp_llm_2026
status: rascunho
publico: false
familia: distribuido-arquitetura
fontes:
  - id: owasp_llm_pi
    tipo: artigo
    titulo: "OWASP LLM Prompt Injection Prevention"
    link: https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html
    status_revisao: pendente
    proxima_revisao: 2027-11-29
  - id: owasp_llm_2026
    tipo: artigo
    titulo: OWASP Top 10 for LLM Applications 2026
    link: https://genai.owasp.org/top-10-for-llm-applications-2026/
    status_revisao: revisada
    proxima_revisao: 2027-11-28
dataVerificacao: 2026-11-28
tags:
  - categoria:ataque
  - seguranca
padroes:
  - "[[seguranca_de_codigo_e_dependencias|Segurança de código e dependências]]"
  - "[[owasp_llm_top_10_2026|OWASP Top 10 for LLM Applications]]"
notaCompleta:
  - "[[prompt_injection|Prompt injection]]"
---
# Prompt injection

Separe instruções de dados, limite ferramentas e privilégios, valide saídas e mantenha aprovação humana para ações sensíveis. Nenhum filtro textual garante eliminação do risco.

**Escopo:** esta é uma seleção curada para decisões de engenharia e para o fluxo [[seguranca|Segurança]]. Ela não é um inventário exaustivo.

## Mapa de ataque e defesa
A linha cheia é o caminho do ataque. A linha tracejada aponta onde cada defesa interrompe ou detecta.
```mermaid
flowchart TD
  A0["Ataque: esconde instrução em texto, página ou arquivo"]:::ataque
  A1["Ataque: o modelo passa a seguir a instrução"]:::ataque
  A2["Ataque: aciona ferramenta ou devolve dado sensível"]:::ataque
  A3["Ataque: o dado sai do ambiente"]:::ataque
  A0 --> A1 --> A2 --> A3
  D0("Defesa: tratar todo conteúdo externo como dado"):::defesa
  D0 -.-> A0
  D1("Defesa: limitar ferramentas e permissões do agente"):::defesa
  D1 -.-> A1
  D2("Defesa: validar a saída e exigir aprovação humana em ação sensível"):::defesa
  D2 -.-> A2
  D3("Defesa: controle de saída e registro das ações"):::defesa
  D3 -.-> A3
  linkStyle default stroke:#8a94a6,stroke-width:2px
  classDef ataque fill:#fde8e8,stroke:#b42318,color:#1f1f1f
  classDef defesa fill:#e6f4ea,stroke:#1e7f45,color:#1f1f1f,stroke-dasharray: 4 2
```

| Etapa do ataque | Defesa | Fundamento | Ferramenta ou serviço |
| --- | --- | --- | --- |
| 1. esconde instrução em texto, página ou arquivo | tratar todo conteúdo externo como dado | [[input_validation|Validação de entradas]] | separação de papéis no prompt |
| 2. o modelo passa a seguir a instrução | limitar ferramentas e permissões do agente | [[least_privilege|Menor privilégio]] | lista de ferramentas permitidas |
| 3. aciona ferramenta ou devolve dado sensível | validar a saída e exigir aprovação humana em ação sensível | [[security_testing|Testes de segurança]] | esquemas de saída ([[zod|Zod]]) |
| 4. o dado sai do ambiente | controle de saída e registro das ações | [[security_logging_monitoring|Logging e monitoramento de segurança]] | [[opentelemetry|OpenTelemetry]] |

## Em Java
- Valide os argumentos de cada ferramenta no servidor, com a identidade do usuário final.

## Em Node
- O mesmo: o modelo propõe, o código autoriza.

## O que a defesa não cobre
Nenhum filtro de texto elimina o risco.
