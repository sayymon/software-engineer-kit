// SPDX-License-Identifier: MIT
// Price coverage of the catalog (spec precos-refinados, R5): which products have structured plans, which keep
// only the legacy field, which are unverified, how often each is referenced, and which plans are stale.
import { parseWikilinks } from '../../common/wikilinks';
import type { Plano } from '../schema/planos';
import { produtosDoCatalogo } from './precos-layout';
import type { LoadedEntity } from '../../common/content/index';

/** Segments whose items are not priced products (skills, GitHub repositories and useful sites): out of the coverage count, not researched. */
export const SEGMENTOS_SEM_PRECO = new Set(['skills', 'repositorios-github', 'sites-uteis']);

/** Hardware, embedded systems and OS features: a purchase or a built-in, not a software plan. Apps and platforms with plans stay in. */
export const IDS_SEM_PRECO = new Set([
  'apple_watch',
  'ray-ban-meta',
  'apple-vision-pro',
  'control4',
  'wear_os',
  'android_automotive_os',
  'apple-carplay',
  'fitbit',
  'whoop',
]);

export type EstadoDePreco = 'com-plano' | 'nao-verificado';
export type LinhaDeCobertura = {
  id: string;
  tipo: 'ferramenta' | 'modelo' | 'linha';
  segmento: string;
  estado: EstadoDePreco;
  /** Notes that link to the product, or to the table row with `tabela:<id>`. */
  referencias: number;
};

type LinhaDaTabela = { id: string; categorias?: string[]; empresa?: string };

function textos(valor: unknown, out: string[] = []): string[] {
  if (typeof valor === 'string') out.push(valor);
  else if (Array.isArray(valor)) for (const v of valor) textos(v, out);
  else if (valor && typeof valor === 'object') for (const v of Object.values(valor)) textos(v, out);
  return out;
}

/** How many other notes mention each id, by wikilink or `tabela:` reference. */
export function contarReferencias(entidades: LoadedEntity[]): Map<string, number> {
  const out = new Map<string, number>();
  for (const e of entidades) {
    const alvos = new Set<string>();
    for (const t of [...textos(e.data), e.body ?? '']) {
      for (const l of parseWikilinks(t)) alvos.add(l.id);
      const m = /^tabela:(\S+)$/.exec(t);
      if (m) alvos.add(m[1]!);
    }
    alvos.delete(e.id);
    for (const a of alvos) out.set(a, (out.get(a) ?? 0) + 1);
  }
  return out;
}

export function cobertura(entidades: LoadedEntity[], linhas: LinhaDaTabela[], planos: Map<string, Plano[]>): LinhaDeCobertura[] {
  const catalogo = produtosDoCatalogo(entidades, linhas);
  const refs = contarReferencias(entidades);
  const comModelo = new Set<string>();
  for (const lista of planos.values()) for (const p of lista) if (p.modelo) comModelo.add(p.modelo);
  const out: LinhaDeCobertura[] = [];
  for (const e of entidades) {
    if (e.tipo === 'ferramenta') {
      out.push({
        id: e.id,
        tipo: 'ferramenta',
        segmento: catalogo.get(e.id)?.segmento ?? 'outros',
        estado: planos.has(e.id) ? 'com-plano' : 'nao-verificado',
        referencias: refs.get(e.id) ?? 0,
      });
    } else if (e.tipo === 'modelo') {
      out.push({
        id: e.id,
        tipo: 'modelo',
        segmento: 'modelos',
        estado: comModelo.has(e.id) ? 'com-plano' : 'nao-verificado',
        referencias: refs.get(e.id) ?? 0,
      });
    }
  }
  for (const r of linhas) {
    out.push({
      id: r.id,
      tipo: 'linha',
      segmento: catalogo.get(r.id)?.segmento ?? 'outros',
      estado: planos.has(r.id) ? 'com-plano' : 'nao-verificado',
      referencias: refs.get(r.id) ?? 0,
    });
  }
  return out.filter((l) => !SEGMENTOS_SEM_PRECO.has(l.segmento) && !IDS_SEM_PRECO.has(l.id));
}

/** Plans whose date is older than `dias` days at `hoje`. */
export function planosDesatualizados(planos: Map<string, Plano[]>, hoje: Date, dias = 180): Array<{ produto: string; data: string }> {
  const limite = hoje.getTime() - dias * 86_400_000;
  const out: Array<{ produto: string; data: string }> = [];
  for (const [produto, lista] of planos) {
    const velha = lista
      .map((p) => p.data)
      .filter((d) => Date.parse(d) < limite)
      .sort()[0];
    if (velha) out.push({ produto, data: velha });
  }
  return out;
}

export type FaixaDeFrescor = { acima90: number; acima180: number; acima365: number };
export type FrescorDoSegmento = FaixaDeFrescor & { segmento: string; produtos: Array<{ produto: string; data: string; referencias: number }> };

/** Plans older than 90, 180 and 365 days at `hoje`, by segment, most referenced products first (spec precos-automatizados, R4.1). */
export function frescorPorSegmento(linhas: LinhaDeCobertura[], planos: Map<string, Plano[]>, hoje: Date): FrescorDoSegmento[] {
  const porId = new Map(linhas.map((l) => [l.id, l]));
  const out = new Map<string, FrescorDoSegmento>();
  for (const { produto, data } of planosDesatualizados(planos, hoje, 90)) {
    const l = porId.get(produto);
    if (!l) continue;
    const idade = (hoje.getTime() - Date.parse(data)) / 86_400_000;
    const seg = out.get(l.segmento) ?? out.set(l.segmento, { segmento: l.segmento, acima90: 0, acima180: 0, acima365: 0, produtos: [] }).get(l.segmento)!;
    seg.acima90++;
    if (idade > 180) seg.acima180++;
    if (idade > 365) seg.acima365++;
    seg.produtos.push({ produto, data, referencias: l.referencias });
  }
  for (const s of out.values()) s.produtos.sort((a, b) => b.referencias - a.referencias || a.data.localeCompare(b.data));
  return [...out.values()].sort((a, b) => a.segmento.localeCompare(b.segmento));
}
