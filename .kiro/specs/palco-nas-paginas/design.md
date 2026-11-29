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
- O cartão passa a usar as classes do cartão do Catálogo (`catalog-card`), geradas no servidor. Nada de ilha.
- A busca local é um script pequeno (`site/src/lista/busca.ts`) que esconde cartões cujo texto normalizado não contém o termo. Reusa `normalizarTexto` de `lib`.
- "Abrir no Catálogo": a seção recebe o tipo quando todas as páginas dela têm o mesmo `tipo` e esse tipo está nos valores publicados de `facets.json`. Senão o link não aparece.

### Índice de mapas
- Nova rota `{ slug: 'hubs', kind: 'layer', layer: 'hubs' }`: incluir `hubs` em `LAYER_PAGES`. `AREA_DE_CAMADA.hubs` já é `catalog`.
- `renderLayer` ganha um caso para `hubs`: agrupa os mapas por `entity.data.camada`, com o título da camada como cabeçalho e cartões na ordem de `ordem`.

### 404
- `site/src/pages/404.astro`, fora de `[locale]`. Astro gera `dist/404.html`.
- O texto vem de `i18n` nos dois idiomas, embutido na página. Um script inline troca para `en` quando `location.pathname` começa com `<base>/en/`.
- Animação: extrair de `home/palco.ts` uma função `criarTituloEmParticulas(h1, canvas)` que monta só a cena do título (partículas e `amostrarTitulo`), sem as cenas de rolagem. A home passa a usá-la também, para não haver duas cópias.
- Sem WebGL ou com movimento reduzido: só o `h1` e o link.
- A mensagem `404: Not Found (trailingSlash is set to "always")` vinha do `astro preview` para endereços sem barra final. `trailingSlash` passa a `'ignore'`: o HTML gerado é idêntico byte a byte (conferido), os links já saem com barra e o preview passa a aceitar os dois formatos. Em produção, o GitHub Pages serve `404.html`. O teste de navegador cobre o caso servindo `dist` com o servidor de testes, que passa a responder `404.html` quando o arquivo não existe.

### Jornadas
- `renderJourneys` mantém o HTML e os atributos que a ilha usa (`data-*`). Jornadas e competências viram cartões em grade (`jornada-card`), com etapas e itens em `<details>`. Os estilos ficam em `stage.css`, no escopo `body.palco-jornadas`, incluindo `[hidden]` (o `display: grid` do cartão não pode vencer o filtro da ilha).
- A Área Jornadas recebe o palco `catalogo`.
- `jornadas-app/island.ts` não muda de comportamento. Se algum seletor depender de classe, trocar para `data-*`.

## Riscos

- Os testes de navegador de jornadas e de listagens procuram classes e títulos por letra. Atualizar junto.
- Peso: o circuito em todas as listagens. Ele já carrega sob demanda e para em aba oculta, como na nota.
