// SPDX-License-Identifier: MIT
// Listing pages: home, layer hubs, sections, licenses hub and the Area Jornadas_e_Competencias. Static lists, search is handled by Pagefind.
import type { Page, SiteLayer } from '@lib/content/site';
import { type Ctx, UNVERIFIED, anchor, cardList, cardText, dl, esc, groupBy, inline, label, linkList, section, table, val } from './util';
import { normalizarTexto } from '@lib/facets/filtrar';
import { AREA_DE_CAMADA, LAYER_PAGES, LICENSES_SLUG } from './routes';
import { licenseNotice } from './entity';
import { GRUPOS } from '@lib/ecossistema/camadas';
import { messages } from '../i18n';
import { chipsDeDemanda, renderArea } from './areas';

/** Sections of a layer: the sub folders that hold entities, in a stable order. */
export function sectionsOf(ctx: Ctx, layer: SiteLayer): Array<{ dir: string; key: string; pages: Page[] }> {
  const pages = ctx.index.ofLayer(layer);
  const byDir = new Map<string, Page[]>();
  for (const p of pages) {
    const parts = p.route.split('/');
    const dir = parts.length > 2 ? parts.slice(0, -1).join('/') : layer;
    (byDir.get(dir) ?? byDir.set(dir, []).get(dir)!).push(p);
  }
  return [...byDir.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([dir, list]) => ({ dir, key: dir === layer ? 'root' : dir.slice(layer.length + 1).replace(/\//g, '.'), pages: list }));
}

function sectionTitle(ctx: Ctx, layer: string, key: string): string {
  const k = `section.${layer}.${key}`;
  return ctx.t.has(k) ? ctx.t(k) : key;
}

function groupKey(ctx: Ctx, p: Page): string {
  const d = p.entity.data;
  switch (p.tipo) {
    case 'algoritmo':
      return String(d.area ?? '');
    case 'categoria':
      return String(d.grupo ?? '');
    case 'guia-pratico':
      return String(d.grupo ?? '');
    case 'certificacao':
      return String(d.emissor ?? '');
    case 'padrao':
      return String(d.familia ?? '');
    case 'estrutura-de-dados':
      return String(d.familia ?? '');
    case 'stack':
      return String(d.dominio ?? '');
    case 'modelo':
      return String(d.familia ?? '');
    default:
      return '';
  }
}

function groupedList(ctx: Ctx, pages: Page[]): string {
  const groups = groupBy(pages, (p) => groupKey(ctx, p), ctx.locale);
  if (groups.length <= 1) return cardList(ctx, pages);
  return groups
    .map(
      ([g, list]) =>
        `<h3 id="g-${esc(g.toLowerCase().replace(/[^a-z0-9]+/g, '-'))}">${esc(ctx.t.has(`area.${g}`) ? ctx.t(`area.${g}`) : g || '-')} <span class="count">${list.length}</span></h3>${cardList(ctx, list)}`,
    )
    .join('');
}

/** Maps index (spec palco-nas-paginas, Requirement 2): every hub, grouped by the layer it maps, in `ordem`. */
function renderMapas(ctx: Ctx): string {
  const hubs = ctx.index.ofTipo('hub').sort((a, b) => Number(a.entity.data.ordem ?? 0) - Number(b.entity.data.ordem ?? 0));
  const porCamada = new Map<string, Page[]>();
  for (const h of hubs) {
    const camada = String(h.entity.data.camada ?? '');
    (porCamada.get(camada) ?? porCamada.set(camada, []).get(camada)!).push(h);
  }
  const grupos = [...porCamada].map(
    ([camada, lista]) =>
      `<h3>${esc(ctx.t.has(`layer.${camada}`) ? ctx.t(`layer.${camada}`) : camada || '-')} <span class="count">${lista.length}</span></h3>` +
      `<ul class="cards">${lista.map((h) => `<li class="card-link">${anchor(ctx, h)}${cardText(h)}</li>`).join('')}</ul>`,
  );
  return (
    `<header class="entity-head"><p class="eyebrow">${esc(ctx.t('layer.label'))}</p><h1>${esc(ctx.t('s.maps'))}</h1><p class="lede">${esc(ctx.t('layerdesc.hubs'))}</p></header>` +
    buscaDaLista(ctx) +
    grupos.join('')
  );
}

export function renderLayer(ctx: Ctx, layer: SiteLayer): string {
  if (layer === 'hubs') return renderMapas(ctx);
  const secs = sectionsOf(ctx, layer);
  const hubs = ctx.index
    .ofTipo('hub')
    .filter((h) => h.entity.data.camada === layer)
    .sort((a, b) => Number(a.entity.data.ordem ?? 0) - Number(b.entity.data.ordem ?? 0));
  const direct = secs.find((s) => s.dir === layer);
  const sectionLinks = secs.filter((s) => s.dir !== layer);
  const cards = sectionLinks
    .map(
      (s) =>
        `<li><a href="${esc(ctx.href(s.dir))}">${esc(sectionTitle(ctx, layer, s.key))}</a><span class="muted">${esc(ctx.t('count.items', { n: s.pages.length }))}</span></li>`,
    )
    .join('');
  return (
    `<header class="entity-head"><p class="eyebrow">${esc(ctx.t('layer.label'))}</p><h1>${esc(ctx.t(`layer.${layer}`))}</h1><p class="lede">${esc(ctx.t(`layerdesc.${layer}`))}</p></header>` +
    buscaDaLista(ctx) +
    (sectionLinks.length ? section(ctx.t('s.sections'), `<ul class="cards">${cards}</ul>`) : '') +
    (direct ? section(ctx.t('s.all'), groupedList(ctx, direct.pages)) : '') +
    (layer === 'fundamentals'
      ? section(
          ctx.t('layer.licenses'),
          `<ul class="cards"><li><a href="${esc(ctx.href(LICENSES_SLUG))}">${esc(ctx.t('licenses.title'))}</a><span class="muted">${esc(ctx.t('licenses.lede'))}</span></li></ul>`,
        )
      : '') +
    (hubs.length ? section(ctx.t('s.maps'), `<ul class="links">${hubs.map((h) => `<li>${anchor(ctx, h)}</li>`).join('')}</ul>`) : '')
  );
}

export function renderSection(ctx: Ctx, layer: SiteLayer, dir: string): string {
  const pages = ctx.index.ofLayer(layer).filter((p) => p.route.split('/').slice(0, -1).join('/') === dir);
  const key = dir.slice(layer.length + 1).replace(/\//g, '.');
  return (
    `<header class="entity-head"><p class="eyebrow"><a href="${esc(ctx.href(layer))}">${esc(ctx.t(`layer.${layer}`))}</a></p><h1>${esc(sectionTitle(ctx, layer, key))}</h1>` +
    `<p class="lede">${esc(ctx.t('count.items', { n: pages.length }))}</p>${abrirNoCatalogo(ctx, layer, pages)}</header>` +
    buscaDaLista(ctx) +
    groupedList(ctx, pages)
  );
}

/** Local filter of a listing (spec palco-nas-paginas, Requirement 1.4): hidden until the script in Base.astro runs. */
export function buscaDaLista(ctx: Ctx): string {
  return `<search class="lista-busca" data-lista-busca hidden><input type="search" aria-label="${esc(ctx.t('lista.busca'))}" placeholder="${esc(ctx.t('lista.busca'))}"><p class="muted" data-lista-vazia hidden>${esc(ctx.t('lista.vazia'))}</p></search>`;
}

/** "Abrir no Catálogo" when every page of the listing has one tipo the Catalogo filters (Requirement 1.5). */
function abrirNoCatalogo(ctx: Ctx, layer: SiteLayer, pages: Page[]): string {
  const tipos = new Set(pages.map((p) => p.tipo));
  if (tipos.size !== 1 || AREA_DE_CAMADA[layer] !== 'catalog') return '';
  return `<p><a class="glass-btn" href="${esc(ctx.href('catalog'))}#tipo=${encodeURIComponent([...tipos][0])}">${esc(ctx.t('lista.abrirNoCatalogo'))}</a></p>`;
}

export function renderLicenses(ctx: Ctx): string {
  const pages = ctx.index.ofTipo('licenca');
  const guide = ctx.index.byId.get('guia_de_escolha_de_licenca');
  const rows = pages
    .sort((a, b) => a.nome.localeCompare(b.nome, ctx.locale))
    .map((p) => [
      anchor(ctx, p),
      esc(String(p.entity.data.spdx ?? '')),
      esc(String(p.entity.data.tipoLicenca ?? '')),
      esc(val(ctx, p.entity.data.aprovacaoOSI) || String(p.entity.data.aprovacaoOSI ?? '')),
    ]);
  return (
    `<header class="entity-head"><p class="eyebrow"><a href="${esc(ctx.href('fundamentals'))}">${esc(ctx.t('layer.fundamentals'))}</a></p><h1>${esc(ctx.t('licenses.title'))}</h1><p class="lede">${esc(ctx.t('licenses.lede'))}</p></header>` +
    licenseNotice(ctx) +
    (guide ? `<section class="block"><h2>${esc(ctx.t('licenses.guide'))}</h2><p>${anchor(ctx, guide)}</p></section>` : '') +
    `<section class="block"><h2>${esc(ctx.t('licenses.thisKit'))}</h2><p>${esc(ctx.t('footer.license'))}</p></section>` +
    section(
      ctx.t('licenses.list'),
      rows.length ? table([ctx.t('col.name'), 'SPDX', ctx.t('col.licenseType'), 'OSI'], rows) : `<p class="muted">${esc(ctx.t('licenses.empty'))}</p>`,
    )
  );
}

type Autoavaliacao = Array<{ nome: string; itens: string[] }>;
type RegraInvestimento = Array<{ camada: string; regra: string }>;

/**
 * New UI strings of the Area Jornadas_e_Competencias. The `jornadas.*` keys are not in site/src/i18n yet (they are
 * listed for the i18n task): until they land there this helper falls back to the pt-BR/en text, and `t.has` picks the
 * real key the moment it exists, in both locales.
 */
function tx(ctx: Ctx, chave: string, ptBr: string, en: string): string {
  return ctx.t.has(chave) ? ctx.t(chave) : ctx.locale === 'en' ? en : ptBr;
}

/**
 * Searchable text of an item of the Area (Requirement 12.5): nome, descricao and the fields that describe the tipo
 * (aliases and oQueComprova/paraQuem of a certification, etapas of a jornada, itens/estudo of a competency). Normalized
 * (case- and accent-insensitive, the same rule of the Catalogo busca) so the island only needs `includes`.
 */
function textoDeBusca(d: Record<string, unknown>): string {
  const partes: string[] = [String(d.nome ?? ''), String(d.descricao ?? '')];
  for (const a of Array.isArray(d.aliases) ? (d.aliases as unknown[]) : []) partes.push(String(a));
  for (const e of Array.isArray(d.etapas) ? (d.etapas as Array<Record<string, unknown>>) : []) partes.push(String(e.titulo ?? ''), String(e.descricao ?? ''));
  for (const i of Array.isArray(d.itens) ? (d.itens as Array<Record<string, unknown>>) : []) partes.push(String(i.nome ?? ''), String(i.detalhe ?? ''));
  for (const k of ['estudo', 'oQueComprova', 'paraQuem']) if (d[k]) partes.push(String(d[k]));
  return normalizarTexto(partes.join('\n'));
}

/**
 * A volatile datum with its Fonte_e_Data (Requirements 14.1, 14.2): the value plus "Verificado em <data>" when the
 * content verified it, the Marcador_Nao_Verificado when the content says `não verificado`, and the value untouched
 * when it already carries its own "não verificado (consulta em ...)" note.
 */
function dadoComFonte(ctx: Ctx, valor: unknown, dataVerificacao: unknown, chave: string): string {
  const bruto = valor === null || valor === undefined ? '' : String(valor).trim();
  const marcador = normalizarTexto(bruto) === normalizarTexto(UNVERIFIED);
  if (!bruto || marcador) return `<span class="badge">${esc(ctx.t('unverified'))}</span>`;
  const auto = normalizarTexto(bruto).includes(normalizarTexto(UNVERIFIED));
  const corpo = chave === 'custoUSD' ? val(ctx, valor, chave) : inline(ctx, bruto);
  const data = auto || !dataVerificacao ? '' : ` <span class="muted">· ${esc(ctx.t('f.dataVerificacao'))}: ${esc(String(dataVerificacao))}</span>`;
  return corpo + data;
}

/** Jornadas e competências que citam a certificação: the inverse relation of Requirement 12.4. */
function citadasPor(ctx: Ctx, cert: Page): Page[] {
  return ctx.index
    .inbound(cert.id)
    .map((i) => i.page)
    .filter((p) => p.tipo === 'jornada' || p.tipo === 'competencia');
}

/** A relation block of a jornada/competência, only when the content declares it (Requirements 12.2, 12.4). */
function relDaEntidade(ctx: Ctx, d: Record<string, unknown>, chave: string): string {
  const lista = linkList(ctx, d[chave]);
  return lista ? `<h4>${esc(label(ctx, chave))}</h4>${lista}` : '';
}

/**
 * Area Jornadas_e_Competencias (Requirements 12.1 to 12.8). On top of the Area header and group totals of
 * renderArea, the page lists the three groups with their totals: each jornada with its etapas in the declared order
 * (wikilinks of an etapa become links to the Pagina_Canonica), each competência with meia-vida, orientação de
 * estudo and itens, and the certifications with custo and validade each followed by its Fonte_e_Data (or the
 * Marcador_Nao_Verificado), plus the inverse relation: the jornadas/competências that cite the certification, or
 * the "sem jornada" marker when none does. The static lists are the no-JavaScript fallback; the island
 * `data-island="jornadas"` (jornadas-app) filters them in place with the state in the URL fragment.
 */
export function renderJourneys(ctx: Ctx): string {
  const jornadas = ctx.index.ofTipo('jornada').sort((a, b) => a.nome.localeCompare(b.nome, ctx.locale));
  const competencias = ctx.index.ofTipo('competencia').sort((a, b) => a.nome.localeCompare(b.nome, ctx.locale));
  const certificacoes = ctx.index.ofTipo('certificacao').sort((a, b) => a.nome.localeCompare(b.nome, ctx.locale));
  const comp = ctx.data<{ autoavaliacao?: Autoavaliacao; regraInvestimento?: RegraInvestimento }>('competencias.json');

  const jornadaHtml = jornadas
    .map((j) => {
      const d = j.entity.data;
      const etapas = Array.isArray(d.etapas) ? (d.etapas as Array<Record<string, unknown>>) : [];
      const passos = etapas
        .map(
          (e) =>
            `<li><strong>${esc(e.titulo)}</strong>${e.descricao ? `<p>${inline(ctx, String(e.descricao))}</p>` : ''}${
              Array.isArray(e.itens) && e.itens.length ? linkList(ctx, e.itens) : ''
            }</li>`,
        )
        .join('');
      return (
        `<article class="variant jornada-card" data-jornadas-item data-tipo="jornada" data-q="${esc(textoDeBusca(d))}">` +
        `<h3>${anchor(ctx, j)}</h3>` +
        (d.descricao ? `<p>${inline(ctx, String(d.descricao))}</p>` : '') +
        (d.perfil ? `<p class="muted">${esc(label(ctx, 'perfil'))}: ${esc(String(d.perfil))}</p>` : '') +
        (passos
          ? `<details class="jornada-mais"><summary>${esc(label(ctx, 'etapas'))} <span class="count">${etapas.length}</span></summary><ol class="steps">${passos}</ol></details>`
          : '') +
        relDaEntidade(ctx, d, 'certificacoes') +
        relDaEntidade(ctx, d, 'competencias') +
        `</article>`
      );
    })
    .join('');

  const competenciaHtml = competencias
    .map((c) => {
      const d = c.entity.data;
      const itens = Array.isArray(d.itens) ? (d.itens as Array<Record<string, string>>) : [];
      return (
        `<article class="variant jornada-card" data-jornadas-item data-tipo="competencia" data-area="${esc(String(d.area ?? ''))}" data-q="${esc(textoDeBusca(d))}">` +
        `<h3>${anchor(ctx, c)}</h3>` +
        (d.descricao ? `<p>${inline(ctx, String(d.descricao))}</p>` : '') +
        dl([
          [label(ctx, 'area'), esc(String(d.area ?? ''))],
          [label(ctx, 'meiaVida'), esc(String(d.meiaVida ?? ''))],
          [label(ctx, 'estudo'), d.estudo ? inline(ctx, String(d.estudo)) : ''],
        ]) +
        (itens.length
          ? `<details class="jornada-mais"><summary>${esc(label(ctx, 'itens'))} <span class="count">${itens.length}</span></summary><ul class="links">${itens.map((i) => `<li><strong>${esc(i.nome)}</strong>${i.detalhe ? `: ${esc(i.detalhe)}` : ''}</li>`).join('')}</ul></details>`
          : '') +
        relDaEntidade(ctx, d, 'habilidades') +
        relDaEntidade(ctx, d, 'certificacoes') +
        `</article>`
      );
    })
    .join('');

  const citadas = new Map(certificacoes.map((c) => [c.id, citadasPor(ctx, c)]));
  // Today no journey or competency cites a certification (the explicit relation fields are a future specification):
  // the page says so instead of inventing links, and the note disappears on its own when the content declares them.
  const semRelacoes = certificacoes.every((c) => (citadas.get(c.id) ?? []).length === 0);
  const notaPendencia = semRelacoes
    ? `<p class="muted">${esc(
        tx(
          ctx,
          'jornadas.relFuturas',
          'Nenhuma certificação é citada por uma jornada ou competência hoje: as ligações explícitas entre elas ainda não foram declaradas no conteúdo (relação futura), por isso todas aparecem com o marcador abaixo.',
          'No certification is cited by a journey or competency today: the explicit links between them are not declared in the content yet (future relation), so all of them show the marker below.',
        ),
      )}</p>`
    : '';
  const certHtml = certificacoes
    .map((c) => {
      const d = c.entity.data;
      const quem = citadas.get(c.id) ?? [];
      const status = String(d.status ?? '');
      return (
        `<li data-jornadas-item data-tipo="certificacao" data-emissor="${esc(String(d.emissor ?? ''))}" data-q="${esc(textoDeBusca(d))}">` +
        anchor(ctx, c) +
        (d.area ? `<span class="badge">${esc(String(d.area))}</span>` : '') +
        (status ? `<span class="badge${status === 'ativa' ? '' : ' badge-strong'}">${esc(status)}</span>` : '') +
        (d.emissor ? `<span class="muted">${esc(String(d.emissor))}</span>` : '') +
        `<span class="muted">${esc(label(ctx, 'custoUSD'))}: ${dadoComFonte(ctx, d.custoUSD, d.dataVerificacao, 'custoUSD')}</span>` +
        `<span class="muted">${esc(label(ctx, 'validade'))}: ${dadoComFonte(ctx, d.validade, d.dataVerificacao, 'validade')}</span>` +
        (quem.length
          ? `<span class="muted">${esc(tx(ctx, 'jornadas.citadaPor', 'Citada por', 'Cited by'))}: ${quem.map((p) => anchor(ctx, p)).join(', ')}</span>`
          : `<span class="badge">${esc(tx(ctx, 'jornadas.semJornada', 'sem jornada', 'no journey'))}</span>`) +
        `</li>`
      );
    })
    .join('');

  const secao = (id: string, titulo: string, total: number, corpo: string): string =>
    `<section class="block" id="jc-${esc(id)}" data-jornadas-secao="${esc(id)}" data-jornadas-total="${total}">` +
    `<h2>${esc(titulo)} <span class="count" data-jornadas-count>${esc(ctx.t('count.items', { n: total }))}</span></h2>${corpo}</section>`;

  // Mount point of the Filtros island (Requirements 12.5, 12.6). Hidden and empty without JavaScript: the static
  // lists below are the fallback.
  const ilha = '<div data-island="jornadas" data-jornadas-root hidden></div>';

  const rules = (comp.regraInvestimento ?? []).map((r) => `<li><strong>${esc(r.camada)}</strong>: ${esc(r.regra)}</li>`).join('');
  const self = (comp.autoavaliacao ?? [])
    .map((g) => `<h3>${esc(g.nome)}</h3><ul class="checklist">${g.itens.map((i) => `<li><label><input type="checkbox"> ${esc(i)}</label></li>`).join('')}</ul>`)
    .join('');
  return renderArea(ctx, 'journeys', {
    inline: false,
    extra:
      ilha +
      secao('jornadas', ctx.t('s.journeys'), jornadas.length, `<div class="jornadas-grade">${jornadaHtml}</div>`) +
      secao('competencias', ctx.t('s.competencies'), competencias.length, `<div class="jornadas-grade">${competenciaHtml}</div>`) +
      secao('certificacoes', label(ctx, 'certificacoes'), certificacoes.length, `${notaPendencia}<ul class="cards jornadas-certs">${certHtml}</ul>`) +
      section(ctx.t('s.investmentRule'), rules ? `<ul class="links">${rules}</ul>` : '') +
      section(ctx.t('s.selfAssessment'), self),
  });
}

export function renderHome(ctx: Ctx): string {
  const t = ctx.t;
  const other = ctx.locale === 'pt-BR' ? 'en' : 'pt-BR';
  const demandaLinks = chipsDeDemanda(ctx);
  // Chips of the scenes (spec home-cenas-e-mapas): the pointer or the focus on a chip draws its icon in particles and shows its
  // caption; the click follows the link. Without JavaScript they are plain links.
  const svg = (d: string) =>
    `<svg class="chip-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="${d}"/></svg>`;
  const ICONE: Record<string, string> = {
    fluxos: 'M6 3v12 M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M18 9a9 9 0 0 1-9 9',
    artefatos: 'M12 3l8 4.5v9L12 21l-8-4.5v-9z M12 12l8-4.5 M12 12v9 M12 12L4 7.5',
    catalogo: 'M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z',
    fundamentos: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z M4 19V5',
    aprendizado: 'M12 14a5 5 0 1 0 0-10 5 5 0 0 0 0 10z M8.5 13.5L7 21l5-3 5 3-1.5-7.5',
    jornada: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15 M15 6v15',
    competencia: 'M5 8h14v10H5z M12 4v4 M9 13h.01 M15 13h.01 M3 12v3 M21 12v3',
    certificacao: 'M12 14a5 5 0 1 0 0-10 5 5 0 0 0 0 10z M8.5 13.5L7 21l5-3 5 3-1.5-7.5',
    tresD: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M3 12h18 M12 3a14 14 0 0 1 0 18 M12 3a14 14 0 0 0 0 18',
    estante: 'M4 4h16v4H4z M4 10h16v4H4z M4 16h16v4H4z',
    cerebro:
      'M11 4.5a3 3 0 0 0-5 1.5 3 3 0 0 0-2.5 4 3.2 3.2 0 0 0 0 4.5A3 3 0 0 0 6 19a3 3 0 0 0 5 .5z M13 4.5a3 3 0 0 1 5 1.5 3 3 0 0 1 2.5 4 3.2 3.2 0 0 1 0 4.5A3 3 0 0 1 18 19a3 3 0 0 1-5 .5z M7.5 9.5c1 .2 2 1 2.3 2.2 M16.5 9.5c-1 .2-2 1-2.3 2.2 M7 15c1-.4 2.2 0 2.8 1 M17 15c-1-.4-2.2 0-2.8 1',
    mapa: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15 M15 6v15',
  };
  const COR: Record<string, string> = {
    fluxos: '#56B4E9',
    artefatos: '#E69F00',
    catalogo: '#009E73',
    fundamentos: '#F0E442',
    aprendizado: '#CC79A7',
    jornada: '#CC79A7',
    competencia: '#56B4E9',
    certificacao: '#E69F00',
    tresD: '#7aa8ff',
  };
  const chip = (href: string, icone: string, cor: string, nome: string, legenda: string, extra = '') =>
    `<li><a href="${esc(href)}" data-chip data-nome="${esc(nome)}" data-legenda="${esc(legenda)}" data-cor="${cor}"${extra}>${svg(icone)}<span>${esc(nome)}</span></a></li>`;
  const LISTA_GRUPO: Record<string, string> = { fluxos: 'flows', artefatos: 'flows', catalogo: 'tools', fundamentos: 'fundamentals', aprendizado: 'journeys' };
  const grupos =
    GRUPOS.filter((g) => g !== 'hubs')
      .map((g) => chip(ctx.href(LISTA_GRUPO[g]), ICONE[g], COR[g], t(`eco.group.${g}`), t(`home.catalog.cap.${g}`), ` data-grupo="${g}"`))
      .join('') + chip(ctx.href('ecossistema'), ICONE.tresD, COR.tresD, t('home.view3d'), t('home.catalog.cap.3d'), ' data-acao="3d"');
  const tiposJornada = (
    [
      ['jornada', 'journeys', 'home.chip.jornada'],
      ['competencia', 'journeys', 'home.chip.competencia'],
      ['certificacao', 'certifications', 'home.chip.certificacao'],
    ] as const
  )
    .map(([tipo, lista, rotulo]) => chip(ctx.href(lista), ICONE[tipo], COR[tipo], t(rotulo), t(`home.journeys.cap.${tipo}`), ` data-tipo-home="${tipo}"`))
    .join('');
  // Maps of the kit (Requirement 5): the destination is a map note when there is one, else the listing of the type.
  const MAPAS: Array<[string, string, string, string]> = [
    ['modelos', 'ai/models', '#56B4E9', 'M9 3v2 M15 3v2 M9 19v2 M15 19v2 M3 9h2 M3 15h2 M19 9h2 M19 15h2 M6 5h12v14H6z M10 10h4v4h-4z'],
    ['tecnicas', 'fundamentals/techniques', '#009E73', ICONE.catalogo],
    ['padroes', 'hubs/hub_patterns', '#F0E442', 'M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z'],
    ['skills', 'ai/skills', '#CC79A7', 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z'],
    ['casosDeUso', 'ai/use-cases', '#E69F00', 'M9 18h6 M10 21h4 M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z'],
    ['ferramentasIa', 'hubs/hub_ai_tools', '#7aa8ff', 'M12 2v4 M5 8h14v11H5z M9 13h.01 M15 13h.01 M9 17h6'],
    ['ferramentas', 'hubs/hub_tools', '#56B4E9', 'M4 5h16v14H4z M7 9l3 3-3 3 M13 15h4'],
    ['stacks', 'hubs/hub_stacks', '#009E73', 'M12 3l9 5-9 5-9-5z M3 13l9 5 9-5 M3 17.5l9 5 9-5'],
    ['certificacoes', 'hubs/hub_certifications', '#E69F00', ICONE.certificacao],
    ['seguranca', 'hubs/hub_seguranca', '#D55E00', 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z M9 12l2 2 4-4'],
    ['algoritmos', 'hubs/hub_fundamentals', '#D55E00', 'M6 4h4v6H6z M14 14h4v6h-4z M16 4v10 M8 10v10'],
  ];
  const mapas = MAPAS.filter(([, rota]) => ctx.index.byRoute.has(rota) || ctx.index.pages.some((p) => p.route.startsWith(`${rota}/`)))
    .map(([id, rota, cor, icone]) => chip(ctx.href(rota), icone, cor, t(`home.maps.${id}`), t(`home.maps.cap.${id}`), ` data-mapa="${id}"`))
    .join('');
  const legenda = '<div class="flow-legenda" aria-live="polite" hidden><p class="flow-nome"></p><p class="flow-desc"></p></div>';
  const cena = (id: string, faixa: string, corpo: string, extra = '', atributos = '') =>
    `<section id="cena-${id}" class="cena" data-cena="${id}" style="--faixa:${faixa}" aria-labelledby="titulo-${id}"${atributos}><div class="cena-fixa"><div class="cena-texto">${corpo}</div>${extra}</div></section>`;
  const indicador = ['apresentacao', 'fluxos', 'catalogo', 'jornadas']
    .map(
      (id, i) =>
        `<li><a href="#cena-${id}" data-cena-link="${id}"${i === 0 ? ' aria-current="true"' : ''}><span class="sr-only">${esc(t(`home.scene.${id}`))}</span></a></li>`,
    )
    .join('');
  return (
    `<div class="home" data-home data-base="${esc(ctx.base)}" id="topo">` +
    `<script type="application/json" id="home-i18n">${JSON.stringify(Object.fromEntries(Object.entries(messages[ctx.locale]).filter(([k]) => k.startsWith('tipo.')))).replace(/</g, '\\u003c')}</script>` +
    `<nav class="home-lang" aria-label="${esc(t('lang.label'))}"><a href="${esc(ctx.href(''))}" lang="${ctx.locale}" aria-current="true">${ctx.locale === 'pt-BR' ? 'PT' : 'EN'}</a><a href="${esc(`${ctx.base}/${other}/`)}" lang="${other}" hreflang="${other}" aria-label="${esc(t(`lang.switchTo.${other}`))}">${other === 'pt-BR' ? 'PT' : 'EN'}</a></nav>` +
    `<a class="pular" href="#fim">${esc(t('home.skip.visible'))}</a>` +
    `<nav class="indicador" aria-label="${esc(t('home.scenes'))}"><ol>${indicador}</ol></nav>` +
    cena(
      'apresentacao',
      '230vh',
      `<p class="eyebrow">${esc(t('site.tagline'))}</p>` +
        `<h1 class="hero-title" id="titulo-apresentacao" data-hero-title><span class="hero-title-text">${esc(t('site.title'))}</span></h1>` +
        `<p class="lede">${esc(t('home.lede'))}</p>` +
        `<div class="hero-actions"><form class="search-box hero-search" role="search" action="${esc(ctx.href('search'))}" method="get"><label class="sr-only" for="hero-q">${esc(t('search.label'))}</label>` +
        `<input id="hero-q" type="search" name="q" placeholder="${esc(t('search.placeholder'))}" autocomplete="off"><button type="submit">${esc(t('search.button'))}</button></form>` +
        `<a class="glass-btn" href="${esc(ctx.href('ecossistema'))}">${esc(t('home.ecosystem'))}</a></div>`,
    ) +
    cena(
      'fluxos',
      '340vh',
      `<p class="eyebrow">${esc(t('home.flows.eyebrow'))}</p><h2 id="titulo-fluxos">${esc(t('home.flows.title'))}</h2><p class="lede">${esc(t('home.flows.lede'))}</p>` +
        `<ul class="home-chips" role="list" aria-label="${esc(t('home.flows.select'))}">${demandaLinks}</ul>`,
      legenda,
      ` data-icone-inicial="${esc(ICONE.fluxos)}" data-cor-inicial="#7aa8ff"`,
    ) +
    cena(
      'catalogo',
      '300vh',
      `<p class="eyebrow">${esc(t('home.scene.catalogo'))}</p><h2 id="titulo-catalogo">${esc(t('home.catalog.title'))}</h2><p class="lede">${esc(t('home.catalog.lede'))}</p>` +
        `<ul class="home-chips home-grupos" role="list" aria-label="${esc(t('home.catalog.groups'))}">${grupos}</ul>`,
      legenda,
      ` data-icone-inicial="${esc(ICONE.estante)}" data-cor-inicial="#7fded0"`,
    ) +
    cena(
      'jornadas',
      '300vh',
      `<p class="eyebrow">${esc(t('home.journeys.eyebrow'))}</p><h2 id="titulo-jornadas">${esc(t('home.journeys.title'))}</h2><p class="lede">${esc(t('home.journeys.lede'))}</p>` +
        `<ul class="home-chips home-tipos" role="list" aria-label="${esc(t('home.journeys.groups'))}">${tiposJornada}</ul>`,
      legenda,
      ` data-icone-inicial="${esc(ICONE.cerebro)}" data-cor-inicial="#a39cff"`,
    ) +
    `<section id="fim" class="home-fim" aria-labelledby="titulo-fim" data-icone-inicial="${esc(ICONE.mapa)}" data-cor-inicial="#7aa8ff"><h2 id="titulo-fim">${esc(t('home.maps.title'))}</h2>` +
    `<p class="lede">${esc(t('home.maps.lede'))}</p><ul class="home-chips home-mapas" role="list" aria-label="${esc(t('home.maps.title'))}">${mapas}</ul>` +
    `<p class="home-links"><a class="glass-btn" href="${esc(ctx.href('hubs'))}">${esc(t('home.maps.all'))}</a></p>${legenda}</section>` +
    `</div>`
  );
}
