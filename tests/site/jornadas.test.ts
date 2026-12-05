// SPDX-License-Identifier: MIT
// Area Jornadas_e_Competencias (Requirements 12.1 to 12.8, 14.1, 14.2): the page lists the three groups with
// their totals, the etapas of each jornada in the declared order (wikilinks become links), the meia-vida, the
// orientação de estudo and the itens of each competência, and the certifications with custo and validade each
// followed by its Fonte_e_Data (or the Marcador_Nao_Verificado) and the "sem jornada" marker.
import { describe, expect, it } from 'vitest';
import { loadContent } from '@lib/kit';
import { SITE_LAYERS, SiteIndex, readData } from '@lib/kit';
import { siteRoutes } from '../../site/src/common/render/routes';
import { renderJourneys } from '../../site/src/journeys';
import { NOTAS_JOURNEYS } from '../../site/src/journeys/render/notas';
import type { Ctx } from '../../site/src/common/render/util';
import { makeT } from '../../site/src/common/i18n';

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

describe('Area Jornadas_e_Competencias (Requirement 12)', () => {
  const ctx = ctxOf('pt-BR');
  const html = String(renderJourneys(ctx));

  it('lists the three groups with the total of each one (Requirement 12.1)', () => {
    expect(ctx.index.ofTipo('jornada')).toHaveLength(6);
    expect(ctx.index.ofTipo('competencia')).toHaveLength(4);
    expect(ctx.index.ofTipo('certificacao')).toHaveLength(45);
    for (const [secao, total] of [
      ['jornadas', 6],
      ['competencias', 4],
      ['certificacoes', 45],
    ] as const) {
      expect(html).toContain(`data-jornadas-secao="${secao}" data-jornadas-total="${total}"`);
    }
    expect(html).toContain('data-island="jornadas"');
  });

  it('shows the etapas of each jornada in the declared order, with links to the entities each step cites (Requirement 12.2)', () => {
    for (const j of ctx.index.ofTipo('jornada')) {
      const etapas = (j.entity.data.etapas ?? []) as Array<{ titulo: string; descricao: string }>;
      expect(etapas.length, j.id).toBeGreaterThan(0);
      expect(html).toContain(`<h3><a href="/pt-BR/journeys/${j.id}/">${j.nome}</a></h3>`);
      for (const e of etapas) expect(html).toContain(`<strong>${e.titulo}</strong>`);
    }
    expect(html).toContain('<ol class="steps">');
  });

  it('shows meia-vida, orientação de estudo and itens of each competência (Requirement 12.3)', () => {
    for (const c of ctx.index.ofTipo('competencia')) {
      const d = c.entity.data;
      expect(html).toContain(`<dt>${ctx.t('f.meiaVida')}</dt><dd>${String(d.meiaVida)}`);
      expect(html).toContain(`<dt>${ctx.t('f.estudo')}</dt><dd>${String(d.estudo)}`);
      expect(html).toContain(`data-tipo="competencia" data-area="${String(d.area)}`);
      const itens = (d.itens ?? []) as Array<{ nome: string }>;
      // `esc` of the renderer: the nome goes to the HTML escaped.
      for (const i of itens) expect(html).toContain(`<strong>${i.nome.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</strong>`);
    }
  });

  it('marks every certification not cited by a jornada or competência with "sem jornada" (Requirement 12.8)', () => {
    const certificados = [...html.matchAll(/<li data-jornadas-item data-tipo="certificacao"[^>]*>/g)];
    expect(certificados).toHaveLength(45);
    // The explicit relations are a future specification: today every certification carries the marker.
    expect(html.match(/class="badge">sem jornada</g)).toHaveLength(45);
    expect(html).not.toContain('Citada por');
    expect(html).toContain('relação futura');
  });

  it('shows custo and validade with the Fonte_e_Data, or the Marcador_Nao_Verificado (Requirements 12.7, 14.1, 14.2)', () => {
    // A verified price: the value plus "Verificado em" with the dataVerificacao of the note.
    expect(html).toContain(`US$ 100`);
    expect(html).toContain(`${ctx.t('f.dataVerificacao')}: 2026-11-22`);
    // A content that says `não verificado` shows the marker.
    expect(html).toContain(`>${ctx.t('unverified')}</span>`);
    // A value that carries its own note stays as is, without a duplicated Fonte_e_Data.
    expect(html).toContain('não verificado (consulta em 2026-11-22)');
    // Every certification row keeps the emissor for the filter.
    expect(html).toContain('data-emissor="Amazon Web Services"');
  });

  it('links only to routes that exist, in both locales', () => {
    const routes = new Set(siteRoutes(ctx.index).map((r) => r.slug));
    for (const locale of ['pt-BR', 'en'] as const) {
      const page = String(renderJourneys(ctxOf(locale)));
      for (const m of page.matchAll(/href="\/[^/]+\/([^"]*?)\/"/g)) expect(routes.has(m[1]), `${locale} links to ${m[1]}`).toBe(true);
    }
  });

  it('carries the searchable text and the counts the island reads, in both locales', () => {
    for (const locale of ['pt-BR', 'en'] as const) {
      const page = String(renderJourneys(ctxOf(locale)));
      expect((page.match(/data-jornadas-item /g) ?? []).length, locale).toBe(140);
      expect((page.match(/data-jornadas-count/g) ?? []).length, locale).toBe(4);
      // Normalized: no accents, lower case.
      expect(page).toContain('data-q="aws certified cloud practitioner (clf-c02)');
    }
  });

  it('has no journey citing a certification today, so no "Citada por" can be invented', () => {
    for (const c of ctx.index.ofTipo('certificacao')) {
      const inbound = ctx.index.inbound(c.id).map((i) => i.page);
      expect(
        inbound.filter((p) => p.tipo === 'jornada' || p.tipo === 'competencia'),
        c.id,
      ).toHaveLength(0);
    }
  });
});

describe('jornadas layers helpers', () => {
  it('keeps the layers of the site unchanged (the Area is presentation only)', () => {
    expect(SITE_LAYERS).toContain('journeys');
    expect(SITE_LAYERS).toContain('certifications');
  });
});

describe('Jornadas cards (spec palco-nas-paginas, Requirement 4)', () => {
  const ctx = ctxOf('pt-BR');
  const html = String(renderJourneys(ctx));

  it('keeps the island hooks on every item', () => {
    const total = ['jornada', 'competencia', 'certificacao', 'cargo'].reduce((n, t) => n + ctx.index.ofTipo(t).length, 0);
    expect(html.match(/data-jornadas-item/g)).toHaveLength(total);
  });

  it('shows journeys and competencies as cards with the steps folded', () => {
    expect(html.match(/class="variant jornada-card"/g)).toHaveLength(ctx.index.ofTipo('jornada').length + ctx.index.ofTipo('competencia').length);
    expect(html).toContain('<details class="jornada-mais"><summary>');
  });
});

describe('Cargos (spec cargos-e-carreira, R1 to R3)', () => {
  const ctx = ctxOf('pt-BR');
  const area = String(renderJourneys(ctx));

  it('lists the 85 cargos grouped by track, with the level range and the unverified marker', () => {
    expect(ctx.index.ofTipo('cargo')).toHaveLength(85);
    expect(area).toContain('data-jornadas-secao="cargos" data-jornadas-total="85"');
    expect(area).toContain(`<h3>${ctx.t('cargo.trilha.qualidade')} <span class="count">`);
    // Ordered by the first level on the kit scale: the intern opens the engineering track.
    const eng = area.slice(area.indexOf(ctx.t('cargo.trilha.engenharia')));
    expect(eng.indexOf('estagiario_de_engenharia')).toBeLessThan(eng.indexOf('staff_engineer'));
    expect(area).toMatch(/data-trilha="engenharia"[^>]*>.*?engenheiro_mobile.*?<span class="badge">/s);
  });

  it('renders a cargo page with roles, levels, scope and sources, and never cites a company in the cargo text', () => {
    const page = ctx.index.byId.get('staff_engineer')!;
    const nota = NOTAS_JOURNEYS.cargo;
    const corpo = String(nota.corpo?.(ctx, page, nota.campos));
    expect(corpo).toContain(ctx.t('cargo.escopo.varios_times'));
    expect(corpo).toContain(ctx.t('cargo.competencia.avancado'));
    expect(corpo).toContain('href="https://staffeng.com/guides/staff-archetypes/"');
    for (const c of ctx.index.ofTipo('cargo')) {
      const d = c.entity.data;
      const texto = [d.nome, d.descricao, ...((d.niveis as Array<{ descricao: string }>) ?? []).map((n) => n.descricao)].join(' ');
      expect(texto, c.id).not.toMatch(/GitLab|Dropbox|Etsy|Monzo|Nubank|Spotify|CircleCI|Kovi|StaffEng|Google|Amazon|Meta\b/);
    }
  });

  it('points every role of a cargo to an existing role', () => {
    for (const c of ctx.index.ofTipo('cargo'))
      for (const w of c.entity.data.papeis as string[]) {
        const id = w.slice(2).split('|')[0];
        expect(ctx.index.byId.get(id)?.tipo, `${c.id} -> ${id}`).toBe('papel');
      }
  });
});

describe('Empresas que publicam o cargo (spec cargos-e-carreira, R4)', () => {
  const ctx = ctxOf('pt-BR');

  it('shows the companies on the cargo page through the inbound links, never in the cargo itself', () => {
    const quem = ctx.index.inbound('staff_engineer').map((i) => i.page.id);
    expect(quem).toEqual(expect.arrayContaining(['gitlab_inc', 'dropbox_inc', 'etsy_inc', 'monzo_bank', 'nubank']));
    for (const c of ctx.index.ofTipo('cargo')) expect(JSON.stringify(c.entity.data), c.id).not.toMatch(/_inc\b|monzo_bank|nubank|\bkovi\b/);
  });

  it('gives every company entry a primary source with a date, and only companies point to cargos', () => {
    for (const e of ctx.index.ofTipo('empresa')) {
      const cargos = (e.entity.data.cargos as Array<{ cargo: string; fonte: string; acesso: string }> | undefined) ?? [];
      for (const c of cargos) {
        expect(ctx.index.byId.get(c.cargo.slice(2).split('|')[0])?.tipo, `${e.id} -> ${c.cargo}`).toBe('cargo');
        expect(c.fonte, e.id).toMatch(/^https:\/\//);
        expect(c.acesso, e.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      }
    }
    expect(
      ctx.index
        .ofTipo('empresa')
        .filter((e) => Array.isArray(e.entity.data.cargos))
        .map((e) => e.id)
        .sort(),
    ).toEqual(['circleci_inc', 'dropbox_inc', 'etsy_inc', 'gitlab_inc', 'kovi', 'monzo_bank', 'nubank']);
  });
});
