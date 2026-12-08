// SPDX-License-Identifier: MIT
// correcoes-da-avaliacao, lote conteúdo: regras do guia real que os defeitos D29 e D30 quebravam.
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { normalizarTexto } from '@lib/common/texto';
import { loadGuideDoc } from '@lib/flows/guide/load';

const doc = loadGuideDoc(join(__dirname, '../../content/guide')) as unknown as {
  ritos: Array<{ id: string; nivel?: string; acontece_em?: string[] }>;
  papeis: Array<{ id: string; nome: string }>;
  [chave: string]: unknown;
};

type Subtarefa = { id: string; rotulo: string; papel?: string };
type No = { id: string; raia: string; subtarefas?: Subtarefa[] };

/** Nodes of every demand (`decisoes`), by id, with the demand of their lane. */
function nosPorDemanda(): Map<string, No & { demanda: string }> {
  const { raias, decisoes } = doc as unknown as { raias: Array<{ id: string; demanda: string }>; decisoes: No[] };
  const demandaDaRaia = new Map(raias.map((r) => [r.id, r.demanda]));
  return new Map(decisoes.map((n) => [n.id, { ...n, demanda: demandaDaRaia.get(n.raia) ?? '' }]));
}

describe('D29: ritos de programa', () => {
  // Decisão do dono (2026-12-07) para os dois ritos do defeito; os demais ritos de programa seguem para decisão.
  it('PI Planning e Inspect & Adapt acontecem só em nós da demanda programa', () => {
    const nos = nosPorDemanda();
    expect(nos.size).toBeGreaterThan(100);
    const fora = doc.ritos
      .filter((r) => r.id === 'rito_pi_planning' || r.id === 'rito_inspect_adapt')
      .flatMap((r) => (r.acontece_em ?? []).filter((id) => nos.get(id)?.demanda !== 'programa').map((id) => `${r.id} em ${id}`));
    expect(fora).toEqual([]);
  });
});

describe('D30: quem avisa não é o avisado', () => {
  it('nenhuma subtarefa manda o próprio papel responsável avisar a si mesmo', () => {
    const palavra = new Map(doc.papeis.map((p) => [p.id, normalizarTexto(p.nome).split(/\s+/)[0]]));
    const achados: string[] = [];
    for (const n of nosPorDemanda().values())
      for (const st of n.subtarefas ?? []) {
        const alvo = st.papel && palavra.get(st.papel);
        const rotulo = normalizarTexto(st.rotulo);
        if (alvo && /\b(avis|inform|notific|comunic)\w*\b/.test(rotulo) && new RegExp(`\\b${alvo}\\b`).test(rotulo)) achados.push(`${st.id}: ${st.rotulo}`);
      }
    expect(achados).toEqual([]);
  });
});
