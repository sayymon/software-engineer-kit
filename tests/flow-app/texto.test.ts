// SPDX-License-Identifier: MIT
// @vitest-environment jsdom
// Perspectiva `texto` (Requirements 19.2, 19.3, 2.10): the flow as ordered text with the same View rules of the Mermaid one —
// `raia:<id>` shows one lane, `completo` every lane, the Visão geral the expanded lanes plus a collapsed summary per lane —
// and every Nó and Subtarefa is a `data-id` button, so the Modal opens from the text as it does from the diagram.
import { describe, expect, it } from 'vitest';
import type { ModeloDeGrafo } from '@lib/flows/schema/grafo';
import { htmlDoTexto, criarRenderizadorTexto, PERSPECTIVA_TEXTO } from '../../site/src/flows/client/perspectives/texto';
import type { EstadoDiagrama } from '../../site/src/flows/client/renderer';

const no = (id: string, raia: string, extra: Record<string, unknown> = {}) => ({
  id,
  tipo: 'tarefa',
  rotulo: `Tarefa ${id}`,
  raia,
  ordem: 0,
  subtarefas: [],
  temPlaybook: false,
  ...extra,
});
const grafo = {
  versaoContrato: 1,
  demanda: 'd',
  nomeDemanda: 'D',
  raias: [
    { id: 'r1', nome: 'Raia Um', cor: '#112233', ordem: 0, orquestradora: true },
    { id: 'r2', nome: 'Raia Dois', cor: '#445566', ordem: 1, orquestradora: false },
  ],
  nos: [
    no('a1', 'r1', {
      subtarefas: [
        { id: 'a1.1', rotulo: 'Primeiro passo', ordem: 0, condicional: false },
        { id: 'a1.2', rotulo: 'Se houver risco', ordem: 1, condicional: true, quando: 'houver risco' },
      ],
    }),
    no('g1', 'r1', { tipo: 'bifurcacao', rotulo: 'Decide o caminho', ordem: 1 }),
    no('b1', 'r2', { ordem: 0 }),
  ],
  arestas: [
    { origem: 'a1', destino: 'g1', rotulo: '', tracejada: false },
    { origem: 'g1', destino: 'b1', rotulo: 'atende em parte', tracejada: true },
  ],
} as unknown as ModeloDeGrafo;

const t = (chave: string, vars: Record<string, string | number> = {}) =>
  vars.nome !== undefined ? `${chave}:${vars.nome}:${vars.nos}:${vars.tarefas}:${vars.gateways}:${vars.subtarefas}` : chave;

const vazio = () => ({ raias: new Set<string>(), subtarefas: new Set<string>(), todasSubtarefas: false });
const estado = (e: Partial<EstadoDiagrama> = {}): EstadoDiagrama => ({ view: 'geral', expandidas: vazio(), subtarefas: false, ...e });

const raia = (doc: Document, id: string) => doc.querySelector(`[data-flow-raia="${id}"]`) as HTMLElement | null;
const nosDe = (doc: Document) => [...doc.querySelectorAll<HTMLElement>('[data-id]')].map((n) => n.dataset.id);

describe('htmlDoTexto', () => {
  it('`raia:<id>` desenha só a raia pedida, com os nós como botões data-id na ordem do grafo', () => {
    const doc = document.implementation.createHTMLDocument();
    const el = htmlDoTexto(doc, grafo, estado({ view: 'raia:r1' }), t);
    doc.body.appendChild(el);
    expect(raia(doc, 'r1')).not.toBeNull();
    expect(raia(doc, 'r2')).toBeNull();
    expect(nosDe(doc)).toEqual(['a1', 'g1']);
    expect(doc.querySelectorAll('.flow-texto__raia--colapsada')).toHaveLength(0);
  });

  it('a Visão geral sem expansão mostra o resumo de cada raia com o botão Expandir, e nenhum nó', () => {
    const doc = document.implementation.createHTMLDocument();
    doc.body.appendChild(htmlDoTexto(doc, grafo, estado(), t));
    expect(doc.querySelectorAll('.flow-texto__raia--colapsada')).toHaveLength(2);
    expect(doc.querySelector('[data-flow-texto-expandir="r1"]')?.getAttribute('aria-label')).toBe(
      'flow.raias.expandir.rotulo:Raia Um:undefined:undefined:undefined:undefined',
    );
    expect(nosDe(doc)).toEqual([]);
  });

  it('a Visão geral com uma raia expandida mistura: a raia em texto e a outra como resumo', () => {
    const doc = document.implementation.createHTMLDocument();
    doc.body.appendChild(htmlDoTexto(doc, grafo, estado({ expandidas: { ...vazio(), raias: new Set(['r1']) } }), t));
    expect(raia(doc, 'r1')?.classList.contains('flow-texto__raia--colapsada')).toBe(false);
    expect(nosDe(doc)).toEqual(['a1', 'g1']);
    expect(raia(doc, 'r2')?.classList.contains('flow-texto__raia--colapsada')).toBe(true);
  });

  it('`completo` desenha todas as raias, as transições com condição e as arestas tracejadas', () => {
    const doc = document.implementation.createHTMLDocument();
    const el = htmlDoTexto(doc, grafo, estado({ view: 'completo' }), t);
    doc.body.appendChild(el);
    expect(doc.querySelectorAll('.flow-texto__raia--colapsada')).toHaveLength(0);
    expect(el.textContent).toContain('flow.text.to Decide o caminho (Raia Um)');
    const transicoes = [...doc.querySelectorAll('.flow-texto__transicao')].map((x) => x.textContent);
    expect(transicoes).toContain('flow.text.cross atende em parte: Tarefa b1 (Raia Dois)');
    expect(transicoes).not.toContain('flow.text.cross flow.text.to Tarefa b1 (Raia Dois)'); // a condição substitui o "vai para"
  });

  it('Subtarefas aparecem com o alternador global ou com a expansão da tarefa, com ◆ nas condicionais', () => {
    const doc = document.implementation.createHTMLDocument();
    doc.body.appendChild(htmlDoTexto(doc, grafo, estado({ view: 'raia:r1', subtarefas: true }), t));
    expect(nosDe(doc)).toEqual(['a1', 'a1.1', 'a1.2', 'g1']);
    expect(doc.querySelector('.flow-texto__cond')?.textContent).toBe('◆');
    const doc2 = document.implementation.createHTMLDocument();
    doc2.body.appendChild(htmlDoTexto(doc2, grafo, estado({ view: 'raia:r1', expandidas: { ...vazio(), subtarefas: new Set(['a1']) } }), t));
    expect(nosDe(doc2)).toEqual(['a1', 'a1.1', 'a1.2', 'g1']);
    const doc3 = document.implementation.createHTMLDocument();
    doc3.body.appendChild(htmlDoTexto(doc3, grafo, estado({ view: 'raia:r1' }), t));
    expect(nosDe(doc3)).toEqual(['a1', 'g1']); // sem Subtarefas pedidas, nada extra
  });
});

describe('Perspectiva texto (Renderizador)', () => {
  it('monta no container, atualiza pelo estado, foca um nó e marca seleção e destaque', async () => {
    const container = document.createElement('div');
    document.body.replaceChildren(container);
    const r = criarRenderizadorTexto();
    const inst = await r.montar(container, grafo, estado({ view: 'raia:r1' }), { t });
    expect(r.perspectiva).toBe(PERSPECTIVA_TEXTO);
    const raiz = container.querySelector('.flow-texto') as HTMLElement;
    expect(raiz.getAttribute('data-perspectiva')).toBe('texto'); // o mesmo atributo da raiz do Mermaid
    expect(container.querySelector('[data-id="a1"]')?.getAttribute('data-selecionado')).toBeNull();
    await inst.atualizar(estado({ view: 'raia:r1', noSelecionado: 'a1', noDestacado: 'g1' }));
    expect(container.querySelector('[data-id="a1"]')?.getAttribute('data-selecionado')).toBe('true');
    expect(container.querySelector('[data-id="g1"]')?.getAttribute('data-destacado')).toBe('true');
    inst.focarNo('g1');
    expect(document.activeElement?.getAttribute('data-id')).toBe('g1');
    inst.focarNo('nao-existe'); // nó desconhecido: silêncio, sem erro
    inst.destruir();
    expect(container.querySelector('.flow-texto')).toBeNull();
  });

  it('o botão Expandir de uma raia recolhida emite o evento de expansão no container', async () => {
    const expansoes: string[] = [];
    const container = document.createElement('div');
    document.body.replaceChildren(container);
    container.addEventListener('flow:expandir-raia', (e) => expansoes.push((e as CustomEvent<{ raia: string }>).detail.raia));
    const inst = await criarRenderizadorTexto().montar(container, grafo, estado(), { t });
    (container.querySelector('[data-flow-texto-expandir="r1"]') as HTMLElement).click();
    expect(expansoes).toEqual(['r1']);
    await inst.atualizar(estado({ expandidas: { ...vazio(), raias: new Set(['r1']) } }));
    expect(container.querySelector('[data-flow-texto-expandir="r1"]')).toBeNull(); // expandida: sem botão
    inst.destruir();
  });
});
