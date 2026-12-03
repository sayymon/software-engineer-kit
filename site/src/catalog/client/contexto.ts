// SPDX-License-Identifier: MIT
// Engine context of the Catalogo island, rebuilt on the client from the two published files (`api/catalog.json` +
// `api/facets.json`). This is the same reconstruction tests/site/catalog-api.test.ts verifies against api/index.json, so
// the island never reprocesses schemas nor the full index.json (Requirements 11.1, 11.12, 15.1): the filter engine
// (`lib/facets/filtrar.ts`) consumes exactly this shape. Pure module: no `fs`, no `node:*`, no DOM.
import type { DefinicaoDeFaceta, EntidadeFacetavel, IndiceDeFacetas, TipoValor } from '@lib/catalog/facets';
import { montarTextos, type ContextoDeFiltro } from '@lib/catalog/facets/filtrar';
// Type-only: render/catalog-api.ts carries build-only imports (node:path, schema reader), so it must not reach the client bundle.
import type { CatalogoApi, FacetasApi, ItemDoCatalogo } from '../render/catalog-api';

/** `ItemDoCatalogo` as the busca reads it: `exemplo` is searched the day the API publishes the field (nothing changes here). */
export type ItemParaBusca = ItemDoCatalogo & { exemplo?: string };

export interface FacetaDoCatalogo {
  campo: string;
  tipoValor: TipoValor;
  /** Tipos de Entidade que têm o atributo (Requirement 11.10). */
  aplicavelA: string[];
  rotuloChaveI18n: string;
  /** Entidades dos tipos aplicáveis, com ou sem valor. */
  universo: number;
  /** Published order of the valores (base counts in `contagens`). */
  valores: string[];
  /** Valor -> base count, without Filters (same as facets.json). */
  contagens: Map<string, number>;
}

export interface ModeloDoCatalogo {
  campoDeTipo: string;
  /** The Facetas in published order; the state (state.ts) and the panel follow it. */
  facetas: FacetaDoCatalogo[];
}

export interface EngineDoCatalogo {
  /** `campo:valor` -> name of the referenced entity. */
  nomesDeValores: Map<string, string>;
  /** Everything `filtrar` needs: definitions, inverted index, ids in published order and the searchable texts. */
  contexto: ContextoDeFiltro;
  /** Published order of every Entidade of the Area (the filter engine returns its subsets in this order). */
  ids: string[];
  /** id -> item of api/catalog.json. */
  itens: Map<string, ItemDoCatalogo>;
  modelo: ModeloDoCatalogo;
}

/**
 * Rebuilds the engine from the published payloads: definitions from facets.json, the inverted index (campo -> valor ->
 * ids) from the `facetas` map of every item, and the searchable texts (id, nome, descricao and exemplo when the API
 * publishes it) via `montarTextos` (Decisão B1: substring, case- and accent-insensitive).
 */
export function montarEngine(catalogo: CatalogoApi, facetas: FacetasApi): EngineDoCatalogo {
  const modelo: ModeloDoCatalogo = {
    campoDeTipo: facetas.campoDeTipo,
    facetas: facetas.facetas.map((f) => ({
      campo: f.campo,
      tipoValor: f.tipoValor,
      aplicavelA: f.aplicavelA,
      rotuloChaveI18n: f.rotuloChaveI18n,
      universo: f.universo,
      valores: f.valores.map((v) => v.valor),
      contagens: new Map(f.valores.map((v) => [v.valor, v.contagem])),
    })),
  };
  // `filtrar` reads only `indice.valores` (and `descartadas` never, since facets.json publishes only the active Facetas);
  // `universo` is display data already folded into each FacetaDoCatalogo, so the map stays empty here.
  const indice: IndiceDeFacetas = { valores: new Map(), universo: new Map(), descartadas: new Map(Object.entries(facetas.descartadas ?? {})) };
  for (const f of facetas.facetas) indice.valores.set(f.campo, new Map(f.valores.map((v) => [v.valor, new Set<string>()])));
  for (const item of catalogo.items)
    for (const [campo, valores] of Object.entries(item.facetas)) for (const valor of valores) indice.valores.get(campo)?.get(valor)?.add(item.id);
  const entidades: EntidadeFacetavel[] = catalogo.items.map((i) => {
    const item = i as ItemParaBusca;
    const termosExtras = (item.termosBusca ?? []).filter((x) => typeof x === 'string').join('\n');
    return {
      id: item.id,
      tipo: item.tipo,
      data: {
        nome: item.nome,
        descricao: item.descricao,
        ...(termosExtras ? { termosExtras } : {}),
        ...(typeof item.exemplo === 'string' ? { exemplo: item.exemplo } : {}),
      },
    };
  });
  const contexto: ContextoDeFiltro = {
    facetas: facetas.facetas.map(
      (f): DefinicaoDeFaceta => ({
        campo: f.campo,
        tipoValor: f.tipoValor,
        aplicavelA: f.aplicavelA,
        rotuloChaveI18n: f.rotuloChaveI18n,
        valoresDeclarados: [],
      }),
    ),
    indice,
    ids: catalogo.items.map((i) => i.id),
    textos: montarTextos(entidades, ['nome', 'descricao', 'exemplo', 'termosExtras']),
    campoDeTipo: facetas.campoDeTipo,
  };
  return {
    nomesDeValores: new Map(facetas.facetas.flatMap((f) => f.valores.filter((v) => v.rotulo).map((v) => [`${f.campo}:${v.valor}`, v.rotulo!] as const))),
    contexto,
    /** Published order of every Entidade of the Area (the filter engine returns its subsets in this order). */
    ids: catalogo.items.map((i) => i.id),
    itens: new Map(catalogo.items.map((i) => [i.id, i])),
    modelo,
  };
}
