// SPDX-License-Identifier: MIT
// Requirement 1.5: every route of the build before the Areas (entity pages, layer pages, sections, licenses hub)
// still resolves. The legacy list below is computed independently of `siteRoutes`.
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { loadContent } from '@lib/kit';
import { SiteIndex } from '@lib/kit';
import { siteRoutes } from '../../site/src/common/render/routes';

const root = fileURLToPath(new URL('../../', import.meta.url));

function legacyRoutes(index: SiteIndex): string[] {
  const out = new Set<string>(['tools', 'ai', 'fundamentals', 'stacks', 'guides', 'certifications', 'flows', 'journeys', 'fundamentals/licenses']);
  for (const p of index.pages) {
    out.add(p.route);
    const parts = p.route.split('/');
    if (parts.length > 2 && p.layer !== 'hubs') out.add(parts.slice(0, -1).join('/'));
  }
  return [...out];
}

describe('legacy routes (Requirement 1.5)', () => {
  for (const locale of ['pt-BR', 'en'] as const) {
    it(`${locale}: every route of the previous build is still generated, once`, () => {
      const index = new SiteIndex(locale, loadContent(`${root}content`, locale).entities);
      const now = siteRoutes(index).map((r) => r.slug);
      expect(new Set(now).size).toBe(now.length);
      const missing = legacyRoutes(index).filter((r) => !now.includes(r));
      expect(missing).toEqual([]);
      expect(now).toContain('catalog');
    });
  }

  // The alias mechanism of the Areas: nothing redirects because nothing moved. The two hub slugs that became
  // Area homes keep resolving as Areas, and the certifications hub that fused into Jornadas stays a listing.
  it('keeps the current entry points as aliases: flows and journeys ARE the Area homes, certifications remains a listing', () => {
    const index = new SiteIndex('pt-BR', loadContent(`${root}content`, 'pt-BR').entities);
    const routes = new Map(siteRoutes(index).map((r) => [r.slug, r]));
    expect(routes.get('flows')).toMatchObject({ kind: 'area', area: 'flows' });
    expect(routes.get('journeys')).toMatchObject({ kind: 'area', area: 'journeys' });
    expect(routes.get('catalog')).toMatchObject({ kind: 'area', area: 'catalog' });
    expect(routes.get('certifications')).toMatchObject({ kind: 'layer', layer: 'certifications' });
    // The shared-lane library entry (a Demanda of the Fluxos Area) keeps its canonical page too.
    expect(routes.get('flows/comum')).toMatchObject({ kind: 'entity', id: 'comum' });
  });
});
