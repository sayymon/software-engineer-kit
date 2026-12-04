// SPDX-License-Identifier: MIT
// Notes of the journeys tipos (journey, competency, certification). Registered in site/src/notas.ts (task 4.5).
import type { Page } from '@lib/kit';
import { type Ctx, esc, inline, label, section } from '../../common/render/util';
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

function certificacao(ctx: Ctx, page: Page): string {
  const d = page.entity.data;
  return facts(ctx, d, CAMPOS.certificacao.facts) + relations(ctx, d, CAMPOS.certificacao.rels);
}

function jornada(ctx: Ctx, page: Page): string {
  const d = page.entity.data;
  const etapas = Array.isArray(d.etapas) ? (d.etapas as Array<Record<string, unknown>>) : [];
  const html = etapas
    .map(
      (e) =>
        `<li><strong>${esc(e.titulo)}</strong>${e.descricao ? `<p>${inline(ctx, String(e.descricao))}</p>` : ''}${Array.isArray(e.itens) && e.itens.length ? linkList(ctx, e.itens) : ''}</li>`,
    )
    .join('');
  return (
    facts(ctx, d, CAMPOS.jornada.facts) + section(label(ctx, 'etapas'), html ? `<ol class="steps">${html}</ol>` : '') + relations(ctx, d, CAMPOS.jornada.rels)
  );
}

function competencia(ctx: Ctx, page: Page): string {
  const d = page.entity.data;
  const itens = Array.isArray(d.itens) ? (d.itens as Array<Record<string, string>>) : [];
  const niveis = Array.isArray(d.niveis) ? (d.niveis as Array<Record<string, unknown>>) : [];
  return (
    facts(ctx, d, CAMPOS.competencia.facts) +
    section(
      label(ctx, 'itens'),
      itens.length
        ? `<ul class="links">${itens.map((i) => `<li><strong>${esc(i.nome)}</strong>${i.detalhe ? `: ${esc(i.detalhe)}` : ''}</li>`).join('')}</ul>`
        : '',
    ) +
    section(
      label(ctx, 'niveis'),
      niveis.length ? `<ul class="links">${niveis.map((n) => `<li><strong>${esc(n.nivel)}</strong>: ${esc(n.descricao)}</li>`).join('')}</ul>` : '',
    ) +
    relations(ctx, d, CAMPOS.competencia.rels)
  );
}

export const NOTAS_JOURNEYS: NotasPorTipo = {
  certificacao: { campos: CAMPOS.certificacao, corpo: certificacao },
  jornada: { campos: CAMPOS.jornada, corpo: jornada },
  competencia: { campos: CAMPOS.competencia, corpo: competencia },
};
