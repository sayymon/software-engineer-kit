// SPDX-License-Identifier: MIT
// What every part of the Catalogo island shares: the UI strings, the labels of Facetas and valores, and the loaded engine.
// Each part (facetas.ts, categorias.ts, modal.ts, lista.ts) receives a BaseDaIlha; island.ts builds it once per mount.
import type { ItemDoCatalogo } from '../render/catalog-api';
import type { EngineDoCatalogo, FacetaDoCatalogo } from './contexto';

export type Traduzir = (chave: string, vars?: Record<string, string | number>) => string;
export type Tradutor = Traduzir & { has(chave: string): boolean };

/** `t('catalog.count')` etc. with `{n}` interpolation; unknown keys return the key (the i18n task fills the strings). */
export function tradutor(textos: Record<string, string> = {}): Tradutor {
  const t = (chave: string, vars: Record<string, string | number> = {}): string =>
    (textos[chave] ?? chave).replace(/\{(\w+)\}/g, (_m, nome: string) => String(vars[nome] ?? `{${nome}}`));
  return Object.assign(t, { has: (chave: string) => chave in textos });
}

export const textoDoCampo = (campo: string): string =>
  campo
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (x) => x.toLocaleUpperCase());

/** One option of a price tier of a category (cheapest, best value, top quality). */
export type OpcaoDaFaixa = NonNullable<ItemDoCatalogo['faixas']>['maisBarata'][number];

export interface Rotulos {
  faceta(f: FacetaDoCatalogo): string;
  valor(campo: string, valor: string): string;
}

export function criarRotulos(t: Tradutor, engine: EngineDoCatalogo): Rotulos {
  // Names of id values (categories, roles, collections...) come with the published facets.
  const nomes = engine.nomesDeValores;
  return {
    faceta(f) {
      if (t.has(f.rotuloChaveI18n)) return t(f.rotuloChaveI18n);
      if (t.has(`f.${f.campo}`)) return t(`f.${f.campo}`);
      return textoDoCampo(f.campo);
    },
    valor(campo, valor) {
      const nome = nomes.get(`${campo}:${valor}`);
      if (nome) return nome;
      if (t.has(`facet.valor.${valor}`)) return t(`facet.valor.${valor}`);
      if (campo === engine.modelo.campoDeTipo && t.has(`tipo.${valor}`)) return t(`tipo.${valor}`);
      const chavePreco = `catalog.price.${valor}`;
      if (campo === 'faixaPreco' && t.has(chavePreco)) return t(chavePreco);
      return valor.replace(/[_-]+/g, ' ');
    },
  };
}

export interface BaseDaIlha {
  doc: Document;
  win: Window & typeof globalThis;
  t: Tradutor;
  locale: string;
  engine: EngineDoCatalogo;
  rotulos: Rotulos;
}
