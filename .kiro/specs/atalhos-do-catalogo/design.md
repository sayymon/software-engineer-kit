# Design: atalhos do Catálogo

Rascunho.

- Build: uma função pura `contextoDoCatalogo(index, page)` devolve as categorias da página e os recortes (rótulo, contagem, hash). Fica no contexto `catalog` e entra no esqueleto da nota como seção do ponto de composição, sem o `common` importar o `catalog`.
- Endereço: usa o formato que o Catálogo já lê (`#<campo>=<v1>,<v2>`), em `site/src/catalog/client/state.ts`. Um teste confere que todo link gerado sobrevive à normalização do estado.
- Lista de categorias: `/<locale>/api/categorias.json` (id, nome, grupo), publicada no build e carregada ao abrir.
- Desenho: reaproveita as classes dos botões flutuantes do Catálogo; no celular, os mesmos painéis viram uma folha ancorada embaixo, com abas.
- Categorias dos fluxos usam `categoria_catalogo` para achar a categoria do Catálogo; sem correspondência, o item não aparece.
- Contrato: o arquivo novo entra nos esquemas publicados (`npm run schema:gen`).
