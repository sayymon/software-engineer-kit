// SPDX-License-Identifier: MIT
import { globSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';
import { describe, expect, it } from 'vitest';
import { checkDoc, validateAgainstSchema, type Doc } from '@lib/flows';
import { guideDir, loadGuideDoc } from '@lib/flows/guide';
import { guideProblems } from '../../tools/validate/checks/flows';
const root = fileURLToPath(new URL('../../', import.meta.url));
const schema = JSON.parse(readFileSync(`${root}schema/flows.schema.json`, 'utf8')) as object;
const doc = () => structuredClone(loadGuideDoc(guideDir(`${root}content`))) as Doc;
/** Items of a list summed over every guide file as written on disk, so the merge is checked without fixed counts. */
const rawCount = (list: string) =>
  globSync('**/*.yaml', { cwd: guideDir(`${root}content`) })
    .map((f) => parse(readFileSync(`${guideDir(`${root}content`)}/${f}`, 'utf8')) as Record<string, unknown>)
    .reduce((n, data) => n + (Array.isArray(data?.[list]) ? (data[list] as unknown[]).length : 0), 0);
describe('guide flows', () => {
  it('has the common library plus the 20 demands, in the declared order', () => {
    const d = doc();
    expect(d.demandas.map((x: Doc) => x.id)).toEqual([
      'comum',
      'feature',
      'bug',
      'incidente',
      'chore',
      'seguranca',
      'spike',
      'divida_tecnica',
      'infraestrutura',
      'teste_qa',
      'documentacao',
      'migracao',
      'descontinuacao',
      'proposta',
      'apresentacao',
      'mentoria',
      'sustentacao_de_produto',
      'formacao_de_time',
      'criacao_de_unidade',
      'projeto',
      'programa',
    ]);
  });
  it('lists execution demands before projeto and programa, as the grouped selector shows them (spec hierarquia-de-demandas, P4)', () => {
    const niveis: string[] = doc()
      .demandas.filter((x: Doc) => x.id !== 'comum')
      .map((x: Doc) => (x.nivel ?? 'execucao') as string);
    const primeiraOrquestradora = niveis.findIndex((n) => n !== 'execucao');
    expect(niveis.slice(primeiraOrquestradora).every((n) => n !== 'execucao')).toBe(true);
  });
  it('validates against the vendored JSON Schema and the cross-reference rules', () => {
    const d = doc();
    expect(validateAgainstSchema(d, schema)).toEqual([]);
    expect(checkDoc(d)).toEqual([]);
    expect(d.raias.length).toBe(rawCount('raias'));
    expect(d.decisoes.length).toBe(rawCount('decisoes'));
  });
  it('carries the guide catalog: techniques, requirements, rituals and questions of every file', () => {
    const d = doc();
    expect(d.tecnicas.length).toBe(rawCount('tecnicas'));
    expect(d.tecnicas.map((t: Doc) => t.id)).toContain('tec_circuit_breaker');
    expect(d.requisitos.length).toBe(rawCount('requisitos'));
    expect(d.ritos.length).toBe(rawCount('ritos'));
    expect(d.perguntas.length).toBe(rawCount('perguntas'));
  });
  it('detects a transition to a missing node', () => {
    const d = doc();
    d.decisoes[0].proximo[0] = { para: 'no_inexistente', condicao: '' };
    expect(checkDoc(d).map((i) => i.code)).toContain('TRANSICAO_INVALIDA');
  });
  it('detects a call whose exits do not match the returns of the called lane', () => {
    const d = doc();
    const call = d.decisoes.find((n: Doc) => n.tipo === 'chamada');
    call.proximo = call.proximo.slice(1);
    expect(checkDoc(d).map((i) => i.code)).toContain('RETORNOS_INCOMPATIVEIS');
  });
  it('detects a second orchestrator, a call cycle and a broken reference', () => {
    const d = doc();
    const feature = d.raias.filter((r: Doc) => r.demanda === 'feature' && !r.orquestradora)[0];
    feature.orquestradora = true;
    expect(checkDoc(d).map((i) => i.code)).toContain('ORQUESTRADORA');
    const e = doc();
    e.playbooks[0].tecnicas = ['tec_que_nao_existe'];
    expect(checkDoc(e).map((i) => i.code)).toContain('REF_QUEBRADA');
    const f = doc();
    const orq = f.raias.find((r: Doc) => r.demanda === 'bug' && r.orquestradora);
    const other = f.decisoes.find((n: Doc) => n.tipo === 'chamada' && n.raia === orq.id);
    const target = f.raias.find((r: Doc) => r.id === other.raia_chamada);
    const back = f.decisoes.find((n: Doc) => n.raia === target.id && n.tipo === 'tarefa');
    back.tipo = 'chamada';
    back.raia_chamada = orq.id;
    expect(checkDoc(f).map((i) => i.code)).toContain('CHAMADA_CICLO');
  });
  it('the schema rejects a source with an extra key', () => {
    const d = doc();
    d.tecnicas[0].chave_inventada = 1;
    d.requisitos[0].nome = 7;
    expect(validateAgainstSchema(d, schema).length).toBeGreaterThan(0);
  });
});
describe('flows check is strict', () => {
  it('the real guide has no problems, warnings included', () => {
    expect(guideProblems(doc(), schema)).toEqual([]);
  });
  it('a warning in the guide makes the check problems non-empty', () => {
    const d = doc();
    const i = d.decisoes.findIndex((n: Doc) => n.tipo === 'tarefa');
    d.decisoes[i].estado = { ...d.decisoes[i].estado, var_fantasma: 'x' };
    expect(checkDoc(d)).toEqual([]); // no error-level rule fires
    expect(guideProblems(d, schema).join('\n')).toContain('VAR_NAO_DECLARADA (aviso)');
  });
});
