# Requirements: aferição que enriquece o kit

Estado: rascunho. Aberta em 2026-12-08 pelo dono, depois do teste da ferramenta `assess` do sek-mcp no Claude Code (spec `servidor-mcp`, tarefa 12, PR #232).

## Objetivo

O banco de perguntas do `assess` é montado a partir das notas da versão instalada do kit. Uma nota rasa gera uma aferição rasa, e o teste mostrou isso em ferramentas: sem exemplo, sem critério de quando evitar, com o avançado vindo só de casos de uso.

Em vez de limitar a aferição, o kit passa a crescer onde ela mostra falta:
- pelas contribuições que a própria aferição convida, com `beyond_kit` e nível sem material, que vão para a `suggest` (feito no #232);
- por um relatório que aponta as notas rasas, ordenadas por prioridade;
- por lotes de enriquecimento com fonte e data, começando por "quando evitar".

## Medição de partida (2026-12-08, conteúdo v2.6.0, banco do `assess`)

| Tipo | Notas | Sem quando evitar | Sem quando usar | Sem exemplo | Intermediário com menos de 2 perguntas | Sem avançado |
|---|---|---|---|---|---|---|
| ferramenta | 611 | 372 | 403 | 611 | 379 | 141 |
| padrão | 121 | 37 | 37 | 37 | 37 | 0 |
| modelo | 60 | 0 | 0 | 60 | 0 | 0 |
| funcionalidade | 37 | 37 | 37 | 37 | 37 | 0 |
| benchmark | 27 | 27 | 27 | 27 | 27 | 0 |
| licença | 23 | 0 | 0 | 23 | 0 | 0 |
| algoritmo, abordagem, guia prático, skill, estrutura de dados, stack | 189 | 0 | 0 | 0 | 0 | 1 |

Não são assunto natural de aferição, e hoje geram banco vazio ou trivial: empresa (429), categoria (180), caso de uso (131), certificação (50) e hub (9).

## Requisitos

- THE `npm run relatorio:afericao` SHALL listar, por tipo, as notas cujo banco fica raso (sem quando evitar, sem quando usar, sem exemplo, intermediário com menos de 2 perguntas, sem avançado). A lista SHALL ser ordenada pelo número de referências à nota, como a fila de preços, e SHALL ter saída `--json`.
- THE relatório SHALL usar só o conteúdo do kit, sem nenhum dado de quem fez aferição.
- THE nota de ferramenta SHALL poder declarar quando usar, quando evitar e um exemplo próprios, com fonte e data. A frase de faixa gerada pelo catálogo SHALL deixar de valer como critério.
- THE enriquecimento SHALL seguir as regras do kit: dado com fonte e data, "não verificado" no que não foi confirmado, conteúdo abstrato agnóstico e pt-BR como fonte, com overlay en.
- THE `assess` SHALL recusar, com orientação, os tipos que não são assunto de aferição, ou SHALL tratá-los de outro jeito, conforme a decisão 2.
- THE sugestão que chega pela `suggest` com o rótulo `via-mcp` SHALL ter um caminho de triagem descrito: quem revisa, como vira PR e como a fonte é conferida.
- WHEN um lote de enriquecimento entra, THE relatório SHALL mostrar a queda nas contagens da medição de partida.

## Decidido e em aberto

1. Escopo: **decidido** pelo dono em 2026-12-08. A spec nasce para enriquecer os casos rasos de "quando evitar". O relatório (peça 3 da conversa) entra aqui, e o convite pela `suggest` (peças 1 e 2) ficou no #232.
2. Tipos fora da aferição (empresa, categoria, caso de uso, certificação, hub). Recomendação: o `assess` recusa e aponta as ferramentas e os padrões ligados. Caso de uso pode virar "aferir o cenário" depois.
3. Onde mora o critério da ferramenta. As opções são campos no front matter (`quando_usar`, `quando_evitar`, `exemplo`, como já existe em padrão e técnica) ou seções no corpo da nota. Recomendação: campos no front matter, validados pelo esquema `ferramenta.json`, porque o banco e o site leem do mesmo lugar.
4. Ordem dos lotes. Recomendação: começar pelas ferramentas mais referenciadas, sem quando evitar, em lotes de 20 a 30, e depois os 37 padrões incompletos, que têm valor alto por nota.
5. Ligação curada entre item de competência e nota (DT-31). Recomendação: entra nesta spec, porque melhora a sugestão de assunto do checklist do `assess`.
