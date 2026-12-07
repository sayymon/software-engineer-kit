# Design: tela inicial do catálogo por grupos

## Peças

1. **Módulo da entrada** `site/src/catalog/client/grupos.ts` (novo, no padrão dos módulos vizinhos: recebe `BaseDaIlha`, devolve elemento, `renderizar` e `destruir`). Monta um cartão por grupo a partir das categorias de `engine.itens` agrupadas por `grupo`, como o painel de categorias já faz.
2. **Ligação em `island.ts`**: em `desenhar`, quando não há busca nem Filtro, mostrar o elemento dos grupos e esconder `lista.principal`; caso contrário o contrário. A seleção de categoria reaproveita `acoes.selecionar` das categorias.
3. **Fonte única dos grupos**: extrair de `categorias.ts` a função que agrupa categorias por `grupo` (hoje inline) para o módulo novo e o painel de categorias usarem a mesma. Evita as duas telas divergirem.
4. **Textos** em `site/src/common/i18n/pt-BR.json` e `en.json` (2 a 3 chaves: título da entrada, nome acessível do cartão, aviso de resultado completo).
5. **CSS** em `site/src/catalog/styles.css`, em grade, com alvo de toque de 44 px nas categorias e coluna única em 390 px.
6. **Ordenação por tipo** (decisão 1) em `lista.ts`/`filtrar`, só se o dono aprovar: ordem estável por tipo (ferramenta primeiro) antes do alfabético.

## O que muda de comportamento

- A tela sem busca e sem Filtro deixa de ter lista e de mostrar "N de M itens" como hoje.
- `catalog:estado` na entrada: `resultado` passa a ser o total de itens do catálogo (nenhum filtrado), para o evento não reportar zero. Fixar em teste.
- O hash continua igual; nada novo no formato.

## Riscos

- **Estado da ilha:** é o ponto mais sensível; `island.ts` já concentra o controle. Mitigação: alternar visibilidade em `desenhar`, sem criar estado novo.
- **Testes da lista na entrada:** 22 pontos em `island.test.ts` e 4 testes de navegador. Mitigação: um helper que monta a ilha já com um filtro, para os testes que só queriam uma lista.
- **Divergir do painel de categorias:** mitigação pela fonte única dos grupos.
- **Sem descrição de grupo:** o cartão fica magro. Mitigação: as categorias do grupo dão o contexto; descrição fica para outra spec se o dono quiser.

## Estimativa (não medida)

Um PR de tamanho médio: 1 módulo novo, edição em `island.ts` e `categorias.ts`, CSS, 2 a 3 chaves de texto e 8 a 10 testes ajustados ou novos. A ordenação por tipo (decisão 1) é um PR pequeno à parte.

## Depende de

- Fase 1 de `recomendacao-e-selos` mergeada (PR #167: interruptor `selosVisiveis`, visão da categoria sem selos e painel flutuante de categorias).
