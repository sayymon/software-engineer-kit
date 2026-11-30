---
id: analise_dinamica
tipo: abordagem
nome: Análise dinâmica de artefatos
descricao: 'Observar o alvo em execução: processos, arquivos, rede, chamadas e valores em memória.'
exemplo: A função de assinatura é instrumentada para registrar entrada e saída, o que confirma o algoritmo suposto na leitura estática.
quando_usar:
  - Para confirmar uma hipótese da análise estática.
  - Quando o comportamento depende de dados ou configuração de tempo de execução.
quando_evitar:
  - Em produção ou com dados reais.
  - Com amostra suspeita fora de um ambiente isolado.
status: rascunho
publico: false
fonte_ids:
  - mastg
  - frida_docs
fontes:
  - id: mastg
    tipo: artigo
    titulo: OWASP Mobile Application Security Testing Guide
    link: https://mas.owasp.org/MASTG/
    status_revisao: pendente
    proxima_revisao: '2027-11-29'
  - id: frida_docs
    tipo: artigo
    titulo: 'Frida: documentação'
    link: https://frida.re/docs/home/
    status_revisao: pendente
    proxima_revisao: '2027-11-29'
dataVerificacao: '2026-11-29'
tags:
  - engenharia-reversa
  - fundamentos
---
# Análise dinâmica de artefatos
## Técnicas
- Depuração com pontos de parada.
- Instrumentação de funções (hooking).
- Observação de rede e de arquivos em ambiente isolado.

## Ferramentas
[[frida|Frida]] e [[rea|REA]].
