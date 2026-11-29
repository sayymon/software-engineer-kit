# Design: palco escuro nas listagens, mapas, jornadas e 404

## Base existente

- `Base.astro` escolhe o palco por `palco = nota ? 'nota' : area === 'catalog' && tipo === 'area' ? 'catalogo' : undefined` e aplica `palco-escuro palco-<nome>` no `body`.
- `NotaPalco.astro` carrega `nota/palco.ts` (circuito e termos que flutuam) depois que a página fica legível, e só sem movimento reduzido.
- `stage.css` e `catalog.css` têm os tokens e os cartões escuros.
- Listagens: `renderLayer` e `renderSection` em `render/layers.ts` usam `groupedList`, que agrupa por letra inicial.

## Decisões

### Palco por tipo de página
Trocar a condição em `Base.astro` por um mapa explícito:

| `tipo` da rota | palco |
|---|---|
| entidade (exceto demanda) | `nota` |
| `area` catalog | `catalogo` |
| `area` journeys | `jornadas` (esconde o próprio satélite no menu, como o Catálogo) |
| `layer`, `section`, `licenses`, `hubs` | `lista` |
| 404 | `erro` |

`lista` reaproveita os tokens do palco e o fundo de `NotaPalco` (renomeado para `PalcoDeFundo.astro`, sem mudar o comportamento).

### Listagens
- `groupedList` deixa de agrupar por letra. Grupos com sentido (família do modelo, grupo da categoria, emissor) continuam. Sem grupo, fica `cardList` ordenado por `localeCompare` no idioma da página.
- O cartão (`li.card-link`, link esticado sobre o cartão inteiro) recebe em `stage.css`, no escopo `body.palco-lista`, o mesmo visual dos cartões do Catálogo. Nada de ilha.
- A busca local é um script pequeno (`site/src/lista/busca.ts`) que esconde cartões cujo texto normalizado não contém o termo. Reusa `normalizarTexto` de `lib`.
- "Abrir no Catálogo": a seção recebe o tipo quando todas as páginas dela têm o mesmo `tipo` e a camada pertence à Área Catálogo (`AREA_DE_CAMADA`), que é o universo do `facets.json`. Senão o link não aparece.

### Índice de mapas
- Nova rota `{ slug: 'hubs', kind: 'layer', layer: 'hubs' }`, registrada à parte em `siteRoutes`: `LAYER_PAGES` alimenta a home e a busca, que já tratam `hubs`. `AREA_DE_CAMADA.hubs` já é `catalog`.
- `renderLayer` ganha um caso para `hubs`: agrupa os mapas por `entity.data.camada`, com o título da camada como cabeçalho e cartões na ordem de `ordem`.

### 404
- `site/src/pages/404.astro`, fora de `[locale]`. Astro gera `dist/404.html`.
- O texto vem de `i18n` nos dois idiomas, embutido na página. Um script inline troca para `en` quando `location.pathname` começa com `<base>/en/`.
- Animação: `layoutDoTitulo(h1, paraMundo, n, semente)` sai de `home/palco.ts` para `home/titulo.ts`, e a home passa a usá-la. `erro/palco.ts` monta só circuito e partículas no layout do título, e a página carrega também `scripts/hero-title` (as ondas do título da home).
- Sem WebGL ou com movimento reduzido: só o `h1` e o link.
- A mensagem `404: Not Found (trailingSlash is set to "always")` vinha do `astro preview` para endereços sem barra final. `trailingSlash` passa a `'ignore'`: o HTML gerado é idêntico byte a byte (conferido), os links já saem com barra e o preview passa a aceitar os dois formatos. Em produção, o GitHub Pages serve `404.html`. O teste de navegador cobre o caso servindo `dist` com o servidor de testes, que passa a responder `404.html` quando o arquivo não existe.

### Jornadas
- `renderJourneys` mantém o HTML e os atributos que a ilha usa (`data-*`). Jornadas e competências viram cartões em grade (`jornada-card`), com etapas e itens em `<details>`. Os estilos ficam em `stage.css`, no escopo `body.palco-jornadas`, incluindo `[hidden]` (o `display: grid` do cartão não pode vencer o filtro da ilha).
- `jornadas-app/island.ts` não muda de comportamento. Se algum seletor depender de classe, trocar para `data-*`.

### Fluxos
- Palco `fluxos` em `Base.astro` (Área flows), com o cabeçalho `palco-topo` e o satélite `flows` escondido.
- `renderFluxos` em `render/areas.ts`: a cena (título, lede, dica, chips e legenda) e depois `renderArea(ctx, 'flows', { cabecalho: false })`. Os chips saem de `chipsDeDemanda(ctx)`, a mesma função que a home passa a usar.
- `amostrarIcone`, `COR_DEMANDA` e `ICONE_PADRAO` saem de `home/palco.ts` para `home/icones.ts`, usados pela home e por `fluxos/palco.ts`.
- `fluxos/palco.ts`: circuito, partículas e termos. A troca de ícone usa dois layouts e `definirMorph(0, mistura)` animado em 650 ms.
- `criarTermos` ganha o parâmetro `tipos` (na Área Fluxos: `decisao`, `raia`, `tarefa`, `papel`, `rito`) e troca o booleano `lados` por `disposicao`: `faixas` (home), `lados` (nota) e `livre` (Fluxos), uma grade sobre a tela abaixo de `topo` sem as células em volta do texto.
- Os termos ficam numa camada fixa abaixo do `main`. Na Área Fluxos o `main` e a cena têm `pointer-events: none`, devolvido ao texto, à legenda e aos grupos, para o clique chegar aos termos.

## Riscos

- Os testes de navegador de jornadas e de listagens procuram classes e títulos por letra. Atualizar junto.
- Peso: o circuito em todas as listagens. Ele já carrega sob demanda e para em aba oculta, como na nota.
