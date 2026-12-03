// SPDX-License-Identifier: MIT
// Where the price file of a product lives (spec revisao-editorial-agnostica, D5):
//   content/data/precos/<segmento>/<produto>.json             company with one priced product in the segment
//   content/data/precos/<segmento>/<empresa>/<produto>.json   company with two or more
// The segment is the group of the product's main category. Loaders find files by their `produto`, never by path.
import { linkTarget } from '../../common/wikilinks';
import type { LoadedEntity } from '../../common/content/index';

export type ProdutoDoCatalogo = { id: string; segmento: string; empresa: string };

export function slug(texto: string): string {
  return texto
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

type Linha = { id: string; categorias?: string[]; empresa?: string };

/** Segment and company of every tool note and table row. Unknown segment becomes "outros", unknown company the product itself. */
export function produtosDoCatalogo(entidades: LoadedEntity[], linhas: Linha[]): Map<string, ProdutoDoCatalogo> {
  const grupoPorId = new Map<string, string>();
  const grupoPorNome = new Map<string, string>();
  for (const e of entidades) {
    if (e.tipo !== 'categoria' || typeof e.data.grupo !== 'string') continue;
    grupoPorId.set(e.id, e.data.grupo);
    grupoPorNome.set(String(e.data.nome), e.data.grupo);
  }
  const out = new Map<string, ProdutoDoCatalogo>();
  const primeira = (valor: unknown): string | null => {
    const lista = Array.isArray(valor) ? valor : [];
    return typeof lista[0] === 'string' ? lista[0] : null;
  };
  for (const e of entidades) {
    if (e.tipo !== 'ferramenta') continue;
    const cat = primeira(e.data.categorias);
    const grupo = cat ? grupoPorId.get(linkTarget(cat) ?? '') : undefined;
    const emp = typeof e.data.empresa === 'string' ? (linkTarget(e.data.empresa) ?? e.data.empresa) : '';
    out.set(e.id, { id: e.id, segmento: slug(grupo ?? 'outros'), empresa: slug(emp) || e.id });
  }
  for (const r of linhas) {
    const grupo = (r.categorias ?? []).map((c) => grupoPorNome.get(c)).find(Boolean);
    out.set(r.id, { id: r.id, segmento: slug(grupo ?? 'outros'), empresa: slug(r.empresa ?? '') || r.id });
  }
  return out;
}

/** Expected path, relative to `content/data/precos`, for each product that has a price file. */
export function caminhosEsperados(catalogo: Map<string, ProdutoDoCatalogo>, comPreco: string[]): Map<string, string> {
  const porEmpresa = new Map<string, number>();
  const chave = (p: ProdutoDoCatalogo) => `${p.segmento}/${p.empresa}`;
  for (const id of comPreco) {
    const p = catalogo.get(id);
    if (p) porEmpresa.set(chave(p), (porEmpresa.get(chave(p)) ?? 0) + 1);
  }
  const out = new Map<string, string>();
  for (const id of comPreco) {
    const p = catalogo.get(id);
    if (!p) continue;
    out.set(id, (porEmpresa.get(chave(p)) ?? 0) > 1 ? `${p.segmento}/${p.empresa}/${id}.json` : `${p.segmento}/${id}.json`);
  }
  return out;
}
