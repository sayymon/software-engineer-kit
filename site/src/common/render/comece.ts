// SPDX-License-Identifier: MIT
// "Comece por aqui" (spec experiencia-por-papel, Requirements 8 and 13): the ready page for who is new to the kit.
import { html, type Html } from './html';
import type { Ctx } from './util';

export const COMECE_SLUG = 'comece';

/** How to study what the kit shows (spec estudo-e-projeto-impossivel). */
const ESTUDO = 'fundamentals/aprendizado/estudo_por_necessidade_e_projeto_impossivel';

const TERMOS: Array<[string, string]> = [
  ['demanda', 'flows'],
  ['raia', 'flows/raias'],
  ['tarefa', 'flows/tarefas'],
  ['papel', 'flows/papeis'],
  ['artefato', 'flows/artefatos'],
];

/** Items of competencia_fundamentos with the note that covers each one; an empty route is a gap shown as such. */
const TRILHA: Array<[string, string]> = [
  ['logica', 'fundamentals/algorithms'],
  ['estruturas', 'fundamentals/data-structures'],
  ['codigo', 'fundamentals/software-design'],
  ['testes', 'fundamentals/testing'],
  ['git', 'guides/configurar_git_github'],
  ['depuracao', 'tools/use-cases/depuracao_e_correcao_de_bugs'],
  ['seguranca', 'fundamentals/seguranca'],
  ['sql', ''],
  ['http', ''],
];

export function renderComece(ctx: Ctx): Html {
  const t = ctx.t;
  const bloco = (id: string, corpo: Html) => html`<section><h2>${t(`comece.${id}.titulo`)}</h2><p>${t(`comece.${id}.texto`)}</p>${corpo}</section>`;
  const termos = TERMOS.map(
    ([id, rota]) =>
      html`<li class="card-link"><a href="${ctx.href(rota)}">${t(`comece.termo.${id}`)}</a><span class="muted">${t(`comece.termo.${id}.def`)}</span></li>`,
  );
  const trilha = TRILHA.map(([id, rota]) =>
    rota
      ? html`<li class="card-link"><a href="${ctx.href(rota)}">${t(`comece.trilha.${id}`)}</a></li>`
      : html`<li><span>${t(`comece.trilha.${id}`)}</span><span class="muted">${t('comece.trilha.lacuna')}</span></li>`,
  );
  return html`<header class="entity-head"><p class="eyebrow">${t('comece.eyebrow')}</p><h1>${t('comece.titulo')}</h1><p class="lede">${t('comece.lede')}</p></header>${bloco(
    'termos',
    html`<ul class="cards">${termos}</ul>`,
  )}${bloco('primeira', html`<p><a class="glass-btn" href="${ctx.href('flows/documentacao')}">${t('comece.primeira.link')}</a></p>`)}${bloco(
    'trilha',
    html`<ol class="cards">${trilha}</ol>`,
  )}${bloco('estudo', html`<p><a class="glass-btn" href="${ctx.href(ESTUDO)}">${t('comece.estudo.link')}</a></p>`)}${bloco('papeis', html`<p><a class="glass-btn" href="${ctx.href('flows/papeis')}">${t('comece.papeis.link')}</a></p>`)}`;
}
