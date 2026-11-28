---
id: prompt_injection
tipo: padrao
nome: Prompt injection
descricao: Entrada influencia um sistema de IA a ignorar limites, instruções ou separação de dados.
fonte_ids:
  - owasp_llm_2026
status: rascunho
publico: false
familia: distribuido-arquitetura
fontes:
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
padroesRelacionados:
  - "[[seguranca_de_codigo_e_dependencias|Segurança de código e dependências]]"
  - "[[owasp_llm_top_10_2026|OWASP Top 10 for LLM Applications]]"
notaCompleta:
  - "[[prompt_injection|Prompt injection]]"
---
# Prompt injection

Separe instruções de dados, limite ferramentas e privilégios, valide saídas e mantenha aprovação humana para ações sensíveis. Nenhum filtro textual garante eliminação do risco.

**Escopo:** esta é uma seleção curada para decisões de engenharia e para o fluxo [[seguranca|Segurança]]. Ela não é um inventário exaustivo.
