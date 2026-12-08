// SPDX-License-Identifier: MIT
// Public API of the catalog context in the site (ADR 0008). The island is mounted by `components/CatalogIsland.astro`.
export { catalogJson, facetsJson } from './render/catalog-api';
export { faixasDaCategoria } from './render/preco';
export { type Atalho, type Categoria, type Recorte, categoriasFiltraveis, contextoDoCatalogo } from './render/atalhos';
export { NOTAS_CATALOG, linhasQueDeclaram } from './render/notas';
