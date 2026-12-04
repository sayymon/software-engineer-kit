// SPDX-License-Identifier: MIT
// Notes of the catalog tipos (tools, categories, use cases, models, fundamentals, stacks, practical guides, licenses, skills).
// Registered in site/src/notas.ts; the skeleton is site/src/common/render/entity.ts (task 4.5).
import { classificar } from '@lib/catalog/precos/classificacao-preco';
import type { TabelaRow } from '@lib/catalog/schema/tabela';
import { CRITERIO_NAO_VERIFICADO, type Destaque } from '@lib/catalog/schema/destaques';
import type { Page } from '@lib/kit';
import { visoesDoGuia } from '@lib/flows';
import { type Ctx, anchor, cardList, cardText, dl, diagram, esc, ext, groupBy, inline, label, section, table, val } from '../../common/render/util';
import { type Campos, type NotasPorTipo, conceitual, facts, licenseNotice, linkList, notaConceitual, relations } from '../../common/render/entity';
import { classificacaoPorPreco, planosDaFerramenta } from './preco';

const CAMPOS: Record<string, Campos> = {
  ferramenta: {
    facts: ['empresa', 'formasDeEntrega', 'modeloContratacao', 'plataformas', 'linguagens', 'porte', 'segmentos', 'restricoes', 'licenca', 'dataVerificacao'],
    rels: ['categorias', 'funcionalidades', 'casosDeUso', 'padroes', 'algoritmos', 'estruturasDeDados', 'modelos'],
  },
  categoria: { facts: ['grupo', 'excecao', 'guia'], rels: [] },
  'caso-de-uso': {
    facts: ['nivel', 'eixo', 'macro', 'nicho', 'criterioPadrao', 'criteriosDesempate', 'porte', 'segmentos'],
    rels: ['funcionalidadesNecessarias', 'categorias'],
  },
  empresa: { facts: ['setor', 'website', 'sede'], rels: ['ferramentas', 'modelos'] },
  modelo: {
    facts: [
      'familia',
      'empresa',
      'lancamento',
      'status',
      'idModeloApi',
      'contextoTokens',
      'saidaMaxTokens',
      'modalidadesEntrada',
      'modalidadesSaida',
      'precoEntradaUSD',
      'precoSaidaUSD',
      'precoCacheUSD',
      'licenca',
      'disponibilidade',
      'fontePreco',
      'dataVerificacao',
    ],
    rels: ['ferramentas', 'categorias', 'funcionalidades', 'casosDeUso', 'padroes', 'benchmarks'],
  },
  benchmark: {
    facts: ['area', 'avalia', 'metodo', 'metrica', 'escala', 'limitacoes', 'saturacao', 'contaminacao', 'mantenedor', 'website'],
    rels: ['funcionalidadesMedidas', 'casosDeUso', 'modelosAvaliados'],
  },
  funcionalidade: { facts: [], rels: [] },
  padrao: { facts: ['familia', 'subfamilia', 'problema'], rels: ['categorias', 'padroes', 'casosDeUso', 'notaCompleta'] },
  algoritmo: {
    facts: ['area', 'subarea', 'classeDoAlgoritmo', 'entrada', 'saida'],
    rels: ['estruturasDeDados', 'algoritmosRelacionados', 'padroes'],
  },
  'estrutura-de-dados': {
    facts: ['familia', 'memoria'],
    rels: ['estruturasRelacionadas', 'algoritmosRelacionados', 'padroes'],
  },
  stack: { facts: ['dominio', 'subdominio', 'linguagens'], rels: ['categorias', 'padroes', 'casosDeUso', 'ferramentas'] },
  'guia-pratico': {
    facts: ['sigla', 'grupo', 'objetivo'],
    rels: ['stacks', 'padroes', 'categorias', 'ferramentas', 'casosDeUso', 'certificacoes'],
  },
  licenca: { facts: ['spdx', 'tipoLicenca', 'aprovacaoOSI', 'aprovacaoFSF', 'clausulaPatentes', 'website', 'dataVerificacao'], rels: ['ferramentas'] },
  hub: { facts: [], rels: [] },
  abordagem: { facts: [], rels: [] },
  skill: {
    facts: ['invocacao', 'acoesExternas', 'repositorio', 'caminho', 'commit', 'licenca', 'dataVerificacao'],
    rels: ['colecao', 'agentes', 'papeis', 'tarefas', 'tecnicas', 'artefatos'],
  },
};

/** Other tools that share at least one category, most overlap first. */
function alternatives(ctx: Ctx, page: Page): Page[] {
  const cats = new Set(relationIds(page.entity.data.categorias));
  if (cats.size === 0) return [];
  const scored: Array<[number, Page]> = [];
  for (const other of ctx.index.ofTipo('ferramenta')) {
    if (other.id === page.id) continue;
    const overlap = relationIds(other.entity.data.categorias).filter((c) => cats.has(c)).length;
    if (overlap > 0) scored.push([overlap, other]);
  }
  scored.sort((a, b) => b[0] - a[0] || a[1].nome.localeCompare(b[1].nome, ctx.locale));
  return scored.slice(0, 12).map(([, p]) => p);
}

function relationIds(value: unknown): string[] {
  const out: string[] = [];
  for (const v of Array.isArray(value) ? value : []) {
    const m = typeof v === 'string' ? /^\[\[([^[\]|#]+)/.exec(v) : null;
    if (m) out.push(m[1].trim());
  }
  return out;
}

function rowsTable(ctx: Ctx, names: string[]): string {
  return rowList(
    ctx,
    names.flatMap((name) => ctx.rowsByCategory.get(name) ?? []),
  );
}

function rowList(ctx: Ctx, list: TabelaRow[]): string {
  const rows = [...new Map(list.map((r) => [r.id, r])).values()].map((r) => {
    const c = classificar(ctx.planos?.get(r.id));
    const price =
      c.classe === 'gratuito' ? 'US$ 0' : c.menor ? `US$ ${esc(c.menor.valorUSD)} (${esc(ctx.t(`unidade.${c.menor.unidade}`))})` : esc(ctx.t('unverified'));
    return [r.url ? ext(r.url, r.nome) : esc(r.nome), esc(r.empresa ?? ''), price, esc(r.plataformas.join(', '))];
  });
  rows.sort((a, b) => a[0].localeCompare(b[0], ctx.locale));
  return table([ctx.t('col.name'), ctx.t('col.company'), ctx.t('col.price'), ctx.t('col.platforms')], rows, 'rows');
}

function ferramenta(ctx: Ctx, page: Page): string {
  const d = page.entity.data;
  const alt = alternatives(ctx, page);
  return (
    facts(ctx, d, CAMPOS.ferramenta.facts) +
    planosDaFerramenta(ctx, page.id) +
    relations(ctx, d, CAMPOS.ferramenta.rels) +
    section(ctx.t('s.alternatives'), alt.length ? `<p class="muted">${esc(ctx.t('s.alternatives.hint'))}</p>${cardList(ctx, alt, false)}` : '')
  );
}

/** Table rows that declare the page as a use case or pattern: the part of "Referenciado por" for tools without a note. */
function declaredRows(ctx: Ctx, page: Page): string {
  const list = ctx.rowsByRef.get(page.id) ?? [];
  if (list.length === 0) return '';
  return section(ctx.t('s.declaredRows'), `<p class="muted">${esc(ctx.t('s.tableRows.hint'))}</p>${rowList(ctx, list)}`, 'inbound');
}

const NIVEL_DO_DESTAQUE: Array<[Destaque['nivel'], string]> = [
  ['essencial', 'essenciais'],
  ['custo-beneficio', 'custoBeneficio'],
  ['qualidade-maxima', 'qualidadeMaxima'],
];

/** Highlights that tools, models and table rows declare, filtered by target (spec revisao-editorial-agnostica, D8). */
function destaquesDe(ctx: Ctx, filtro: (d: Destaque) => boolean, bloco: (titulo: string, lista: string) => string): string {
  const itens: Array<{ nivel: Destaque['nivel']; nome: string; html: string; criterio: string }> = [];
  for (const p of ctx.index.pages) {
    if (p.entity.tipo !== 'ferramenta' && p.entity.tipo !== 'modelo') continue;
    const lista = p.entity.data.destaques;
    if (!Array.isArray(lista)) continue;
    for (const d of lista as Destaque[]) if (filtro(d)) itens.push({ nivel: d.nivel, nome: p.nome, html: anchor(ctx, p), criterio: d.criterio });
  }
  for (const r of ctx.rowById.values()) {
    for (const d of r.destaques ?? [])
      if (filtro(d)) itens.push({ nivel: d.nivel, nome: r.nome, html: r.url ? ext(r.url, r.nome) : esc(r.nome), criterio: d.criterio });
  }
  return NIVEL_DO_DESTAQUE.map(([nivel, chave]) => {
    const lis = itens
      .filter((i) => i.nivel === nivel)
      .sort((a, b) => a.nome.localeCompare(b.nome, ctx.locale))
      .map((i) => {
        // The criterion is shown only when someone verified it: "não verificado" would repeat on every item.
        const criterio = i.criterio === CRITERIO_NAO_VERIFICADO ? '' : ` <span class="muted">(${esc(ctx.t('s.criterio'))}: ${esc(i.criterio)})</span>`;
        return `<li>${i.html}${criterio}</li>`;
      });
    return lis.length ? bloco(label(ctx, chave), `<ul class="links">${lis.join('')}</ul>`) : '';
  }).join('');
}

const blocoDeSecao = (titulo: string, lista: string) => section(titulo, lista, 'rel');
const blocoDeVariacao = (titulo: string, lista: string) => `<h4>${esc(titulo)}</h4>${lista}`;

function categoria(ctx: Ctx, page: Page): string {
  const d = page.entity.data;
  const names = [page.nome, ...(Array.isArray(d.aliases) ? (d.aliases as string[]) : [])];
  // The cheapest tools are computed from the plans (spec revisao-editorial-agnostica, R3.3 to R3.5), not listed by hand.
  const tiers = classificacaoPorPreco(ctx, page, names) + destaquesDe(ctx, (d) => d.categoria === page.id, blocoDeSecao);
  const rows = rowsTable(ctx, names);
  return (
    facts(ctx, d, CAMPOS.categoria.facts) + tiers + section(ctx.t('s.tableRows'), rows ? `<p class="muted">${esc(ctx.t('s.tableRows.hint'))}</p>${rows}` : '')
  );
}

function casoDeUso(ctx: Ctx, page: Page): string {
  const d = page.entity.data;
  const variacoes = Array.isArray(d.variacoes) ? (d.variacoes as Array<Record<string, unknown>>) : [];
  const v = variacoes
    .map(
      (x) =>
        `<article class="variant"><h3>${esc(x.nome)}</h3>${x.descricao ? `<p>${inline(ctx, String(x.descricao))}</p>` : ''}` +
        dl([
          [
            label(ctx, 'funcionalidades'),
            Array.isArray(x.funcionalidades) ? (x.funcionalidades as unknown[]).map((f) => inline(ctx, String(f))).join(', ') : '',
          ],
          ...(Array.isArray(x.parametros) ? (x.parametros as Array<{ chave: string; valor: unknown }>) : []).map((p): [string, string] => [
            p.chave,
            esc(String(p.valor)),
          ]),
        ]) +
        destaquesDe(ctx, (d) => d.casoDeUso === page.id && d.variacao === x.id, blocoDeVariacao) +
        `</article>`,
    )
    .join('');
  return (
    facts(ctx, d, CAMPOS['caso-de-uso'].facts) +
    relations(ctx, d, CAMPOS['caso-de-uso'].rels) +
    destaquesDe(ctx, (d) => d.casoDeUso === page.id && !d.variacao, blocoDeSecao) +
    section(label(ctx, 'variacoes'), v)
  );
}

function benchmark(ctx: Ctx, page: Page): string {
  const d = page.entity.data;
  const results = Array.isArray(d.resultados) ? (d.resultados as Array<Record<string, string | number>>) : [];
  const rows = results.map((r) => [
    inline(ctx, String(r.modelo)),
    val(ctx, r.valor, 'valor') + (r.unidade ? ` ${esc(r.unidade)}` : ''),
    esc(r.origem === 'não verificado' ? ctx.t('unverified') : r.origem),
    inline(ctx, String(r.fonte)),
    esc(r.data),
  ]);
  return (
    facts(ctx, d, CAMPOS.benchmark.facts) +
    relations(ctx, d, CAMPOS.benchmark.rels) +
    section(label(ctx, 'resultados'), table([label(ctx, 'modelo'), label(ctx, 'valor'), label(ctx, 'origem'), label(ctx, 'fonte'), label(ctx, 'data')], rows))
  );
}

function padrao(ctx: Ctx, page: Page): string {
  const d = page.entity.data;
  return (
    facts(ctx, d, CAMPOS.padrao.facts) +
    conceitual(ctx, d) +
    section(label(ctx, 'tradeoffs'), val(ctx, d.tradeoffs)) +
    section(label(ctx, 'consequencias'), val(ctx, d.consequencias)) +
    section(label(ctx, 'variacoes'), val(ctx, d.variacoes)) +
    relations(ctx, d, CAMPOS.padrao.rels)
  );
}

function implementacao(ctx: Ctx, d: Record<string, unknown>): string {
  const impl = d.implementacao as Record<string, unknown> | undefined;
  if (!impl) return '';
  return section(
    label(ctx, 'implementacao'),
    dl(['linguagemReferencia', 'versao', 'bibliotecaPadrao', 'casosDeBorda'].map((k) => [label(ctx, k), val(ctx, impl[k], k)] as [string, string])),
  );
}

function algoritmo(ctx: Ctx, page: Page): string {
  const d = page.entity.data;
  const c = (d.complexidade ?? {}) as Record<string, string>;
  const cx = table(
    [ctx.t('col.measure'), ctx.t('col.value')],
    [
      [esc(label(ctx, 'tempoMelhor')), esc(c.tempoMelhor)],
      [esc(label(ctx, 'tempoMedio')), esc(c.tempoMedio)],
      [esc(label(ctx, 'tempoPior')), esc(c.tempoPior)],
      [esc(label(ctx, 'memoria')), esc(c.memoria)],
    ].map((r) => r.map((cell) => (cell === 'não se aplica' ? esc(ctx.t('notApplicable')) : cell))),
    'complexity',
  );
  return (
    facts(ctx, d, CAMPOS.algoritmo.facts) +
    section(ctx.t('s.complexity'), cx + (c.observacao ? `<p class="muted">${inline(ctx, c.observacao)}</p>` : '')) +
    section(label(ctx, 'preCondicoes'), val(ctx, d.preCondicoes)) +
    section(label(ctx, 'limitacoes'), val(ctx, d.limitacoes)) +
    section(label(ctx, 'exemplosDeUso'), val(ctx, d.exemplosDeUso)) +
    conceitual(ctx, d) +
    implementacao(ctx, d) +
    relations(ctx, d, CAMPOS.algoritmo.rels)
  );
}

function estrutura(ctx: Ctx, page: Page): string {
  const d = page.entity.data;
  const ops = Array.isArray(d.operacoes) ? (d.operacoes as Array<Record<string, string>>) : [];
  const cell = (v: string | undefined) => (v === 'não se aplica' ? esc(ctx.t('notApplicable')) : esc(v ?? ''));
  const opsTable = table(
    [ctx.t('col.operation'), ctx.t('col.best'), ctx.t('col.average'), ctx.t('col.worst'), label(ctx, 'observacao')],
    ops.map((o) => [esc(o.nome), cell(o.melhor), cell(o.medio), cell(o.pior), o.observacao ? inline(ctx, o.observacao) : '']),
    'complexity',
  );
  return (
    facts(ctx, d, CAMPOS['estrutura-de-dados'].facts) +
    section(label(ctx, 'operacoes'), opsTable) +
    section(label(ctx, 'propriedades'), val(ctx, d.propriedades)) +
    section(label(ctx, 'tradeoffs'), val(ctx, d.tradeoffs)) +
    section(label(ctx, 'casosDeBorda'), val(ctx, d.casosDeBorda)) +
    section(label(ctx, 'exemplosDeUso'), val(ctx, d.exemplosDeUso)) +
    conceitual(ctx, d) +
    implementacao(ctx, d) +
    relations(ctx, d, CAMPOS['estrutura-de-dados'].rels)
  );
}

type ChecklistItem = { id: string; dominio: string; titulo: string; verificacao: string; nivel: string };

function checklistHtml(ctx: Ctx, items: ChecklistItem[]): string {
  const groups = groupBy(items, (i) => i.dominio, ctx.locale);
  return groups
    .map(
      ([dominio, list]) =>
        `<h3>${esc(dominio)}</h3><ul class="checklist">${list
          .map(
            (i) =>
              `<li><label><input type="checkbox" aria-describedby="chk-${esc(i.id)}"> <strong>${esc(i.titulo)}</strong></label>` +
              `<span class="badge ${i.nivel === 'essencial' ? 'badge-strong' : ''}">${esc(ctx.t(`level.${i.nivel}`))}</span>` +
              `<p id="chk-${esc(i.id)}" class="muted">${esc(i.verificacao)}</p></li>`,
          )
          .join('')}</ul>`,
    )
    .join('');
}

function stack(ctx: Ctx, page: Page): string {
  const d = page.entity.data;
  const slots = Array.isArray(d.slots) ? (d.slots as Array<Record<string, unknown>>) : [];
  const tier = (v: unknown) => (Array.isArray(v) && v.length ? `<ul>${(v as string[]).map((x) => `<li>${inline(ctx, x)}</li>`).join('')}</ul>` : '');
  const slotTable = table(
    [
      label(ctx, 'papel'),
      label(ctx, 'categoria'),
      label(ctx, 'obrigatorio'),
      label(ctx, 'maisBarata'),
      label(ctx, 'custoBeneficio'),
      label(ctx, 'qualidadeMaxima'),
      label(ctx, 'lacuna'),
    ],
    slots.map((s) => [
      esc(s.papel),
      inline(ctx, String(s.categoria)),
      val(ctx, s.obrigatorio),
      tier(s.maisBarata),
      tier(s.custoBeneficio),
      tier(s.qualidadeMaxima),
      s.lacuna ? inline(ctx, String(s.lacuna)) : '',
    ]),
  );
  const cond = (d.condicoes ?? {}) as Record<string, Record<string, unknown>>;
  const condHtml = Object.entries(cond)
    .map(
      ([axis, e]) =>
        `<article class="axis"><h3>${esc(ctx.t(`axis.${axis}`))}</h3>` +
        `<h4>${esc(label(ctx, 'favorece'))}</h4>${val(ctx, e.favorece)}` +
        `<h4>${esc(label(ctx, 'contra'))}</h4>${val(ctx, e.contra)}` +
        (Array.isArray(e.preferir) && e.preferir.length ? `<h4>${esc(label(ctx, 'preferir'))}</h4>${linkList(ctx, e.preferir)}` : '') +
        (e.semAlternativa ? `<p class="muted">${inline(ctx, String(e.semAlternativa))}</p>` : '') +
        `</article>`,
    )
    .join('');
  const inst = Array.isArray(d.instancias) ? (d.instancias as Array<Record<string, unknown>>) : [];
  const instHtml = inst
    .map(
      (i) =>
        `<article class="variant"><h3>${esc(i.nome)}</h3>${i.descricao ? `<p>${inline(ctx, String(i.descricao))}</p>` : ''}` +
        (Array.isArray(i.linguagens) ? `<p class="muted">${esc(label(ctx, 'linguagens'))}: ${esc((i.linguagens as string[]).join(', '))}</p>` : '') +
        (Array.isArray(i.ferramentas) && i.ferramentas.length ? linkList(ctx, i.ferramentas) : '') +
        `</article>`,
    )
    .join('');
  const others = Array.isArray(d.outrosArquetipos) ? (d.outrosArquetipos as Array<Record<string, string>>) : [];
  const othersHtml = others.length ? `<ul class="links">${others.map((o) => `<li>${inline(ctx, o.stack)}: ${inline(ctx, o.quando)}</li>`).join('')}</ul>` : '';
  const base = ctx.data<{ itens: ChecklistItem[]; base_ia: ChecklistItem[] }>('checklist-base.json');
  const own = Array.isArray(d.checklist) ? (d.checklist as ChecklistItem[]) : [];
  const baseItems = d.dominio === 'ia' ? [...base.itens, ...base.base_ia] : base.itens;
  return (
    facts(ctx, d, CAMPOS.stack.facts) +
    conceitual(ctx, d) +
    section(ctx.t('s.slots'), `<p class="muted">${esc(ctx.t('s.slots.hint'))}</p>${slotTable}`) +
    section(ctx.t('s.conditions'), `<p class="muted">${esc(ctx.t('s.conditions.hint'))}</p>${condHtml}`) +
    section(label(ctx, 'instancias'), instHtml) +
    section(label(ctx, 'outrosArquetipos'), othersHtml) +
    section(
      ctx.t('s.setup'),
      `<p class="muted">${esc(ctx.t('s.setup.hint'))}</p>${own.length ? `<h3>${esc(ctx.t('s.setup.own'))}</h3>${checklistHtml(ctx, own)}` : ''}<h3>${esc(ctx.t('s.setup.base'))}</h3>${checklistHtml(ctx, baseItems)}`,
      'setup',
    ) +
    relations(ctx, d, CAMPOS.stack.rels)
  );
}

function guia(ctx: Ctx, page: Page): { html: string; diagrams: number } {
  const d = page.entity.data;
  const views = visoesDoGuia(d).filter((v) => v.visao === 'visao' || v.visao === 'completo');
  const diagrams = views.map((v) => diagram(ctx, `${page.id}.${v.visao}`, ctx.t(`view.${v.visao}`), v.mmd)).join('');
  const perguntas = Array.isArray(d.perguntasDecisao) ? (d.perguntasDecisao as Array<Record<string, string>>) : [];
  const passos = Array.isArray(d.passos) ? (d.passos as Array<Record<string, unknown>>) : [];
  const como = Array.isArray(d.comoFazerHoje) ? (d.comoFazerHoje as Array<Record<string, unknown>>) : [];
  const comoHtml = como
    .map(
      (b) =>
        `<article class="variant"><h3>${esc(b.passo)}${b.variante ? ` <span class="muted">(${esc(b.variante)})</span>` : ''}</h3>` +
        `<pre><code>${esc((b.comandos as string[]).join('\n'))}</code></pre>` +
        `<p class="muted">${esc(label(ctx, 'versaoTestada'))}: ${esc(b.versaoTestada)}; ${esc(label(ctx, 'dataVerificacao'))}: ${esc(b.dataVerificacao)}; ${ext(String(b.fonteUrl), ctx.t('source'))}</p></article>`,
    )
    .join('');
  const html =
    facts(ctx, d, CAMPOS['guia-pratico'].facts) +
    section(label(ctx, 'preRequisitos'), val(ctx, d.preRequisitos)) +
    section(ctx.t('s.diagrams'), `<p class="muted">${esc(ctx.t('s.diagrams.hint'))}</p>${diagrams}`, 'diagrams') +
    section(label(ctx, 'perguntasDecisao'), perguntas.length ? `<ol>${perguntas.map((q) => `<li>${esc(q.pergunta)}</li>`).join('')}</ol>` : '') +
    section(
      label(ctx, 'passos'),
      passos.length
        ? `<ol class="steps">${passos.map((p) => `<li><strong>${esc(p.titulo)}</strong><p>${esc(p.descricao)}</p><p class="muted">${esc(label(ctx, 'verificacao'))}: ${esc(p.verificacao)}</p></li>`).join('')}</ol>`
        : '',
    ) +
    section(label(ctx, 'comoFazerHoje'), comoHtml) +
    section(label(ctx, 'armadilhas'), val(ctx, d.armadilhas)) +
    section(label(ctx, 'validacao'), val(ctx, d.validacao)) +
    conceitual(ctx, d) +
    relations(ctx, d, CAMPOS['guia-pratico'].rels);
  return { html, diagrams: views.length };
}

function licenca(ctx: Ctx, page: Page): string {
  const d = page.entity.data;
  const list = (k: string) => section(label(ctx, k), val(ctx, d[k], k));
  const spdx = String(d.spdx ?? '');
  const tools = ctx.index
    .ofTipo('ferramenta')
    .filter((p) => Array.isArray(p.entity.data.licenca) && (p.entity.data.licenca as string[]).includes(spdx))
    .sort((x, y) => x.nome.localeCompare(y.nome, ctx.locale));
  return (
    licenseNotice(ctx) +
    facts(ctx, d, CAMPOS.licenca.facts) +
    list('permissoes') +
    list('condicoes') +
    list('limitacoes') +
    list('compatibilidade') +
    list('quando_usar') +
    list('quando_evitar') +
    (tools.length
      ? section(
          label(ctx, 'ferramentas'),
          `<ul class="cards link-cards">${tools.map((p) => `<li class="card-link">${anchor(ctx, p)}${cardText(p)}</li>`).join('')}</ul>`,
          'rel',
        )
      : '') +
    relations(ctx, d, CAMPOS.licenca.rels)
  );
}

export const NOTAS_CATALOG: NotasPorTipo = {
  ferramenta: { campos: CAMPOS.ferramenta, corpo: ferramenta },
  categoria: { campos: CAMPOS.categoria, corpo: categoria },
  'caso-de-uso': { campos: CAMPOS['caso-de-uso'], corpo: casoDeUso },
  empresa: { campos: CAMPOS.empresa },
  modelo: { campos: CAMPOS.modelo },
  benchmark: { campos: CAMPOS.benchmark, corpo: benchmark },
  funcionalidade: { campos: CAMPOS.funcionalidade },
  padrao: { campos: CAMPOS.padrao, corpo: padrao },
  algoritmo: { campos: CAMPOS.algoritmo, corpo: algoritmo },
  'estrutura-de-dados': { campos: CAMPOS['estrutura-de-dados'], corpo: estrutura },
  stack: { campos: CAMPOS.stack, corpo: stack },
  'guia-pratico': { campos: CAMPOS['guia-pratico'], corpo: guia },
  licenca: { campos: CAMPOS.licenca, corpo: licenca },
  hub: { campos: CAMPOS.hub },
  abordagem: { campos: CAMPOS.abordagem, corpo: notaConceitual },
  skill: {
    campos: CAMPOS.skill,
    corpo: (ctx, page, c) => facts(ctx, page.entity.data, c.facts) + relations(ctx, page.entity.data, c.rels) + conceitual(ctx, page.entity.data),
  },
};

/** Closing section of every note: the table rows that declare the page as a use case or pattern. */
export { declaredRows as linhasQueDeclaram };
