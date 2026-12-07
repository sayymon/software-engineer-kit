// SPDX-License-Identifier: MIT
import { describe, expect, it } from 'vitest';
import {
  contagemPorRaia,
  idDoGuiaDoPapel,
  lerSelecao,
  marcasDosPapeis,
  papeisDaArea,
  letraDosPapeis,
  ordemDasRaias,
  papeisComPasso,
  passosDosPapeis,
} from '@lib/flows/papel';

const raci = (r: Partial<Record<'R' | 'A' | 'C' | 'I', string[]>>) => ({ R: [], A: [], C: [], I: [], ...r });
const no = (id: string, raia: string, r: ReturnType<typeof raci>, subtarefas: unknown[] = []) => ({
  id,
  tipo: 'tarefa',
  raia,
  raci: r,
  entradas: [],
  saidas: [],
  tecnicas: [],
  subtarefas,
});
const g = (id: string, raia: string, ordem: number, extra: Record<string, unknown> = {}) => ({
  id,
  tipo: 'tarefa',
  rotulo: id.toUpperCase(),
  raia,
  ordem,
  subtarefas: [],
  temPlaybook: false,
  ...extra,
});

const grafo = {
  raias: [
    { id: 'sozinha', ordem: 0, orquestradora: false },
    { id: 'dev', ordem: 1, orquestradora: false },
    { id: 'orq', ordem: 2, orquestradora: true },
  ],
  nos: [g('c1', 'orq', 0, { tipo: 'chamada', raiaChamada: 'dev' }), g('o1', 'orq', 1), g('d2', 'dev', 2), g('d1', 'dev', 1), g('s1', 'sozinha', 0)],
} as never;
const fluxo = {
  nos: [
    no('s1', 'sozinha', raci({ R: ['qa'] })),
    no('d2', 'dev', raci({ A: ['dev'] })),
    no('d1', 'dev', raci({ R: ['dev'], C: ['qa'] })),
    no('o1', 'orq', raci({ I: ['dev'] }), [{ id: 'o1a', rotulo: 'Sub', raci: raci({ R: ['qa'] }), entradas: [], saidas: [] }]),
  ],
} as never;

describe('role lens (spec experiencia-por-papel)', () => {
  it('orders lanes by the orchestration, then the ones nobody calls', () => {
    expect(ordemDasRaias(grafo)).toEqual(['orq', 'dev', 'sozinha']);
  });

  it('lists the steps a role does or approves, in order', () => {
    expect(passosDosPapeis(fluxo, grafo, new Set(['dev'])).map((p) => [p.id, p.letra])).toEqual([
      ['d1', 'R'],
      ['d2', 'A'],
    ]);
  });

  it('includes a node reached only through a subtask, and merges several roles', () => {
    const passos = passosDosPapeis(fluxo, grafo, new Set(['dev', 'qa']));
    expect(passos.map((p) => p.id)).toEqual(['o1', 'd1', 'd2', 's1']);
    expect(passos[0]?.subtarefas.map((s) => s.id)).toEqual(['o1a']);
    expect(passos[0]?.papeis).toEqual(['qa']);
    expect([...contagemPorRaia(passos)]).toEqual([
      ['orq', 1],
      ['dev', 2],
      ['sozinha', 1],
    ]);
  });

  it('prefers R over A over C and knows who has any step', () => {
    expect(letraDosPapeis(raci({ A: ['a'], R: ['b'] }), new Set(['a', 'b']))).toBe('R');
    expect(letraDosPapeis(raci({ C: ['a'] }), new Set(['a']))).toBe('C');
    expect([...papeisComPasso(fluxo)].sort()).toEqual(['dev', 'qa']);
  });
});

describe('role ids', () => {
  it('drops the collision suffix only', () => {
    expect(idDoGuiaDoPapel('seguranca_papel')).toBe('seguranca');
    expect(idDoGuiaDoPapel('tech_lead')).toBe('tech_lead');
  });
});

describe('selection and marks (Requirement 14)', () => {
  it('reads the stored or URL list without blanks or repeats', () => {
    expect(lerSelecao('dev,qa,,dev ')).toEqual(['dev', 'qa']);
    expect(lerSelecao(undefined)).toEqual([]);
  });

  it('takes the roles of at least half of the cargos of a track', () => {
    expect(papeisDaArea([['seguranca'], ['seguranca', 'dev'], ['seguranca'], ['seguranca', 'sre']])).toEqual(['seguranca']);
    expect(papeisDaArea([['sre'], ['devops']])).toEqual(['sre', 'devops']);
  });

  it('marks tasks, subtasks and the lane call', () => {
    const marcas = marcasDosPapeis(fluxo, grafo, new Set(['dev']));
    expect([marcas.get('d1'), marcas.get('d2'), marcas.get('s1'), marcas.get('o1a'), marcas.get('c1'), marcas.get('o1')]).toEqual([
      'R',
      'A',
      'fora',
      'fora',
      'R',
      'I',
    ]);
  });
});

describe('Meus passos', () => {
  it('skips lane calls and adds the decision the role owns', () => {
    const comDecisao = {
      raias: [{ id: 'orq', ordem: 0, orquestradora: true }],
      nos: [g('c1', 'orq', 0, { tipo: 'chamada', raiaChamada: 'orq' }), g('q1', 'orq', 1, { tipo: 'bifurcacao' })],
    } as never;
    const dados = { nos: [no('c1', 'orq', raci({ R: ['dev'] })), no('q1', 'orq', raci({ C: ['dev'] }))], decisoes: [{ id: 'q1', papel: 'dev' }] } as never;
    expect(passosDosPapeis(dados, comDecisao, new Set(['dev'])).map((p) => [p.id, p.decide])).toEqual([['q1', 'dev']]);
  });
});
