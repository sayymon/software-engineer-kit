# Design Document

## Decisões

| # | Decisão | Motivo |
|---|---|---|
| D1 | Check novo em `tools/validate/checks/`, com a classificação por tipo e lista de exceções explícita | Impede regressão |
| D2 | Prova de conceito: linhas de tabela entrando no "Referenciado por" | É o maior risco da inversão; sem isso, ferramentas somem das categorias |
| D3 | Antes de migrar, gravar o conjunto de pares (concreto, abstrato) e comparar depois | Prova que nada se perdeu |
| D4 | Migração por script, um tipo por commit | Revisão possível |
| D5 | Campo `planos` na ferramenta e na linha de tabela, com unidade em lista fechada; `precoUSD` continua até a migração terminar | Mudança compatível e reversível |
| D6 | Classificação calculada no build, em `site/src/render/catalog-api.ts` | O cliente continua só exibindo |
| D7 | Detecção de nome sem link por dicionário de nomes e aliases, como relatório; a troca é revisada à mão | Nomes ambíguos geram falso positivo |
| D8 | O destaque é um campo da ferramenta e da linha de tabela: categoria, nível (`essencial`, `custo-beneficio` ou `qualidade-maxima`), `criterio` e `justificativa` | Mantém a curadoria sem a categoria citar ferramentas |

## Impacto

| Área | Mudança |
|---|---|
| `lib/schema/` | categoria, caso de uso, ferramenta, linha de tabela, stack (usa faixas) |
| `lib/content/site.ts` | "Referenciado por" com linhas de tabela |
| `site/src/render/` e `site/src/catalog-app/` | projeção e tela do catálogo sem faixas |
| `site/src/home/`, `lib/home/` | termos e progresso que leem faixas |
| `schema/json/`, `tests/` | regenerar e ajustar |
| `docs/` | contrato de conteúdo e ADR da inversão |

## Riscos

- Categorias com pouco preço verificado ficam com classificação fraca até haver pesquisa.
- Remover campos é difícil de desfazer depois que outras notas forem editadas; por isso a remoção é a última fase.
- Remover emojis muda âncoras de títulos; conferir os links `[[nota#secao]]`.
- Seções do corpo lidas pelo catálogo (por exemplo, "Alternativas") não podem ser renomeadas sem ajustar o leitor.
