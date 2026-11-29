# Design: Atributos e filtros

## Evidência (comparação de valores em 2026-11-28)

| Par | O que os dados mostram | Decisão proposta |
|---|---|---|
| `tipo` / `tipos` | vocabulários sem valor comum; `tipos` só em ferramenta (SOFTWARE, BIBLIOTECA) | renomear `tipos` para `formasDeEntrega` |
| `casosDeUso` | em ferramenta e modelo aponta para notas; em padrão e algoritmo traz frases livres | manter `casosDeUso` para relação; frases viram `exemplosDeUso` |
| `casosDeUso` / `casosDeUsoRelacionados` | os 28 valores do segundo (benchmark) estão no primeiro | fundir em `casosDeUso` |
| `casosDeUsoKit` | presente em 47 notas, sempre vazio | remover |
| `padroes` / `padroesRelacionados` | mesmo alvo; o segundo só em padrão | fundir em `padroes` |
| `ferramentas` / `ferramentasRelacionadas` | mesmo alvo (certificação usa o segundo) | fundir em `ferramentas` |
| `ferramentas` / `ferramentasRecomendadas` | o segundo é curadoria de caso de uso | manter os dois |
| `categorias` / `categoriasRelacionadas` | os 123 valores do segundo estão no primeiro | fundir em `categorias` |
| `categorias` / `categoria` | `categoria` é texto livre de algoritmo | renomear para `classeDoAlgoritmo` |
| `funcionalidades` / `Necessarias` / `Medidas` | mesmo vocabulário, papéis diferentes (requisito, medição) | manter |
| `modelos` / `Recomendados` / `Avaliados` | idem | manter |
| `quando_usar` / `quandoUsar` | mesmo conceito; `quandoUsar` só em licença | fundir em `quando_usar` (idem `quando_evitar`) |
| `urlOficial` / `website` | endereço oficial com dois nomes | fundir em `website` |
| `precoUSD` / `precoMedio` | os 15 valores de `precoMedio` aparecem em `precoUSD`, mas não se sabe se nota a nota | comparar nota a nota; se for derivável, remover `precoMedio` |
| `descricao`/`objetivo`, `area`/`subarea`, `familia`/`subfamilia`, `licenca`/`tipoLicenca`, `dataVerificacao`/`lancamento` | conceitos diferentes | manter |

Observação: `area` existe em três tipos com vocabulários próprios. Fica como está e não vira filtro global.

## Convenção

1. Estilo: `camelCase`. Exceção mantida: o bloco conceitual já publicado (`quando_usar`, `quando_evitar`, `fonte_ids`, campos de `fontes`), para não reescrever centenas de notas sem ganho.
2. Relação: nome do tipo do alvo no plural.
3. Curadoria ou papel diferente: sufixo que diz o papel.
4. Texto livre nunca divide nome com relação.

## Filtros

Um módulo `lib/facets/declaradas.ts` lista as dimensões (campo, rótulo, tipos aplicáveis, ordem). `derivarFacetas` passa a receber essa lista. `faixaPreco` continua calculada. `fonte_ids`, `status`, `publico`, `notaCompleta`, faixas de categoria e `essenciais` deixam de ser filtro.

Endereços antigos: tabela de equivalência (`tipos` → `formasDeEntrega`, `casosDeUsoRelacionados` → `casosDeUso` etc.) aplicada ao ler o fragmento. Nomes removidos são ignorados, como já acontece hoje.

## Migração

`tools/migrate-attrs/` (público, sem dados privados): lê o front matter, aplica a tabela de renomeação e fusão preservando a ordem e os comentários, e grava só com `--aplicar`. O check `atributos` em `tools/validate` recusa nomes antigos. O `private/migration/manifest.json`, que é local, guarda hash por nota e precisa ser atualizado junto.

## Linhas duplicadas

61 linhas de `content/data/tabela` têm nota equivalente (por id ou nome). A migração gera um relatório de divergências; depois da decisão, troca `tabela:<id>` pelo wikilink e remove a linha. A deduplicação em tempo de exibição, feita na 2.0, é removida ao final.

## Riscos

- Esquemas são estritos: renomear exige mudar esquema, notas e overlay no mesmo commit.
- Consumidores indiretos (facetas, página de entidade, ecossistema 3D) leem campos por nome: cada renomeação precisa de busca no código e teste.
- Rótulos novos precisam de pt-BR e en.
