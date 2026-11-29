// SPDX-License-Identifier: MIT
// spec palco-nas-paginas: listings without letter groups, with the local filter and the link to the Catalogo; the maps
// index route; the Jornadas cards; and the 404 page built at the root of dist.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { loadContent } from '../../lib/content';
import { SiteIndex, readData } from '../../lib/content/site';
import { siteRoutes } from '../../site/src/render/routes';
import { renderJourneys, renderLayer, renderSection } from '../../site/src/render/layers';
import { chipsDeDemanda, renderFluxos } from '../../site/src/render/areas';
import type { Ctx } from '../../site/src/render/util';
import { makeT } from '../../site/src/i18n';

const root = new URL('../../', import.meta.url).pathname;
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

describe('listings (Requirement 1)', () => {
  const skills = renderSection(ctx, 'ai', 'ai/skills');

  it('has no heading per initial letter', () => {
    expect(skills).not.toMatch(/<h3 id="g-[a-z]">/);
    expect(skills).not.toContain('<h3');
  });

  it('lists the cards sorted by name, as stretched links', () => {
    const nomes = [...skills.matchAll(/<li class="card-link"><a [^>]*>([^<]*)<\/a>/g)].map((m) => m[1]);
    expect(nomes.length).toBe(ctx.index.ofTipo('skill').length);
    expect(nomes).toEqual([...nomes].sort((a, b) => a.localeCompare(b, 'pt-BR')));
  });

  it('offers the local filter, hidden until the script runs, and the count', () => {
    expect(skills).toContain('<search class="lista-busca" data-lista-busca hidden>');
    expect(skills).toContain(`${ctx.index.ofTipo('skill').length} itens`);
  });

  it('links to the Catalogo filtered by the single tipo of the listing', () => {
    expect(skills).toContain('href="/pt-BR/catalog/#tipo=skill"');
  });

  it('keeps meaningful groups that are not letters (model families)', () => {
    expect(renderSection(ctx, 'ai', 'ai/models')).toMatch(/<h3 id="g-claude">/);
  });

  it('has no link to the Catalogo when the listing mixes tipos', () => {
    expect(renderLayer(ctx, 'fundamentals')).not.toContain('#tipo=');
  });
});

describe('maps index (Requirement 2)', () => {
  it('is a route of every locale', () => {
    expect(siteRoutes(ctx.index).find((r) => r.slug === 'hubs')).toEqual({ slug: 'hubs', kind: 'layer', layer: 'hubs' });
  });

  it('lists every hub once, grouped by the layer it maps', () => {
    const html = renderLayer(ctx, 'hubs');
    for (const h of ctx.index.ofTipo('hub')) expect(html.split(`href="/pt-BR/${h.route}/"`).length - 1).toBe(1);
    expect(html).toContain('<h1>Mapas</h1>');
    expect(html).toMatch(/<h3>Inteligência artificial <span class="count">/);
  });
});

describe('Jornadas cards (Requirement 4)', () => {
  const html = renderJourneys(ctx);

  it('keeps the island hooks on every item', () => {
    const total = ctx.index.ofTipo('jornada').length + ctx.index.ofTipo('competencia').length + ctx.index.ofTipo('certificacao').length;
    expect(html.match(/data-jornadas-item/g)).toHaveLength(total);
  });

  it('shows journeys and competencies as cards with the steps folded', () => {
    expect(html.match(/class="variant jornada-card"/g)).toHaveLength(ctx.index.ofTipo('jornada').length + ctx.index.ofTipo('competencia').length);
    expect(html).toContain('<details class="jornada-mais"><summary>');
  });
});

describe('404 page (Requirement 3)', () => {
  const fonte = readFileSync(`${root}site/src/pages/404.astro`, 'utf8');

  it('links to the index and switches to English by the address', () => {
    expect(fonte).toContain("href: `${base}/${l}/`");
    expect(fonte).toContain("c.base + '/en/'");
  });

  it('only starts the particles without reduced motion', () => {
    expect(fonte).toContain("!matchMedia('(prefers-reduced-motion: reduce)').matches");
  });
});

describe('Fluxos Area scene (Requirement 6)', () => {
  const html = renderFluxos(ctx);
  const demandas = ctx.index.ofTipo('demanda').filter((p) => p.entity.data.biblioteca !== true);

  it('opens with the scene: one h1, the hint, a chip per demand and the caption', () => {
    expect(html.startsWith('<section class="fluxos-cena" data-fluxos-cena')).toBe(true);
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html.match(/data-demanda="/g)).toHaveLength(demandas.length);
    expect(html).toContain('<div class="flow-legenda" aria-live="polite" hidden>');
  });

  it('chips are links to the flows, the same chips of the Home', () => {
    for (const d of demandas) expect(chipsDeDemanda(ctx)).toContain(`href="/pt-BR/${d.route}/" data-demanda="${d.id}"`);
    expect(html).toContain(chipsDeDemanda(ctx));
  });

  it('keeps the three Area groups below the scene', () => {
    for (const g of ['demands', 'structure', 'people']) expect(html).toContain(`data-group="${g}"`);
  });
});
