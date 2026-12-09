// SPDX-License-Identifier: MIT
// Spec correcoes-da-avaliacao, D03: no edge of the flow diagram shows a raw id; the readable label comes from the guide.
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { comRotulosLegiveis, gerarGrafo } from '@lib/flows/graph';
import { gerarDiagramaDoGrafo } from '@lib/flows/mermaid';
import { guideDir, loadGuideDoc } from '@lib/flows/guide';

const ID_CRU = /^[a-z0-9]+(_[a-z0-9]+)+$/;

// One orchestrating lane calls the lane `v` twice; `v` ends in two returns with readable labels.
const guia = () => ({
  demandas: [{ id: 'd', nome: 'Demanda D' }],
  raias: [
    { id: 'o', nome: 'Orquestração', demanda: 'd', cor: '#aabbcc', orquestradora: true },
    { id: 'v', nome: 'Validação', demanda: 'd', cor: '#ccbbaa' },
  ],
  playbooks: [],
  decisoes: [
    { id: 'o_s', raia: 'o', tipo: 'inicio', rotulo: 'Início', proximo: [{ para: 'o_c1' }] },
    {
      id: 'o_c1',
      raia: 'o',
      tipo: 'chamada',
      rotulo: 'Validar a primeira vez',
      raia_chamada: 'v',
      proximo: [
        { para: 'o_c2', condicao: 'aprovado_pelo_time' },
        { para: 'o_e', condicao: 'precisa_de_ajuste' },
      ],
    },
    { id: 'o_c2', raia: 'o', tipo: 'chamada', rotulo: 'Validar de novo', raia_chamada: 'v', proximo: [{ para: 'o_e', condicao: 'aprovado_pelo_time' }] },
    { id: 'o_e', raia: 'o', tipo: 'fim', rotulo: 'Fim', proximo: [] },
    { id: 'v_s', raia: 'v', tipo: 'inicio', rotulo: 'Início', proximo: [{ para: 'v_g' }] },
    {
      id: 'v_g',
      raia: 'v',
      tipo: 'bifurcacao',
      rotulo: 'Está bom?',
      proximo: [
        { para: 'v_ok', condicao: 'sim' },
        { para: 'v_aj', condicao: 'pedir_ajuste' },
      ],
    },
    { id: 'v_ok', raia: 'v', tipo: 'fim', rotulo: 'Aprovado pelo time', retorno: 'aprovado_pelo_time', proximo: [] },
    { id: 'v_aj', raia: 'v', tipo: 'fim', rotulo: 'Precisa de ajuste', retorno: 'precisa_de_ajuste', proximo: [] },
  ],
});

describe('comRotulosLegiveis (D03)', () => {
  const grafo = gerarGrafo(guia(), 'd');
  const legivel = comRotulosLegiveis(grafo);

  it('the raw graph keeps the ids, so the parity with the old generator holds', () => {
    expect(grafo.arestas.some((a) => ID_CRU.test(a.rotulo) || /retorno: [a-z_]+/.test(a.rotulo))).toBe(true);
  });

  it('an edge leaving a call shows the label of the end node of the called lane with that return', () => {
    const rotulos = (o: string, d: string) => (legivel.transicoes ?? []).filter((a) => a.origem === o && a.destino === d).map((a) => a.rotulo);
    expect(rotulos('o_c1', 'o_c2')).toEqual(['Aprovado pelo time']);
    expect(rotulos('o_c1', 'o_e')).toEqual(['Precisa de ajuste']);
  });

  it('a return edge names the call by its label, not by its id', () => {
    const retornos = legivel.arestas.filter((a) => a.origem === 'v_ok').map((a) => a.rotulo);
    expect(retornos.length).toBeGreaterThan(0);
    for (const r of retornos) expect(r).toMatch(/^retorno: (Validar a primeira vez|Validar de novo)$/);
  });

  it('a remaining id-like condition is spelled with spaces', () => {
    expect(legivel.arestas.find((a) => a.origem === 'v_g' && a.destino === 'v_aj')?.rotulo).toBe('pedir ajuste');
  });

  it('the end node no longer shows its return id inside the box', () => {
    expect(legivel.nos.every((n) => n.retorno === undefined)).toBe(true);
    for (const visao of ['visao', 'completo', 'raia:v']) expect(gerarDiagramaDoGrafo(legivel, visao, false).texto).not.toContain('retorno: aprovado');
  });

  it('does not change the graph it receives', () => {
    expect(grafo.nos.find((n) => n.id === 'v_ok')?.retorno).toBe('aprovado_pelo_time');
  });

  it('no edge of the real demands shows a raw id', () => {
    const root = fileURLToPath(new URL('../../', import.meta.url));
    const doc = loadGuideDoc(guideDir(`${root}content`));
    const crus: string[] = [];
    for (const d of doc.demandas.filter((x: { id: string; biblioteca?: boolean }) => x.id !== 'comum' && !x.biblioteca)) {
      const g = comRotulosLegiveis(gerarGrafo(doc, d.id));
      for (const a of [...g.arestas, ...(g.transicoes ?? [])])
        if (ID_CRU.test(a.rotulo) || /\b[a-z]+_[a-z0-9_]+\b/.test(a.rotulo)) crus.push(`${d.id}: ${a.rotulo}`);
    }
    expect(crus).toEqual([]);
  });
});

describe('visoesDoGuia legível (D04)', () => {
  it('a practical guide drawn for the site has no id in the nodes nor in the edges', async () => {
    const { visoesDoGuia } = await import('@lib/flows/mermaid');
    const { readFileSync } = await import('node:fs');
    const { default: matter } = await import('gray-matter');
    const root = fileURLToPath(new URL('../../', import.meta.url));
    const fm = matter(readFileSync(`${root}content/pt-BR/guides/investigar_bug.md`, 'utf8')).data;
    const cru = visoesDoGuia(fm).find((v) => v.visao === 'completo')?.mmd ?? '';
    const site = visoesDoGuia(fm, false, true).find((v) => v.visao === 'completo')?.mmd ?? '';
    expect(cru).toContain('<small><b>dbg_orq_c1</b></small>');
    expect(site).not.toContain('<small><b>');
    expect(site).not.toMatch(/\|"?[a-z0-9]+_[a-z0-9_]+"?\|/);
    expect(visoesDoGuia(fm).find((v) => v.visao === 'completo')?.mmd).toBe(cru);
  });
});
