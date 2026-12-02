// SPDX-License-Identifier: MIT
// Price classification block of a category page: computed from the structured plans, never declared by hand.
import { agruparPorPreco, classificar, type ItemClassificado } from '@lib/content/classificacao-preco';
import { anchor, dl, ext, esc, section, type Ctx } from './util';
import type { Page } from '@lib/content/site';

export type Linha = { nome: string; html: string /** `[[id]]` for a note, `tabela:id` for a table row. */; ref: string };

const usd = (v: number) => `US$ ${v}`;

/** Tools and table rows that declare the category, with the price class computed from their plans. */
export function itensDaCategoria(ctx: Ctx, page: Page, nomes: string[]): Array<ItemClassificado<Linha>> {
  const itens: Array<ItemClassificado<Linha>> = [];
  const vistos = new Set<string>();
  for (const i of ctx.index.inbound(page.id)) {
    const p = i.page;
    if (p.tipo !== 'ferramenta' || vistos.has(p.id)) continue;
    vistos.add(p.id);
    const preco = (p.entity.data as { precoUSD?: unknown }).precoUSD;
    const legado = typeof preco === 'number' ? { verificado: true, usd: preco } : undefined;
    itens.push({ item: { nome: p.nome, html: anchor(ctx, p), ref: `[[${p.id}]]` }, preco: classificar(ctx.planos?.get(p.id), legado) });
  }
  for (const r of nomes.flatMap((n) => ctx.rowsByCategory?.get(n) ?? [])) {
    if (vistos.has(r.id)) continue;
    vistos.add(r.id);
    const legado = r.preco.status === 'verificado' ? { verificado: true, usd: r.preco.usd } : undefined;
    itens.push({
      item: { nome: r.nome, html: r.url ? ext(r.url, r.nome) : esc(r.nome), ref: `tabela:${r.id}` },
      preco: classificar(ctx.planos?.get(r.id), legado),
    });
  }
  return itens;
}

/** Tools and table rows that declare the category, grouped by cost and ordered by price within the same unit. */
export function classificacaoPorPreco(ctx: Ctx, page: Page, nomes: string[]): string {
  const itens = itensDaCategoria(ctx, page, nomes);
  if (itens.length === 0) return '';
  const g = agruparPorPreco(itens, (l) => l.nome);
  const lista = (l: Array<ItemClassificado<Linha>>, detalhe?: (i: ItemClassificado<Linha>, n: number) => string) =>
    `<ul>${l.map((i, n) => `<li>${i.item.html}${detalhe?.(i, n) ?? ''}</li>`).join('')}</ul>`;
  const grupo = (titulo: string, corpo: string, n: number) => (n ? `<h3>${esc(titulo)} <span class="count">${n}</span></h3>${corpo}` : '');
  const pagos = g.pago
    .map((u) =>
      grupo(
        ctx.t('s.preco.pagoPor', { unidade: ctx.t(`unidade.${u.unidade}`) }),
        lista(u.itens, (i, n) => ` <span class="muted">(${usd(i.preco.menor!.valorUSD)}${n === 0 ? `, ${esc(ctx.t('s.preco.menor'))}` : ''})</span>`),
        u.itens.length,
      ),
    )
    .join('');
  const corpo =
    grupo(ctx.t('s.preco.gratuito'), lista(g.gratuito), g.gratuito.length) +
    grupo(
      ctx.t('s.preco.gratuitoComPago'),
      lista(
        g.gratuitoComPago,
        (i) =>
          ` <span class="muted">(${esc(ctx.t('s.preco.pagoAPartir', { preco: usd(i.preco.menor!.valorUSD), unidade: ctx.t(`unidade.${i.preco.menor!.unidade}`) }))})</span>`,
      ),
      g.gratuitoComPago.length,
    ) +
    pagos +
    grupo(ctx.t('s.preco.pagoSemUnidade'), lista(g.semUnidade), g.semUnidade.length) +
    grupo(ctx.t('s.preco.naoVerificado'), lista(g.naoVerificado), g.naoVerificado.length);
  return section(ctx.t('s.porPreco'), `<p class="muted">${esc(ctx.t('s.porPreco.hint'))}</p>${corpo}`, 'rel');
}

/** Plans of one product, as published on its official page: price, qualifier, what it includes and the source with date. */
export function planosDaFerramenta(ctx: Ctx, id: string): string {
  const planos = ctx.planos?.get(id) ?? [];
  if (planos.length === 0) return '';
  const itens = planos.map((p) => {
    const preco =
      p.cobranca === 'gratuito'
        ? ctx.t('s.plano.gratuito')
        : `${p.aPartirDe ? `${ctx.t('s.plano.aPartirDe')} ` : ''}${usd(p.valorUSD)} / ${ctx.t(`unidade.${p.unidade}`)}`;
    const titulo = [p.nome, p.modelo].filter(Boolean).join(' · ');
    const inclui = p.inclui?.length ? dl(p.inclui.map((i) => [i.chave, esc(i.valor)] as [string, string])) : '';
    const rodape = `<span class="muted">${esc(ctx.t('s.plano.fonte'))}: ${ext(p.fonte)} (${esc(p.data)})</span>`;
    return `<li><strong>${esc(titulo || preco)}</strong>${titulo ? ` ${esc(preco)}` : ''}${p.observacao ? ` <span class="muted">${esc(p.observacao)}</span>` : ''}${inclui}${rodape}</li>`;
  });
  return section(ctx.t('s.planos'), `<p class="muted">${esc(ctx.t('s.planos.hint'))}</p><ul>${itens.join('')}</ul>`, 'planos');
}

export type Faixas = { essenciais: string[]; custoBeneficio: string[]; maisBarata: string[]; qualidadeMaxima: string[] };

const NIVEL_DA_FAIXA = { essencial: 'essenciais', 'custo-beneficio': 'custoBeneficio', 'qualidade-maxima': 'qualidadeMaxima' } as const;
const cache = new WeakMap<Ctx, Map<string, Faixas>>();

/**
 * Tiers of a category for the catalog and the API, built from what the tools declare (highlights) and from
 * the price plans (cheapest). The category no longer lists tools (spec revisao-editorial-agnostica, R3.1).
 */
export function faixasDaCategoria(ctx: Ctx, page: Page): Faixas {
  const porCtx = cache.get(ctx) ?? cache.set(ctx, new Map()).get(ctx)!;
  const feito = porCtx.get(page.id);
  if (feito) return feito;
  const out: Faixas = { essenciais: [], custoBeneficio: [], maisBarata: [], qualidadeMaxima: [] };
  const declara = (ref: string, destaques: unknown) => {
    for (const d of Array.isArray(destaques) ? (destaques as Array<{ categoria?: string; nivel?: string }>) : [])
      if (d.categoria === page.id && d.nivel && d.nivel in NIVEL_DA_FAIXA) out[NIVEL_DA_FAIXA[d.nivel as keyof typeof NIVEL_DA_FAIXA]].push(ref);
  };
  for (const p of [...ctx.index.ofTipo('ferramenta'), ...ctx.index.ofTipo('modelo')])
    declara(`[[${p.id}]]`, (p.entity.data as { destaques?: unknown }).destaques);
  // Table rows are listed by the category names; a row may highlight a category it does not list, so every row is checked.
  for (const r of ctx.rowById?.values() ?? []) declara(`tabela:${r.id}`, r.destaques);
  const nomes = [page.nome, ...(Array.isArray(page.entity.data.aliases) ? (page.entity.data.aliases as string[]) : [])];
  for (const k of ['essenciais', 'custoBeneficio', 'qualidadeMaxima'] as const) out[k] = [...new Set(out[k])].sort();
  // Cheapest: free first, then the lowest price of the unit most tools are quoted in. Never mixes units.
  const g = agruparPorPreco(itensDaCategoria(ctx, page, nomes), (l) => l.nome);
  out.maisBarata = [...g.gratuito, ...g.gratuitoComPago, ...(g.pago[0]?.itens ?? [])].slice(0, 3).map((i) => i.item.ref);
  porCtx.set(page.id, out);
  return out;
}
