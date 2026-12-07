// SPDX-License-Identifier: MIT
// Map of a task in the Modal_de_Playbook (spec fluxo-de-demanda, Requirement 3): for each key question, the techniques that
// answer it, the artifacts where the answer is recorded and the tool categories (with the catalog's picks) of the steps that use
// those techniques; then the Subtarefas as cards. A missing link reads "não mapeado": the map never invents a relation.
// Every guide string reaches the DOM through `textContent`.
import type { CategoriaApi, DestinoApi, NoApi, RefTecnica, SubtarefaApi } from '../render/api';
import type { FluxoJson, PlaybookJson } from './loader';
import { TIPO_NO, type ContextoDoModal } from './modal';
import { botaoItem, el, limpar, secao } from './modal-dom';

/** Link to a page, or plain text when there is none. */
function link(doc: Document, d: DestinoApi, classe = 'flow-modal__destino'): HTMLElement {
  if (!d.url) return el(doc, 'span', undefined, d.nome);
  const a = el(doc, 'a', classe, d.nome);
  a.href = d.url;
  return a;
}

function separados(doc: Document, partes: Node[]): DocumentFragment {
  const f = doc.createDocumentFragment();
  partes.forEach((p, i) => {
    f.append(...(i ? [', ', p] : [p]));
  });
  return f;
}

/** Blocks one after the other (each tool category is its own line). */
function juntos(doc: Document, partes: Node[]): DocumentFragment {
  const f = doc.createDocumentFragment();
  f.append(...partes);
  return f;
}

const naoMapeado = (doc: Document, ctx: ContextoDoModal): HTMLElement => el(doc, 'span', 'flow-mapa__vazio', ctx.t('flow.mapa.nao_mapeado'));

/** A tool category with the catalog's picks and the way to the whole catalog category: "Category: Tool, Tool, Tool (all)". */
function categoria(doc: Document, ctx: ContextoDoModal, c: CategoriaApi): HTMLElement {
  const linha = el(doc, 'span', 'flow-mapa__categoria');
  linha.append(link(doc, c));
  if (c.ferramentas?.length)
    linha.append(
      ': ',
      separados(
        doc,
        c.ferramentas.map((f) => link(doc, f)),
      ),
    );
  if (c.catalogo?.url) linha.append(' (', link(doc, { ...c.catalogo, nome: ctx.t('flow.mapa.ver_catalogo') }, 'flow-mapa__catalogo'), ')');
  return linha;
}

/** D22: the catalog tools linked to a technique come first, one line per technique: "Technique: Tool, Tool". */
function ferramentasDasTecnicas(doc: Document, tecnicas: RefTecnica[]): HTMLElement[] {
  return tecnicas
    .filter((t) => t.ferramentas?.length)
    .map((t) => {
      const linha = el(doc, 'span', 'flow-mapa__categoria');
      linha.dataset.tecnica = t.id;
      linha.append(
        `${t.nome}: `,
        separados(
          doc,
          (t.ferramentas ?? []).map((f) => link(doc, f)),
        ),
      );
      return linha;
    });
}

/** The references of the step and its Subtarefas for the given technique ids, without repeats. */
function refsDasTecnicas(api: NoApi, ids: string[]): RefTecnica[] {
  const vistas = new Map<string, RefTecnica>();
  for (const p of [api, ...api.subtarefas]) for (const t of p.tecnicas) if (ids.includes(t.id) && !vistas.has(t.id)) vistas.set(t.id, t);
  return ids.map((id) => vistas.get(id)).filter((t): t is RefTecnica => !!t);
}

/** Tool categories the map shows: the ones of the question rows and of the Subtarefa cards. */
export function categoriasNoMapa(f: FluxoJson, pb: PlaybookJson | undefined, api: NoApi): Set<string> {
  const deLinhas = (pb?.perguntas_chave ?? []).flatMap((id) =>
    categoriasDasTecnicas(
      api,
      (f.perguntas?.[id]?.respondeCom ?? []).map((t) => t.id),
    ),
  );
  return new Set([...deLinhas, ...api.subtarefas.flatMap((s) => s.categorias ?? [])].map((c) => c.id));
}

function unicas(lista: CategoriaApi[]): CategoriaApi[] {
  return [...new Map(lista.map((c) => [c.id, c])).values()];
}

/** Tool categories of the steps (the Nó and its Subtarefas) that use one of the techniques. */
/** The steps that use the techniques all state that no tool helps (conversation or analysis work). */
function semFerramentaDasTecnicas(api: NoApi, tecnicas: string[]): boolean {
  const passos: Array<NoApi | SubtarefaApi> = api.subtarefas.length ? api.subtarefas : [api];
  const usam = passos.filter((s) => s.tecnicas.some((t) => tecnicas.includes(t.id)));
  return usam.length > 0 && usam.every((s) => s.semFerramenta === true);
}

function categoriasDasTecnicas(api: NoApi, tecnicas: string[]): CategoriaApi[] {
  const passos: Array<NoApi | SubtarefaApi> = [api, ...api.subtarefas];
  return unicas(passos.filter((p) => p.tecnicas.some((t) => tecnicas.includes(t.id))).flatMap((p) => p.categorias ?? []));
}

function celula(doc: Document, rotulo: string, ...conteudo: Node[]): HTMLTableCellElement {
  const td = el(doc, 'td');
  td.dataset.rotulo = rotulo;
  td.append(...conteudo);
  return td;
}

function tabelaDePerguntas(doc: Document, ctx: ContextoDoModal, f: FluxoJson, pb: PlaybookJson, api: NoApi): HTMLTableElement {
  const tabela = el(doc, 'table', 'flow-mapa__tabela');
  const cabecalho = el(doc, 'tr');
  const colunas = ['flow.mapa.pergunta', 'flow.mapa.tecnicas', 'flow.mapa.registra', 'flow.mapa.ferramentas'].map((k) => ctx.t(k));
  for (const c of colunas) {
    const th = el(doc, 'th', undefined, c);
    th.scope = 'col';
    cabecalho.appendChild(th);
  }
  tabela.appendChild(el(doc, 'thead')).appendChild(cabecalho);
  const corpo = tabela.appendChild(el(doc, 'tbody'));
  for (const id of pb.perguntas_chave ?? []) {
    const q = f.perguntas?.[id];
    const tecnicas = q?.respondeCom ?? [];
    const registra = q?.registraEm ?? [];
    const categorias = categoriasDasTecnicas(
      api,
      tecnicas.map((t) => t.id),
    );
    const ligadas = ferramentasDasTecnicas(
      doc,
      refsDasTecnicas(
        api,
        tecnicas.map((t) => t.id),
      ),
    );
    const tr = el(doc, 'tr');
    tr.dataset.pergunta = id;
    tr.append(
      celula(doc, colunas[0], botaoItem(doc, ctx, 'pergunta', id, limpar(q?.texto ?? id))),
      celula(
        doc,
        colunas[1],
        tecnicas.length
          ? separados(
              doc,
              tecnicas.map((t) => botaoItem(doc, ctx, 'tecnica', t.id, t.nome)),
            )
          : naoMapeado(doc, ctx),
      ),
      celula(
        doc,
        colunas[2],
        registra.length
          ? separados(
              doc,
              registra.map((a) => botaoItem(doc, ctx, 'artefato', a.id, a.nome)),
            )
          : naoMapeado(doc, ctx),
      ),
      celula(
        doc,
        colunas[3],
        categorias.length || ligadas.length
          ? juntos(doc, [...ligadas, ...categorias.map((c) => categoria(doc, ctx, c))])
          : semFerramentaDasTecnicas(
                api,
                tecnicas.map((t) => t.id),
              )
            ? doc.createTextNode(ctx.t('flow.mapa.sem_ferramenta'))
            : naoMapeado(doc, ctx),
      ),
    );
    corpo.appendChild(tr);
  }
  return tabela;
}

/** Name of a role id, from the roles the API lists for the demand. */
const nomeDoPapel = (f: FluxoJson, id: string): string => f.papeis.find((p) => p.id === id)?.nome ?? id;

function cartaoDeSubtarefa(doc: Document, ctx: ContextoDoModal, f: FluxoJson, s: SubtarefaApi): HTMLElement {
  const cartao = el(doc, 'article', 'flow-mapa__subtarefa');
  cartao.dataset.subtarefa = s.id;
  // The card title opens the Subtarefa in the panel, with its own shortcuts (spec fluxo-de-demanda).
  cartao.appendChild(el(doc, 'h4')).appendChild(botaoItem(doc, ctx, TIPO_NO, s.id, limpar(s.rotulo ?? s.id)));
  const dl = cartao.appendChild(el(doc, 'dl'));
  const linha = (rotulo: string, ...valor: Node[]) => {
    dl.appendChild(el(doc, 'dt', undefined, rotulo));
    dl.appendChild(el(doc, 'dd')).append(...valor);
  };
  linha(ctx.t('flow.mapa.quando'), doc.createTextNode(s.quando ? limpar(s.quando) : ctx.t('flow.mapa.sempre')));
  if (s.raci.R.length) linha(ctx.t('flow.mapa.quem'), doc.createTextNode(s.raci.R.map((p) => nomeDoPapel(f, p)).join(', ')));
  // The chain of the step: what it receives, the techniques, the tools and what it delivers.
  const entradas = s.entradas.filter((d) => d.tipo === 'artefato');
  if (entradas.length)
    linha(
      ctx.t('flow.mapa.recebe'),
      separados(
        doc,
        entradas.map((d) => botaoItem(doc, ctx, 'artefato', d.id, f.dados[d.id]?.nome ?? d.id)),
      ),
    );
  if (s.tecnicas.length)
    linha(
      ctx.t('flow.mapa.tecnicas'),
      separados(
        doc,
        s.tecnicas.map((t) => botaoItem(doc, ctx, 'tecnica', t.id, t.nome)),
      ),
    );
  const saidas = s.saidas.filter((d) => d.tipo === 'artefato');
  if (saidas.length)
    linha(
      ctx.t('flow.mapa.entrega'),
      separados(
        doc,
        saidas.map((d) => botaoItem(doc, ctx, 'artefato', d.id, f.dados[d.id]?.nome ?? d.id)),
      ),
    );
  const ligadas = ferramentasDasTecnicas(doc, s.tecnicas);
  const ferramentas =
    s.categorias?.length || ligadas.length
      ? juntos(doc, [...ligadas, ...(s.categorias ?? []).map((c) => categoria(doc, ctx, c))])
      : s.semFerramenta
        ? doc.createTextNode(ctx.t('flow.mapa.sem_ferramenta'))
        : naoMapeado(doc, ctx);
  linha(ctx.t('flow.mapa.ferramentas'), ferramentas);
  if (s.porque) cartao.appendChild(el(doc, 'p', 'flow-mapa__porque', limpar(s.porque)));
  return cartao;
}

/** The map of a task: the question table (when the playbook has key questions) and the Subtarefa cards. */
export function mapaDaTarefa(doc: Document, ctx: ContextoDoModal, f: FluxoJson, pb: PlaybookJson | undefined, api: NoApi | undefined): HTMLElement[] {
  if (!api) return [];
  const partes: HTMLElement[] = [];
  if (pb?.perguntas_chave?.length)
    partes.push(secao(doc, ctx.t('flow.mapa.titulo'), 'mapa', el(doc, 'p', 'muted', ctx.t('flow.mapa.dica')), tabelaDePerguntas(doc, ctx, f, pb, api)));
  if (api.subtarefas.length) {
    const grade = el(doc, 'div', 'flow-mapa__subtarefas');
    for (const s of api.subtarefas) grade.appendChild(cartaoDeSubtarefa(doc, ctx, f, s));
    partes.push(secao(doc, ctx.t('flow.mapa.subtarefas'), 'subtarefas', grade));
  }
  return partes;
}
