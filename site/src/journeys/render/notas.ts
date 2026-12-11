// SPDX-License-Identifier: MIT
// Notes of the journeys tipos (journey, competency, certification). Registered in site/src/notas.ts (task 4.5).
import type { Page } from '@lib/kit';
import { type Html, html, juntar } from '../../common/render/html';
import { type Ctx, anchor, dl, inline, label, section } from '../../common/render/util';
import { type Campos, type NotasPorTipo, facts, linkList, relations } from '../../common/render/entity';
import { ancoraDoNivel, jornadasQueLevam, linkDoPasso, listaDePassos, rotaDaTrilha } from './carreira';

const CAMPOS: Record<string, Campos> = {
  certificacao: {
    facts: [
      'emissor',
      'emissorEmpresa',
      'area',
      'nivel',
      'formato',
      'custoUSD',
      'validade',
      'renovacao',
      'preRequisitos',
      'oQueComprova',
      'paraQuem',
      'website',
      'status',
      'dataVerificacao',
      'observacoes',
    ],
    rels: ['ferramentas', 'categorias', 'habilidadesRelacionadas'],
  },
  jornada: { facts: ['perfil'], rels: ['certificacoes', 'competencias'] },
  competencia: { facts: ['area', 'meiaVida', 'estudo'], rels: ['habilidades', 'certificacoes'] },
  cargo: { facts: [], rels: ['papeis'] },
  etapa_de_selecao: { facts: [], rels: [] },
  ia_no_papel: { facts: [], rels: [] },
};

function certificacao(ctx: Ctx, page: Page): Html {
  const d = page.entity.data;
  return html`${facts(ctx, d, CAMPOS.certificacao.facts)}${relations(ctx, d, CAMPOS.certificacao.rels)}`;
}

function jornada(ctx: Ctx, page: Page): Html {
  const d = page.entity.data;
  const etapas = Array.isArray(d.etapas) ? (d.etapas as Array<Record<string, unknown>>) : [];
  const passos = etapas.map(
    (e) =>
      html`<li><strong>${String(e.titulo)}</strong>${e.descricao ? html`<p>${inline(ctx, String(e.descricao))}</p>` : null}${
        Array.isArray(e.itens) && e.itens.length > 0 && linkList(ctx, e.itens)
      }</li>`,
  );
  const destino = d.cargoDestino as { cargo: string; nivel?: string } | undefined;
  const fatoDestino = destino ? dl([[label(ctx, 'cargoDestino'), linkDoPasso(ctx, destino)]]) : html``;
  return html`${facts(ctx, d, CAMPOS.jornada.facts)}${fatoDestino}${section(label(ctx, 'etapas'), passos.length ? html`<ol class="steps">${passos}</ol>` : html``)}${relations(ctx, d, CAMPOS.jornada.rels)}`;
}

function competencia(ctx: Ctx, page: Page): Html {
  const d = page.entity.data;
  const itens = Array.isArray(d.itens) ? (d.itens as Array<Record<string, string>>) : [];
  const niveis = Array.isArray(d.niveis) ? (d.niveis as Array<Record<string, unknown>>) : [];
  return html`${facts(ctx, d, CAMPOS.competencia.facts)}${section(
    label(ctx, 'itens'),
    itens.length
      ? html`<ul class="links">${itens.map((i) => html`<li><strong>${String(i.nome)}</strong>${i.detalhe && html`: ${i.detalhe}`}</li>`)}</ul>`
      : html``,
  )}${section(
    label(ctx, 'niveis'),
    niveis.length ? html`<ul class="links">${niveis.map((n) => html`<li><strong>${String(n.nivel)}</strong>: ${String(n.descricao)}</li>`)}</ul>` : html``,
  )}${relations(ctx, d, CAMPOS.competencia.rels)}`;
}

/** Label of an enum value of a cargo (trilha, nivel, escopo), falling back to the raw value. */
function rotuloDeCargo(ctx: Ctx, grupo: string, valor: unknown): string {
  const chave = `cargo.${grupo}.${String(valor)}`;
  return ctx.t.has(chave) ? ctx.t(chave) : String(valor);
}

/**
 * Page of a cargo (spec cargos-e-carreira, R1 to R3): market names, track, official occupation code, the roles it plays,
 * the levels with their scope, expected competency and extra roles, and the primary sources. Companies that publish the
 * title point here from their own note and show up in "Referenciado por" (R4).
 */
function cargo(ctx: Ctx, page: Page): Html {
  const d = page.entity.data;
  const nomes = Array.isArray(d.nomesDeMercado) ? (d.nomesDeMercado as string[]) : [];
  const cbo = Array.isArray(d.cbo) ? (d.cbo as string[]) : [];
  const niveis = Array.isArray(d.niveis) ? (d.niveis as Array<Record<string, unknown>>) : [];
  const refs = Array.isArray(d.referencias) ? (d.referencias as Array<Record<string, string>>) : [];
  const verificado = d.verificacao === 'verificado';
  const fatos = dl([
    [
      label(ctx, 'trilha'),
      html`<a href="${ctx.href(rotaDaTrilha(String(d.trilha)))}">${rotuloDeCargo(ctx, 'trilha', d.trilha)}</a> <span class="muted">(${ctx.t('cargo.roteiroDaTrilha')})</span>`,
    ],
    [label(ctx, 'nomesDeMercado'), html`${nomes.join(', ')}`],
    [label(ctx, 'cbo'), cbo.length ? html`${cbo.join(', ')} <span class="muted">(${ctx.t('cargo.cboNota')})</span>` : html``],
    [
      label(ctx, 'verificacao'),
      html`<span class="badge${verificado ? '' : ' badge-strong'}">${ctx.t(verificado ? 'cargo.verificado' : 'cargo.naoVerificado')}</span>`,
    ],
  ]);
  const vistos = new Set<string>();
  const linhas = niveis.map(
    (n) =>
      html`<tr${vistos.has(String(n.nivel)) || !vistos.add(String(n.nivel)) ? '' : html` id="${ancoraDoNivel(String(n.nivel))}"`}><td><strong>${rotuloDeCargo(ctx, 'nivel', n.nivel)}</strong></td><td>${rotuloDeCargo(ctx, 'escopo', n.escopo)}</td><td>${inline(ctx, String(n.descricao ?? ''))}${
        Array.isArray(n.papeis) && n.papeis.length > 0 ? html`<br><span class="muted">${ctx.t('cargo.papeisDoNivel')}:</span> ${linkList(ctx, n.papeis)}` : null
      }</td><td>${n.competenciaEsperada ? rotuloDeCargo(ctx, 'competencia', n.competenciaEsperada) : ''}</td><td>${listaDePassos(
        ctx,
        n.proximos as Array<{ cargo: string; nivel?: string }> | undefined,
      )}</td></tr>`,
  );
  const tabela = niveis.length
    ? html`<div class="table-wrap"><table class="cargo-niveis"><thead><tr><th>${label(ctx, 'nivel')}</th><th>${label(ctx, 'escopo')}</th><th>${label(ctx, 'descricao')}</th><th>${label(
        ctx,
        'competenciaEsperada',
      )}</th><th>${ctx.t('cargo.proximos')}</th></tr></thead><tbody>${linhas}</tbody></table></div>`
    : html``;
  const referencias = refs.length
    ? html`<ul class="links">${refs.map((r) => html`<li><a href="${r.url}" rel="noopener">${r.titulo}</a> <span class="muted">(${r.acesso})</span></li>`)}</ul>`
    : html``;
  const jornadas = jornadasQueLevam(ctx, page.id);
  const levam = jornadas.length
    ? html`<ul class="links">${jornadas.map((j) => {
        const nivel = (j.entity.data.cargoDestino as { nivel?: string }).nivel;
        return html`<li>${anchor(ctx, j)}${nivel ? html` <span class="muted">(${rotuloDeCargo(ctx, 'nivel', nivel)})</span>` : null}</li>`;
      })}</ul>`
    : html``;
  const extras = niveis.filter((n) => Array.isArray(n.selecao) && n.selecao.length > 0);
  const selecao = Array.isArray(d.selecao)
    ? html`${linkList(ctx, d.selecao)}${
        extras.length
          ? html`<ul class="links">${extras.map(
              (n) =>
                html`<li><span class="muted">${ctx.t('selecao.aPartirDe')} ${rotuloDeCargo(ctx, 'nivel', n.nivel)}:</span> ${juntar(
                  (n.selecao as string[]).map((w) => inline(ctx, w)),
                  ', ',
                )}</li>`,
            )}</ul>`
          : null
      }`
    : html``;
  return html`${fatos}${relations(ctx, d, CAMPOS.cargo.rels)}${section(label(ctx, 'niveis'), tabela)}${section(ctx.t('selecao.doCargo'), selecao)}${section(ctx.t('cargo.jornadasQueLevam'), levam)}${section(
    label(ctx, 'referencias'),
    referencias,
  )}`;
}

type Exemplo = { tipo: 'pergunta' | 'exercicio'; enunciado: string; oQueObservar?: string };
type Processo = { titulo: string; etapas: string[]; fonte: string; publicadoEm?: string; acesso: string };
const idDoLink = (w: string): string => w.slice(2).split(/[|#\]]/)[0];

/**
 * Page of a hiring step (spec cargos-e-carreira, R6): format, usual length, what it assesses, how to prepare, original
 * examples, the cargos where it is usual (or from which level) and the companies whose official process uses it.
 */
function etapaDeSelecao(ctx: Ctx, page: Page): Html {
  const d = page.entity.data;
  const lista = (k: string): string[] => (Array.isArray(d[k]) ? (d[k] as string[]) : []);
  const ul = (itens: string[]): Html => (itens.length ? html`<ul class="links">${itens.map((i) => html`<li>${inline(ctx, i)}</li>`)}</ul>` : html``);
  const exemplos = Array.isArray(d.exemplos) ? (d.exemplos as Exemplo[]) : [];
  const refs = Array.isArray(d.referencias) ? (d.referencias as Array<Record<string, string>>) : [];
  const verificado = d.verificacao === 'verificado';
  const fatos = dl([
    [label(ctx, 'modalidade'), html`${ctx.t(`selecao.modalidade.${String(d.modalidade)}`)}`],
    [label(ctx, 'formato'), inline(ctx, String(d.formato ?? ''))],
    [label(ctx, 'duracaoUsual'), inline(ctx, String(d.duracaoUsual ?? ''))],
    [
      label(ctx, 'verificacao'),
      html`<span class="badge${verificado ? '' : ' badge-strong'}">${ctx.t(verificado ? 'selecao.verificado' : 'selecao.naoVerificado')}</span>`,
    ],
  ]);
  const exemplosHtml = exemplos.length
    ? html`<ol class="steps">${exemplos.map(
        (e) =>
          html`<li><span class="badge">${ctx.t(`selecao.exemplo.${e.tipo}`)}</span> ${inline(ctx, e.enunciado)}${
            e.oQueObservar ? html`<p><span class="muted">${ctx.t('selecao.oQueObservar')}:</span> ${inline(ctx, e.oQueObservar)}</p>` : null
          }</li>`,
      )}</ol>`
    : html``;
  // Cargos where the step is usual, grouped by track; a level-only step shows the first level that adds it.
  const usos: Array<{ cargo: Page; nivel?: string }> = [];
  for (const c of ctx.index.ofTipo('cargo')) {
    const cd = c.entity.data;
    if (((cd.selecao as string[] | undefined) ?? []).some((w) => idDoLink(w) === page.id)) usos.push({ cargo: c });
    else {
      const n = ((cd.niveis as Array<{ nivel: string; selecao?: string[] }> | undefined) ?? []).find((x) => x.selecao?.some((w) => idDoLink(w) === page.id));
      if (n) usos.push({ cargo: c, nivel: n.nivel });
    }
  }
  const porTrilha = new Map<string, typeof usos>();
  for (const u of usos.sort((a, b) => a.cargo.nome.localeCompare(b.cargo.nome, ctx.locale))) {
    const t = String(u.cargo.entity.data.trilha);
    porTrilha.set(t, [...(porTrilha.get(t) ?? []), u]);
  }
  const cargosHtml = usos.length
    ? html`<dl class="facts">${[...porTrilha].map(
        ([t, us]) =>
          html`<dt>${rotuloDeCargo(ctx, 'trilha', t)}</dt><dd>${juntar(
            us.map(
              (u) =>
                html`${anchor(ctx, u.cargo)}${u.nivel ? html` <span class="muted">(${ctx.t('selecao.aPartirDe')} ${rotuloDeCargo(ctx, 'nivel', u.nivel)})</span>` : null}`,
            ),
            ', ',
          )}</dd>`,
      )}</dl>`
    : html``;
  const empresas = ctx.index
    .ofTipo('empresa')
    .flatMap((e) =>
      ((e.entity.data.processoSeletivo as Processo[] | undefined) ?? []).filter((p) => p.etapas.some((w) => idDoLink(w) === page.id)).map((p) => ({ e, p })),
    );
  const empresasHtml = empresas.length
    ? html`<ul class="links">${empresas.map(
        ({ e, p }) =>
          html`<li>${anchor(ctx, e)}: ${p.titulo} <span class="muted">(<a href="${p.fonte}" rel="noopener">${new URL(p.fonte).hostname}</a>${
            p.publicadoEm ? html`, ${ctx.t('selecao.publicadoEm')} ${p.publicadoEm}` : null
          }, ${ctx.t('selecao.acesso')} ${p.acesso})</span></li>`,
      )}</ul>`
    : html``;
  const referencias = refs.length
    ? html`<ul class="links">${refs.map((r) => html`<li><a href="${r.url}" rel="noopener">${r.titulo}</a> <span class="muted">(${r.acesso})</span></li>`)}</ul>`
    : html``;
  return html`${fatos}${section(label(ctx, 'oQueAvalia'), ul(lista('oQueAvalia')))}${section(label(ctx, 'comoSePreparar'), ul(lista('comoSePreparar')))}${section(
    label(ctx, 'exemplos'),
    exemplosHtml,
  )}${section(label(ctx, 'armadilhas'), ul(lista('armadilhas')))}${section(ctx.t('selecao.cargosQueUsam'), cargosHtml)}${section(
    ctx.t('selecao.empresasQuePublicam'),
    empresasHtml,
  )}${section(label(ctx, 'referencias'), referencias)}`;
}

type Leitura = {
  nivel_de_evidencia: string;
  fonte?: string;
  url?: string;
  recorte?: string;
  metodo?: string;
  fora_do_brasil?: boolean;
};
type Afirmacao = { texto: string; momento?: string[]; oQueFazer?: string; relacionados?: string[]; leituras: Leitura[]; verificado_em: string };
type MarcaDeTarefa = { subtarefa: string; efeito_da_ia: string; momento?: string[]; leituras: Leitura[]; verificado_em: string };

/** The evidence level is written in words next to the claim, never only by color (spec ia-e-carreira-por-papel, R7). */
const selo = (ctx: Ctx, l: Leitura): Html =>
  html`<span class="badge${l.nivel_de_evidencia === 'leitura_do_kit' ? '' : ' badge-strong'}">${ctx.t(`ia.nivel.${l.nivel_de_evidencia}`)}</span>`;

const momentos = (ctx: Ctx, m?: string[]): Html => (m?.length ? html`${m.map((x) => html`<span class="badge">${ctx.t(`ia.momento.${x}`)}</span> `)}` : html``);

function detalheDaLeitura(ctx: Ctx, l: Leitura): Html {
  if (l.nivel_de_evidencia === 'leitura_do_kit') return html`<span class="muted">${ctx.t('ia.leituraDoKit')}</span>`;
  return html`<span class="muted">${l.url ? html`<a href="${l.url}" rel="noopener">${l.fonte ?? l.url}</a>` : (l.fonte ?? '')}. ${l.recorte ?? ''}${
    l.metodo ? html` ${ctx.t('ia.metodo')}: ${l.metodo}.` : null
  }${l.fora_do_brasil ? html` ${ctx.t('ia.foraDoBrasil')}` : null}</span>`;
}

/** One reading: the badge and its source. Two or more are the sources that diverge or add up, side by side. */
function leituras(ctx: Ctx, ls: Leitura[]): Html {
  if (ls.length === 1) return html`<p>${selo(ctx, ls[0] as Leitura)} ${detalheDaLeitura(ctx, ls[0] as Leitura)}</p>`;
  return html`<p class="muted">${ctx.t('ia.divergem')}</p><div class="table-wrap"><table><thead><tr><th>${ctx.t('ia.nivel')}</th><th>${ctx.t('ia.fonteERecorte')}</th></tr></thead><tbody>${ls.map(
    (l) => html`<tr><td>${selo(ctx, l)}</td><td>${detalheDaLeitura(ctx, l)}</td></tr>`,
  )}</tbody></table></div>`;
}

function afirmacoes(ctx: Ctx, lista: Afirmacao[]): Html {
  return html`<ul class="links ia-afirmacoes">${lista.map(
    (a) =>
      html`<li><p>${inline(ctx, a.texto)}</p><p>${momentos(ctx, a.momento)}</p>${leituras(ctx, a.leituras)}${
        a.oQueFazer ? html`<p><strong>${ctx.t('ia.oQueFazer')}:</strong> ${inline(ctx, a.oQueFazer)}</p>` : null
      }${a.relacionados?.length ? html`<p class="muted">${ctx.t('ia.relacionados')}: ${linkList(ctx, a.relacionados)}</p>` : null}<p class="muted">${ctx.t('ia.verificadoEm')} ${a.verificado_em}</p></li>`,
  )}</ul>`;
}

/** Page of "AI at work of a role" (spec ia-e-carreira-por-papel, R1 to R9): the four perspectives, the mark of each task and the evidence of each claim. */
function iaNoPapel(ctx: Ctx, page: Page): Html {
  const d = page.entity.data;
  const lista = (k: string): Afirmacao[] => (Array.isArray(d[k]) ? (d[k] as Afirmacao[]) : []);
  const marcas = Array.isArray(d.tarefas) ? (d.tarefas as MarcaDeTarefa[]) : [];
  const linhas = marcas.map((m) => {
    const p = ctx.index.byId.get(m.subtarefa);
    return html`<tr><td>${p ? anchor(ctx, p) : m.subtarefa}</td><td><span class="badge badge-strong">${ctx.t(`ia.efeito.${m.efeito_da_ia}`)}</span></td><td>${selo(ctx, m.leituras[0] as Leitura)}</td><td>${momentos(ctx, m.momento)}</td></tr>`;
  });
  const tarefas = marcas.length
    ? html`<p class="muted">${ctx.t('ia.tarefasLede')}</p><div class="table-wrap"><table><thead><tr><th>${ctx.t('ia.tarefa')}</th><th>${ctx.t('ia.efeito')}</th><th>${ctx.t('ia.nivel')}</th><th>${ctx.t('ia.momento')}</th></tr></thead><tbody>${linhas}</tbody></table></div>`
    : html``;
  const fatos = dl([[ctx.t('ia.verificadoEm'), html`${String(d.verificado_em ?? '')}`]]);
  return html`<p class="muted">${ctx.t('ia.aviso')}</p>${fatos}${(['muda_o_trabalho', 'ganha_relevancia', 'riscos', 'caminhos'] as const).map((k) =>
    section(ctx.t(`ia.secao.${k}`), afirmacoes(ctx, lista(k))),
  )}${section(ctx.t('ia.secao.tarefas'), tarefas)}`;
}

export const NOTAS_JOURNEYS: NotasPorTipo = {
  certificacao: { campos: CAMPOS.certificacao, corpo: certificacao },
  jornada: { campos: CAMPOS.jornada, corpo: jornada },
  competencia: { campos: CAMPOS.competencia, corpo: competencia },
  cargo: { campos: CAMPOS.cargo, corpo: cargo },
  etapa_de_selecao: { campos: CAMPOS.etapa_de_selecao, corpo: etapaDeSelecao },
  ia_no_papel: { campos: CAMPOS.ia_no_papel, corpo: iaNoPapel },
};
