---
id: descompilacao
tipo: abordagem
nome: Descompilação
descricao: Reconstruir uma representação em linguagem de alto nível a partir de código de máquina ou bytecode.
exemplo: O jadx transforma o Dex de um aplicativo em Java legível; nomes minificados são renomeados durante a leitura.
quando_usar:
  - Quando ler montagem ou bytecode é lento demais para a pergunta a responder.
  - Quando o alvo é bytecode ou binário e não há código-fonte disponível.
quando_evitar:
  - 'Quando se pretende copiar o resultado para um produto: ele deriva do original.'
status: rascunho
publico: false
fonte_ids:
  - ghidra_repo
  - jadx_repo
fontes:
  - id: ghidra_repo
    tipo: artigo
    titulo: Ghidra (repositório oficial)
    link: https://github.com/NationalSecurityAgency/ghidra
    status_revisao: pendente
    proxima_revisao: '2027-11-29'
  - id: jadx_repo
    tipo: artigo
    titulo: jadx (repositório oficial)
    link: https://github.com/skylot/jadx
    status_revisao: pendente
    proxima_revisao: '2027-11-29'
dataVerificacao: '2026-11-29'
tags:
  - engenharia-reversa
  - fundamentos
---
# Descompilação
## O que se perde
Comentários, nomes locais e parte dos tipos não voltam. A saída é uma aproximação: confira trechos críticos no nível de montagem ou com [[analise_dinamica|análise dinâmica]].

## Ferramentas
[[ghidra|Ghidra]] para binários nativos e [[jadx|jadx]] para Android.
