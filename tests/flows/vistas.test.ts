// SPDX-License-Identifier: MIT
// spec fluxo-de-demanda, Requirement 4: the "Linha da demanda" (timeline), the branch strategy and the task diagrams come from the guide.
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { guideDir, loadGuideDoc } from '../../lib/guide';
import { gerarDiagramaDaTarefa, gerarEstrategiaDeBranch, gerarLinhaDaDemanda } from '../../lib/flow-mermaid/vistas';
import { mostrarIdNoRotulo, gerarDiagramaDoGrafo } from '../../lib/flow-mermaid';
import { gerarGrafo } from '../../lib/flow-graph';

const doc = loadGuideDoc(guideDir(resolve('content'))) as Record<string, any>;
const demandas: string[] = doc.demandas.filter((d: any) => d.biblioteca !== true).map((d: any) => d.id);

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

describe('Estratégia de branch (gitGraph)', () => {
  it('every demand has one, with its why', () => {
    for (const d of doc.demandas.filter((x: any) => x.biblioteca !== true)) {
      expect(typeof d.estrategia_de_branch?.porque).toBe('string');
      expect(gerarEstrategiaDeBranch(d)).toMatch(/^gitGraph\n/);
    }
  });

  it('the incident hotfix leaves from the production tag and goes back to main', () => {
    const texto = gerarEstrategiaDeBranch(doc.demandas.find((d: any) => d.id === 'incidente'));
    expect(texto).toContain('commit id: "versão em produção" tag: "v1.4.0"\n  branch hotfix/sev1');
    expect(texto).toContain('merge hotfix/sev1 id: "hotfix de volta à main"');
  });
});

describe('diagrama da tarefa', () => {
  const no = (id: string) => doc.decisoes.find((n: any) => n.id === id);

  it('ishikawa: the problem, then each category with its causes', () => {
    const linhas = gerarDiagramaDaTarefa(no('bug_cor_t1')).split('\n');
    expect(linhas[0]).toBe('ishikawa-beta');
    expect(linhas[1]).toBe('    Defeito reproduzido, causa desconhecida');
    expect(linhas).toContain('        Mudança recente apontada pelo bisect');
  });

  it('cynefin: every domain, items quoted inside theirs', () => {
    const texto = gerarDiagramaDaTarefa(no('feat_lev_t1'));
    for (const d of ['complex', 'complicated', 'clear', 'chaotic']) expect(texto).toContain(`\n  ${d}\n`);
    expect(texto).toContain('  complex\n    "Necessidade incerta: 5 porquês e Event Storming"');
  });

  it('agentflow: the role names the flow, steps chained with their shapes', () => {
    const texto = gerarDiagramaDaTarefa(no('com_dea_t2'), (id) => (id === 'dev' ? 'Dev' : id));
    expect(texto).toContain('flow agente["Dev"]');
    expect(texto).toContain('p2["Rodar testes e linters"]@{ shape: tool }');
    expect(texto).toContain('p0 --> p1 --> p2 --> p3 --> p4');
  });

  it('a task without diagram gives nothing', () => {
    expect(gerarDiagramaDaTarefa(no('feat_lev_t2'))).toBe('');
  });
});
