// SPDX-License-Identifier: MIT
// Page of the journeys context: journeys, competencies and certifications, filtered in place by the jornadas island.
import type { Page } from '@lib/kit';
import { normalizarTexto } from '@lib/facets/filtrar';
import { renderArea } from '../../common/render/areas';
import { type Ctx, UNVERIFIED, anchor, dl, esc, inline, label, linkList, section, val } from '../../common/render/util';

type Autoavaliacao = Array<{ nome: string; itens: string[] }>;
type RegraInvestimento = Array<{ camada: string; regra: string }>;

/**
 * New UI strings of the Area Jornadas_e_Competencias. The `jornadas.*` keys are not in site/src/common/i18n yet (they are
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
