# Design: aferição que enriquece o kit

Rascunho. Os detalhes dependem das decisões 2 a 5 do `requirements.md`.

## Ciclo

```text
pessoa faz aferição (sek-mcp assess)
  ponto correto além do gabarito ─┐
  nível sem material no kit ──────┼─> suggest → issue via-mcp → triagem → PR com fonte e data
relatorio:afericao (sem dado de pessoa) ─> fila de notas rasas → lotes de enriquecimento ─┘
                                                        nova versão do kit → banco mais fundo
```

## Relatório

- **Base:** reaproveita `material` e `questionBank` do pacote `mcp` (via `tools/`, respeitando as fronteiras do dependency-cruiser) sobre o conteúdo local, sem cache de release.
- **Saída:** contagem por tipo (a tabela da medição de partida) e a fila por nota, com o tipo, o que falta e o número de referências; `--json` para automação.
- **Prioridade:** número de referências de entrada no grafo, o mesmo critério da `precos:fila`.

## Critérios da ferramenta

- **Esquema:** se a decisão 3 confirmar, `schema/json/ferramenta.json` ganha `quando_usar`, `quando_evitar` e `exemplo` opcionais, e o `material` lê esses campos primeiro.
- **Frase de faixa:** a do catálogo ("Referência da faixa…") continua filtrada.
- **Fonte:** critério sem fonte entra como "não verificado".

## Triagem do `via-mcp`

Documento curto em `docs/operacao/` com quem revisa, o prazo, como a fonte é conferida e como a issue vira PR. A spec `servidor-mcp` já criou o rótulo.
