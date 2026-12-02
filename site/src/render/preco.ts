// SPDX-License-Identifier: MIT
// Price classification block of a category page: computed from the structured plans, never declared by hand.
import { agruparPorPreco, classificar, type ItemClassificado } from '@lib/content/classificacao-preco';
import { anchor, ext, esc, section, type Ctx } from './util';
import type { Page } from '@lib/content/site';

type Linha = { nome: string; html: string };

const usd = (v: number) => `US$ ${v}`;

/** Tools and table rows that declare the category, grouped by cost and ordered by price within the same unit. */
export function classificacaoPorPreco(ctx: Ctx, page: Page, nomes: string[]): string {
  const itens: Array<ItemClassificado<Linha>> = [];
  const vistos = new Set<string>();
  for (const i of ctx.index.inbound(page.id)) {
    const p = i.page;
    if (p.tipo !== 'ferramenta' || vistos.has(p.id)) continue;
    vistos.add(p.id);
    const preco = (p.entity.data as { precoUSD?: unknown }).precoUSD;
    const legado = typeof preco === 'number' ? { verificado: true, usd: preco } : undefined;
    itens.push({ item: { nome: p.nome, html: anchor(ctx, p) }, preco: classificar(ctx.planos.get(p.id), legado) });
  }
  for (const r of nomes.flatMap((n) => ctx.rowsByCategory.get(n) ?? [])) {
    if (vistos.has(r.id)) continue;
    vistos.add(r.id);
    const legado = r.preco.status === 'verificado' ? { verificado: true, usd: r.preco.usd } : undefined;
    itens.push({ item: { nome: r.nome, html: r.url ? ext(r.url, r.nome) : esc(r.nome) }, preco: classificar(ctx.planos.get(r.id), legado) });
  }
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
    pagos +
    grupo(ctx.t('s.preco.pagoSemUnidade'), lista(g.semUnidade), g.semUnidade.length) +
    grupo(ctx.t('s.preco.naoVerificado'), lista(g.naoVerificado), g.naoVerificado.length);
  return section(ctx.t('s.porPreco'), `<p class="muted">${esc(ctx.t('s.porPreco.hint'))}</p>${corpo}`, 'rel');
}
