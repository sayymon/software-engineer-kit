# Design Document

## Overview

Reusa os contratos vigentes: nota de ferramenta, categoria com faixas, `abordagem` para referência de leitura e guia prático.

## Decisões

| # | Decisão | Motivo |
|---|---|---|
| D1 | Fundamentos como `tipo: abordagem`, sem tipo novo | Mesmo precedente da spec `seguranca-ofensiva-e-confiavel` (D1) |
| D2 | Categoria própria, separada de `seguranca_ofensiva` | Os usos vão além de segurança: legado, interoperabilidade, clean room |
| D3 | `ghidra` passa a ser desta spec; `seguranca_ofensiva` apenas referencia | Aquela spec ainda não foi executada; evita nota duplicada |
| D4 | Enquadramento defensivo e de uso autorizado | O kit é público |
| D5 | Sem números de benchmark ou estrelas nas notas | São declarações do próprio projeto ou mudam rápido |

## Relações

abordagens -> categoria -> ferramentas -> casos de uso -> guia. `bla` <-> `lasik`; `bla` -> `rea` (alvo declarado da defesa); `rea` -> `ghidra`.

## A confirmar na execução

- Pasta aceita pelo loader para as abordagens (`fundamentals/<subpasta>/`) e seção no `hub_fundamentals`.
- Faixas da categoria, conforme preço verificado de cada ferramenta.
- Fonte oficial dos limites legais (inclui a lei brasileira de software, 9.609/1998).
