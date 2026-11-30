---
id: injection
tipo: padrao
nome: Injeção
descricao: Entrada controlada pelo atacante altera a interpretação de uma consulta, comando ou template.
fonte_ids:
  - owasp_sqli
  - owasp_secure_coding
status: rascunho
publico: false
familia: distribuido-arquitetura
fontes:
  - id: owasp_sqli
    tipo: artigo
    titulo: "OWASP SQL Injection Prevention"
    link: https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html
    status_revisao: pendente
    proxima_revisao: 2027-11-29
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
padroes:
  - "[[seguranca_de_codigo_e_dependencias|Segurança de código e dependências]]"
  - "[[owasp_top_10_2025|OWASP Top 10]]"
notaCompleta:
  - "[[injection|Injeção]]"
---
# Injeção

Afeta aplicações e APIs. Use consultas parametrizadas, validação contextual, codificação de saída e testes de regressão. Não trate uma lista de bloqueio como defesa suficiente.

**Escopo:** esta é uma seleção curada para decisões de engenharia e para o fluxo [[seguranca|Segurança]]. Ela não é um inventário exaustivo.

## Mapa de ataque e defesa
A linha cheia é o caminho do ataque. A linha tracejada aponta onde cada defesa interrompe ou detecta.
```mermaid
flowchart TD
  A0["Ataque: envia entrada que mistura dado e comando"]:::ataque
  A1["Ataque: a aplicação concatena a entrada na consulta ou comando"]:::ataque
  A2["Ataque: o interpretador executa a instrução alterada"]:::ataque
  A3["Ataque: lê ou altera dados em volume"]:::ataque
  A0 --> A1 --> A2 --> A3
  D0("Defesa: validar tipo, formato e tamanho na borda"):::defesa
  D0 -.-> A0
  D1("Defesa: consultas parametrizadas e APIs sem shell"):::defesa
  D1 -.-> A1
  D2("Defesa: conta de banco e processo com menor privilégio"):::defesa
  D2 -.-> A2
  D3("Defesa: alerta de erro e de volume anômalo"):::defesa
  D3 -.-> A3
  linkStyle default stroke:#8a94a6,stroke-width:2px
  classDef ataque fill:#fde8e8,stroke:#b42318,color:#1f1f1f
  classDef defesa fill:#e6f4ea,stroke:#1e7f45,color:#1f1f1f,stroke-dasharray: 4 2
```

| Etapa do ataque | Defesa | Fundamento | Ferramenta ou serviço |
| --- | --- | --- | --- |
| 1. envia entrada que mistura dado e comando | validar tipo, formato e tamanho na borda | [[input_validation|Validação de entradas]] | Bean Validation (Java), [[zod|Zod]] (Node) |
| 2. a aplicação concatena a entrada na consulta ou comando | consultas parametrizadas e APIs sem shell | [[input_validation|Validação de entradas]] | [[semgrep_skills|Semgrep Skills]], [[sonarqube|SonarQube]] no pull request |
| 3. o interpretador executa a instrução alterada | conta de banco e processo com menor privilégio | [[least_privilege|Menor privilégio]] | papéis do banco, contêiner sem root |
| 4. lê ou altera dados em volume | alerta de erro e de volume anômalo | [[security_logging_monitoring|Logging e monitoramento de segurança]] | [[opentelemetry|OpenTelemetry]] e alertas |

## Em Java
- `PreparedStatement` ou parâmetros nomeados do JPA; nunca concatenar em JPQL ou SQL nativo.
- Evite `Runtime.exec` com string montada.

## Em Node
- Parâmetros do driver (`$1`, `?`); cuidado com os métodos "raw" de ORMs.
- `execFile` com lista de argumentos no lugar de `exec`; em bancos de documentos, rejeite objetos onde se espera texto.

## O que a defesa não cobre
Parametrização não cobre nomes de tabela ou coluna montados dinamicamente: use lista de permitidos.
