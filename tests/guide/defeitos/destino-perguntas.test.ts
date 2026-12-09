// SPDX-License-Identifier: MIT
// Spec nucleo-do-engenheiro, Requirement 5: a key question points to the techniques that answer it (`responde_com`) and to the
// artifacts where the answer is recorded (`registra_em`). An unknown id is a REF_QUEBRADA; a question of a listed demand with
// neither field is the warning PERGUNTA_SEM_DESTINO (run with `avisos` + `completude`).
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { loadContent } from '@lib/kit';
import { deriveGuideEntities, guideDir, loadGuideFiles } from '@lib/flows/guide';
import type { Problema } from '@lib/flows/guide/validate';
import { validateGuide } from '@lib/flows/guide/validate';
import { checarDestinoDasPerguntas, DEMANDAS_COM_DESTINO_OBRIGATORIO } from '@lib/flows/guide/validate/perguntas';
import { realDoc, schema, type D } from '../support/expected';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const codigo = (l: Problema[], code: string) => l.filter((p) => p.code === code);
/** A question cited by a playbook of `feature`, and its index. */
function perguntaDaFeature(doc: D): { i: number; pq: D } {
  const raias = new Set(doc.raias.filter((r: D) => r.demanda === 'feature').map((r: D) => r.id));
  const playbooks = new Set(doc.decisoes.filter((d: D) => raias.has(d.raia) && d.playbook).map((d: D) => d.playbook));
  const citadas = new Set(doc.playbooks.filter((p: D) => playbooks.has(p.id)).flatMap((p: D) => p.perguntas_chave ?? []));
  const i = doc.perguntas.findIndex((q: D) => citadas.has(q.id));
  return { i, pq: doc.perguntas[i] };
}
function destino(doc: D, demandas: readonly string[]): Problema[] {
  const out: Problema[] = [];
  checarDestinoDasPerguntas(doc, (code, path, message, itemId) => out.push({ code, nivel: 'aviso', path, itemId, message }), demandas);
  return out;
}

describe('responde_com and registra_em', () => {
  it('accepts existing techniques and artifacts without any error', () => {
    const doc = realDoc();
    const { pq } = perguntaDaFeature(doc);
    pq.responde_com = [doc.tecnicas[0].id];
    pq.registra_em = [doc.artefatos[0].id];
    expect(codigo(validateGuide(doc, schema), 'REF_QUEBRADA')).toEqual([]);
    expect(codigo(validateGuide(doc, schema), 'SCHEMA')).toEqual([]);
  });

  it('reports an unknown technique and an unknown artifact as REF_QUEBRADA, with the question as the item', () => {
    const doc = realDoc();
    const { i, pq } = perguntaDaFeature(doc);
    pq.responde_com = ['tec_que_nao_existe'];
    pq.registra_em = ['artefato_que_nao_existe'];
    const refs = codigo(validateGuide(doc, schema), 'REF_QUEBRADA');
    expect(refs.map((p) => [p.path, p.itemId])).toEqual([
      [`perguntas[${i}].responde_com[0]`, pq.id],
      [`perguntas[${i}].registra_em[0]`, pq.id],
    ]);
    expect(refs[0].message).toMatch(/esperado em tecnicas/);
    expect(refs[1].message).toMatch(/esperado em artefatos/);
  });

  it('turns the fields into relations of the derived question entity, so the technique and artifact pages list the question', () => {
    const kit = loadContent(`${root}content`, 'pt-BR')
      .entities.filter((e) => !e.derived)
      .map((e) => ({ id: e.id, tipo: e.tipo, data: e.data }));
    const files = loadGuideFiles(guideDir(`${root}content`));
    const arquivo = files.find((f) => Array.isArray(f.data.perguntas) && f.data.perguntas.length && f.data.tecnicas === undefined) as (typeof files)[number];
    const pq = (arquivo.data.perguntas as D[])[0];
    pq.responde_com = ['tec_tdd'];
    pq.registra_em = ['spec'];
    const derived = deriveGuideEntities(files, kit, `${root}content`).entities.find((e) => e.id === pq.id);
    expect(derived?.data.relacoes).toEqual(expect.arrayContaining(['[[tec_tdd]]', '[[spec]]']));
  });
});

describe('PERGUNTA_SEM_DESTINO', () => {
  it('covers the linked slice, and the real guide has no missing destination', () => {
    expect(DEMANDAS_COM_DESTINO_OBRIGATORIO).toEqual(['comum', 'feature']);
    expect(codigo(validateGuide(realDoc(), schema, { avisos: true, completude: true }), 'PERGUNTA_SEM_DESTINO')).toEqual([]);
  });

  it('warns about a cited question with neither field once its demand is listed, and not after one field is filled', () => {
    const doc = realDoc();
    const { i, pq } = perguntaDaFeature(doc);
    pq.responde_com = undefined;
    pq.registra_em = undefined;
    const antes = destino(doc, ['feature']).find((p) => p.itemId === pq.id);
    expect(antes).toMatchObject({ code: 'PERGUNTA_SEM_DESTINO', path: `perguntas[${i}]` });
    pq.registra_em = [doc.artefatos[0].id];
    expect(destino(doc, ['feature']).find((p) => p.itemId === pq.id)).toBeUndefined();
  });

  it('ignores questions of demands that are not listed', () => {
    const doc = realDoc();
    const { pq } = perguntaDaFeature(doc);
    expect(destino(doc, ['bug']).find((p) => p.itemId === pq.id)).toBeUndefined();
  });
});
