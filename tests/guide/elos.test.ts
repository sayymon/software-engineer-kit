// SPDX-License-Identifier: MIT
// spec fluxo-de-demanda, Requirement 5: the links of a task (question -> technique -> record -> tool) and the check that counts the
// gaps. The real guide has none; each rule fires on a small synthetic guide.
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { guideDir, loadGuideDoc, type GuideDoc } from '@lib/flows/guide';
import { elosDasTarefas } from '@lib/flows/guide/elos';

const guia = (tarefa: Record<string, unknown>, pergunta: Record<string, unknown> = {}): GuideDoc =>
  ({
    raias: [{ id: 'x_r', demanda: 'x' }],
    playbooks: [{ id: 'pb_t', perguntas_chave: ['pq_1'] }],
    perguntas: [{ id: 'pq_1', texto: 'Pergunta?', ...pergunta }],
    decisoes: [{ id: 'x_t1', tipo: 'tarefa', raia: 'x_r', playbook: 'pb_t', ...tarefa }],
  }) as unknown as GuideDoc;
const tipos = (doc: GuideDoc) => elosDasTarefas(doc).map((a) => a.tipo);

describe('elos da tarefa', () => {
  it('the real guide has every task fully linked', () => {
    expect(elosDasTarefas(loadGuideDoc(guideDir(resolve('content'))))).toEqual([]);
  });

  it('a question without technique and without record', () => {
    expect(tipos(guia({ sem_ferramenta: true }))).toEqual(['pergunta-sem-tecnica', 'pergunta-sem-registro']);
  });

  it('a question answered by a technique the task does not use', () => {
    expect(tipos(guia({ sem_ferramenta: true }, { responde_com: ['tec_a'], registra_em: ['art'] }))).toEqual(['tecnica-fora-da-tarefa']);
  });

  it('a step without tool category nor sem_ferramenta', () => {
    const t = { subtarefas: [{ id: 'x_t1_st1', tecnicas: [{ tecnica: 'tec_a' }], categorias_ferramenta: ['cf_x'] }, { id: 'x_t1_st2' }] };
    expect(elosDasTarefas(guia(t, { responde_com: ['tec_a'], registra_em: ['art'] }))).toEqual([
      { demanda: 'x', tarefa: 'x_t1', tipo: 'passo-sem-ferramenta', item: 'x_t1_st2' },
    ]);
  });

  it('a technique only on steps that say nothing about tools', () => {
    const t = { tecnicas: [{ tecnica: 'tec_a' }], subtarefas: [{ id: 'x_t1_st1', categorias_ferramenta: ['cf_x'] }] };
    expect(tipos(guia(t, { responde_com: ['tec_a'], registra_em: ['art'] }))).toEqual(['tecnica-sem-ferramenta']);
  });

  it('a fully linked task has no warning', () => {
    const t = { subtarefas: [{ id: 'x_t1_st1', tecnicas: [{ tecnica: 'tec_a' }], sem_ferramenta: true }] };
    expect(tipos(guia(t, { responde_com: ['tec_a'], registra_em: ['art'] }))).toEqual([]);
  });
});
