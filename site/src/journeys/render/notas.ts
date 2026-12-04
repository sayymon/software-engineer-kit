// SPDX-License-Identifier: MIT
// Notes of the journeys tipos (journey, competency, certification). Registered in site/src/notas.ts (task 4.5).
import type { Page } from '@lib/kit';
import { type Html, html } from '../../common/render/html';
import { type Ctx, inline, label, section } from '../../common/render/util';
import { type Campos, type NotasPorTipo, facts, linkList, relations } from '../../common/render/entity';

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
      'observacoes',
    ],
    rels: ['ferramentas', 'categorias', 'habilidadesRelacionadas'],
  },
  jornada: { facts: ['perfil'], rels: ['certificacoes', 'competencias'] },
  competencia: { facts: ['area', 'meiaVida', 'estudo'], rels: ['habilidades', 'certificacoes'] },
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
  return html`${facts(ctx, d, CAMPOS.jornada.facts)}${section(label(ctx, 'etapas'), passos.length ? html`<ol class="steps">${passos}</ol>` : html``)}${relations(ctx, d, CAMPOS.jornada.rels)}`;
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

export const NOTAS_JOURNEYS: NotasPorTipo = {
  certificacao: { campos: CAMPOS.certificacao, corpo: certificacao },
  jornada: { campos: CAMPOS.jornada, corpo: jornada },
  competencia: { campos: CAMPOS.competencia, corpo: competencia },
};
