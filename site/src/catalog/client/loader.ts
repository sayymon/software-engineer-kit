// SPDX-License-Identifier: MIT
// Loads the two published files of the Catalogo once per page load (Requirements 11.1, 15.10): state changes never
// fetch again. Same shape guards and cache-and-forget-on-failure policy of flows/client/loader.ts.
// Type-only import: render/catalog-api.ts is build-side (node:path); only its types cross into the client.
import type { CatalogoApi, FacetasApi } from '../render/catalog-api';

export type Buscador = (url: string) => Promise<Pick<Response, 'ok' | 'status' | 'json'>>;

const cacheCatalogo = new Map<string, Promise<CatalogoApi>>();
const cacheFacetas = new Map<string, Promise<FacetasApi>>();

export const urlDoCatalogo = (base = '', locale = ''): string => `${base.replace(/\/+$/, '')}/${locale}/api/catalog.json`;
export const urlDasFacetas = (base = '', locale = ''): string => `${base.replace(/\/+$/, '')}/${locale}/api/facets.json`;

const pareceItem = (v: unknown): v is CatalogoApi['items'][number] => {
  const i = v as Partial<CatalogoApi['items'][number]> | null;
  return (
    !!i &&
    typeof i === 'object' &&
    typeof i.id === 'string' &&
    typeof i.tipo === 'string' &&
    typeof i.nome === 'string' &&
    typeof i.descricao === 'string' &&
    typeof i.url === 'string' &&
    typeof i.facetas === 'object' &&
    i.facetas !== null
  );
};

const pareceCatalogo = (v: unknown): v is CatalogoApi => {
  const c = v as Partial<CatalogoApi> | null;
  return !!c && typeof c === 'object' && typeof c.locale === 'string' && Array.isArray(c.items) && c.items.every(pareceItem);
};

const pareceFaceta = (v: unknown): v is FacetasApi['facetas'][number] => {
  const f = v as Partial<FacetasApi['facetas'][number]> | null;
  return (
    !!f &&
    typeof f === 'object' &&
    typeof f.campo === 'string' &&
    typeof f.rotuloChaveI18n === 'string' &&
    Array.isArray(f.aplicavelA) &&
    Array.isArray(f.valores) &&
    f.valores.every((x) => typeof x?.valor === 'string' && typeof x.contagem === 'number')
  );
};

const pareceFacetas = (v: unknown): v is FacetasApi => {
  const f = v as Partial<FacetasApi> | null;
  return (
    !!f &&
    typeof f === 'object' &&
    typeof f.locale === 'string' &&
    typeof f.total === 'number' &&
    typeof f.campoDeTipo === 'string' &&
    Array.isArray(f.facetas) &&
    f.facetas.every(pareceFaceta)
  );
};

async function buscarUma<T>(url: string, _cache: Map<string, Promise<T>>, valida: (v: unknown) => v is T, buscar: Buscador, rotulo: string): Promise<T> {
  const r = await buscar(url);
  if (!r.ok) throw new Error(`Falha ao carregar ${url}: HTTP ${r.status}`);
  const dados: unknown = await r.json();
  if (!valida(dados)) throw new Error(`${rotulo} inválido em ${url}`);
  return dados;
}

/** One `fetch` per URL for the life of the page. A failed load is forgotten so a later call can retry. */
export function carregarCatalogo(base = '', locale = '', buscar: Buscador = (u) => fetch(u)): Promise<CatalogoApi> {
  const url = urlDoCatalogo(base, locale);
  const existente = cacheCatalogo.get(url);
  if (existente) return existente;
  const promessa = buscarUma(url, cacheCatalogo, pareceCatalogo, buscar, 'Catálogo');
  cacheCatalogo.set(url, promessa);
  promessa.catch(() => cacheCatalogo.delete(url));
  return promessa;
}

/** One `fetch` per URL for the life of the page. A failed load is forgotten so a later call can retry. */
export function carregarFacetas(base = '', locale = '', buscar: Buscador = (u) => fetch(u)): Promise<FacetasApi> {
  const url = urlDasFacetas(base, locale);
  const existente = cacheFacetas.get(url);
  if (existente) return existente;
  const promessa = buscarUma(url, cacheFacetas, pareceFacetas, buscar, 'Facetas');
  cacheFacetas.set(url, promessa);
  promessa.catch(() => cacheFacetas.delete(url));
  return promessa;
}

/** Test hook: forgets the cached catalog. */
export function esquecerCatalogo(): void {
  cacheCatalogo.clear();
}

/** Test hook: forgets the cached facets. */
export function esquecerFacetas(): void {
  cacheFacetas.clear();
}
