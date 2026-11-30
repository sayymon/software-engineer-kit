// SPDX-License-Identifier: MIT
// spec fluxo-de-demanda, Requirement 4: the "Por papel" (swimlane) and "Linha da demanda" (timeline) views come from the guide.
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { guideDir, loadGuideDoc } from '../../lib/guide';
import { gerarLinhaDaDemanda, gerarPorPapel } from '../../lib/flow-mermaid/vistas';
import { mostrarIdNoRotulo, gerarDiagramaDoGrafo } from '../../lib/flow-mermaid';
import { gerarGrafo } from '../../lib/flow-graph';

const doc = loadGuideDoc(guideDir(resolve('content'))) as Record<string, any>;
const demandas: string[] = doc.demandas.filter((d: any) => d.biblioteca !== true).map((d: any) => d.id);

describe('Por papel (swimlane-beta)', () => {
  const texto = gerarPorPapel(doc, 'feature', 'feat_lev');

  it('has one band per role, with the roles of the Subtarefas', () => {
    expect(texto.startsWith('swimlane-beta\n')).toBe(true);
    for (const papel of ['PM', 'Arquiteto de Software', 'Designer', 'Engenharia de dados', 'QA', 'Tech Lead']) expect(texto).toContain(`["${papel}"]`);
  });

  it('ties each Subtarefa to its task with a dashed arrow and marks the conditional ones', () => {
    expect(texto).toContain('feat_lev_t1 -.-> feat_lev_t1_st7');
    expect(texto).toContain('("◆ Validar as percepções com dados")');
  });

  it('keeps the transitions of the lane with their conditions', () => {
    expect(texto).toContain('feat_lev_g1 -->|"sim"| feat_lev_t3');
  });

  it('exists for every lane of every demand', () => {
    for (const d of demandas) for (const r of doc.raias.filter((x: any) => x.demanda === d)) expect(gerarPorPapel(doc, d, r.id)).toMatch(/^swimlane-beta\n/);
  });
});

describe('Linha da demanda (timeline)', () => {
  it('lists the working lanes in flow order, without the orchestration lane', () => {
    const linhas = gerarLinhaDaDemanda(doc, 'feature').split('\n');
    expect(linhas[0]).toBe('timeline');
    expect(linhas[1]).toBe('  title Feature');
    expect(linhas[2]).toMatch(/^ {2}Entendimento da necessidade e contexto : Registro da necessidade/);
    expect(linhas.some((l) => l.includes('Orquestração'))).toBe(false);
  });

  it('never has a colon inside a name and counts what passes six artifacts', () => {
    for (const d of demandas)
      for (const l of gerarLinhaDaDemanda(doc, d).split('\n').slice(2)) {
        const partes = l.split(' : ');
        expect(partes.length).toBeLessThanOrEqual(7);
        for (const p of partes) expect(p.includes(':')).toBe(false);
      }
  });
});

describe('labels without the id (spec fluxo-de-demanda, 2.1)', () => {
  it('drops the id only when the site asks, and restores the default', () => {
    const grafo = gerarGrafo(doc, 'feature');
    expect(gerarDiagramaDoGrafo(grafo, 'visao').texto).toContain('<small><b>');
    mostrarIdNoRotulo(false);
    try {
      expect(gerarDiagramaDoGrafo(grafo, 'completo').texto).not.toMatch(/<small><b>feat_/);
    } finally {
      mostrarIdNoRotulo(true);
    }
  });
});
