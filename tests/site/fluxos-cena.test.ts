// SPDX-License-Identifier: MIT
// spec palco-nas-paginas, Requirement 6: the Fluxos Area opens with the flows scene of the Home.
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { loadContent } from '@lib/kit';
import { SiteIndex, readData } from '@lib/kit';
import { chipsDeDemanda, listasDeChips, renderFluxos } from '../../site/src/common/render/areas';
import type { Ctx } from '../../site/src/common/render/util';
import { makeT } from '../../site/src/common/i18n';

const root = fileURLToPath(new URL('../../', import.meta.url));
const content = `${root}content`;
const ctxOf = (locale: 'pt-BR' | 'en'): Ctx => {
  const index = new SiteIndex(locale, loadContent(content, locale).entities);
  return {
    locale,
    index,
    t: makeT(locale),
    href: (r: string) => `/${locale}/${r}/`,
    data: <T>(name: string) => readData<T>(content, name),
  } as unknown as Ctx;
};
const ctx = ctxOf('pt-BR');

describe('Fluxos Area scene (Requirement 6)', () => {
  const html = String(renderFluxos(ctx));
  const demandas = ctx.index.ofTipo('demanda').filter((p) => p.entity.data.biblioteca !== true);

  it('opens with the scene: one h1, the hint, a chip per demand and the caption', () => {
    expect(html.startsWith('<section class="fluxos-cena" data-fluxos-cena')).toBe(true);
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html.match(/data-demanda="/g)).toHaveLength(demandas.length);
    expect(html).toContain('<div class="flow-legenda" aria-live="polite" hidden>');
  });

  it('chips are links to the flows, the same chips of the Home', () => {
    for (const d of demandas) expect(String(chipsDeDemanda(ctx))).toContain(`href="/pt-BR/${d.route}/" data-demanda="${d.id}"`);
    expect(html).toContain(String(listasDeChips(ctx, 'home-chips fluxos-chips')));
  });

  it('lists every demand under "Demandas", orchestrating ones included', () => {
    const lista = html.slice(html.indexOf('<ul class="home-chips fluxos-chips" role="list" aria-label="Demandas">'));
    expect(lista.slice(0, lista.indexOf('</ul>'))).toContain('data-demanda="projeto"');
    expect(html).not.toContain('Projeto e programa');
  });

  it('keeps the three Area groups below the scene', () => {
    for (const g of ['demands', 'structure', 'people']) expect(html).toContain(`data-group="${g}"`);
  });
});
