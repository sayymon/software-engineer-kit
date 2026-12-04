# Linha de base dos fluxos (2026-12-03)

Saída de `npm run relatorio:fluxos` antes de qualquer enriquecimento. O objetivo de cada frente é mover estes números.

```

Tarefas: texto do playbook
  demanda            tarefas  publicas    resumo  objetivo     fazer    evitar
  comum                   50        50     50/50      0/50     15/50     22/50
  feature                 20        20     20/20      0/20     10/20     12/20
  bug                     22         0     22/22      0/22     22/22     22/22
  incidente               26         0     26/26      0/26     26/26     26/26
  chore                    1         0       1/1       0/1       0/1       0/1
  seguranca                8         0       8/8       0/8       0/8       2/8
  spike                    6         0       6/6       0/6       0/6       1/6
  divida_tecnica           4         0       4/4       0/4       0/4       0/4
  infraestrutura           2         0       2/2       0/2       0/2       0/2
  teste_qa                 2         0       2/2       0/2       0/2       0/2
  documentacao             4         0       4/4       0/4       0/4       0/4
  migracao                 3         0       3/3       0/3       0/3       0/3
  descontinuacao           3         0       3/3       0/3       0/3       0/3
  total                  151        70   151/151     0/151    73/151    85/151

Perguntas-chave (faixa 2 a 5 por tarefa)
  demanda          perguntas sem perg.    poucas    muitas sem regis. regis.fora
  comum                   87         8        12         1         2         2
  feature                 49         3         1         0         0         0
  bug                     18        10         8         0         1         0
  incidente               42         5         5         0         2         0
  chore                    1         0         1         0         0         0
  seguranca                6         3         4         0         0         0
  spike                    6         1         4         0         0         0
  divida_tecnica           4         0         4         0         0         0
  infraestrutura           2         0         2         0         0         0
  teste_qa                 2         0         2         0         0         0
  documentacao             4         0         4         0         0         0
  migracao                 3         0         3         0         0         0
  descontinuacao           3         0         3         0         0         0
  total                  227        30        53         1         5         2

Subtarefas, artefatos, técnicas e categorias de ferramenta (tarefas que têm)
  demanda            subtar.   c/subt.   entrada     saida   tecnica  cat.ferr
  comum                  118     43/50     49/50     50/50     49/50     48/50
  feature                 68     20/20     20/20     20/20     20/20     19/20
  bug                     51     22/22     22/22     22/22     20/22     20/22
  incidente               56     26/26     26/26     26/26     23/26     25/26
  chore                    0       0/1       0/1       1/1       1/1       1/1
  seguranca                0       0/8       7/8       8/8       6/8       7/8
  spike                    0       0/6       5/6       6/6       5/6       5/6
  divida_tecnica           0       0/4       2/4       4/4       4/4       3/4
  infraestrutura           0       0/2       1/2       2/2       2/2       1/2
  teste_qa                 0       0/2       1/2       2/2       2/2       1/2
  documentacao             0       0/4       1/4       4/4       4/4       2/4
  migracao                 0       0/3       1/3       3/3       3/3       3/3
  descontinuacao           0       0/3       1/3       3/3       3/3       3/3
  total                  293   111/151   136/151   151/151   142/151   138/151

RACI das tarefas (papel, apoio, consultado, informado) e gates
  demanda              papel     apoio  consult.   inform.     gates   g.apoio  g.consul g.entrada   g.saida
  comum                50/50     42/50      3/50      1/50        30     14/30      8/30     28/30      0/30
  feature              20/20     20/20      0/20      0/20         8       6/8       4/8       7/8       1/8
  bug                  22/22     14/22      1/22      0/22        11      7/11      3/11     11/11      5/11
  incidente            26/26     16/26      1/26      0/26        12      4/12      3/12     12/12      5/12
  chore                  1/1       1/1       0/1       0/1         1       1/1       1/1       1/1       0/1
  seguranca              8/8       8/8       3/8       1/8         4       0/4       3/4       4/4       0/4
  spike                  6/6       5/6       2/6       0/6         2       0/2       1/2       2/2       0/2
  divida_tecnica         4/4       4/4       0/4       0/4         1       1/1       1/1       1/1       0/1
  infraestrutura         2/2       2/2       0/2       0/2         0       0/0       0/0       0/0       0/0
  teste_qa               2/2       2/2       0/2       0/2         0       0/0       0/0       0/0       0/0
  documentacao           4/4       3/4       0/4       0/4         0       0/0       0/0       0/0       0/0
  migracao               3/3       3/3       0/3       0/3         0       0/0       0/0       0/0       0/0
  descontinuacao         3/3       3/3       0/3       0/3         1       1/1       1/1       1/1       0/1
  total              151/151   123/151    10/151     2/151        70     34/70     25/70     67/70     11/70
```
