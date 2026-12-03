// SPDX-License-Identifier: MIT
import { describe, expect, it } from 'vitest';
import { montarFila } from '@lib/catalog/precos/fila-precos';
import type { Sinal } from '@lib/catalog/precos/sinais-precos';

const sinal = (produto: string, tipo: Sinal['tipo']): Sinal => ({ produto, tipo, fonte: 'pricepulse', detalhe: 'x', data: '2026-12-03' });
const base = { sinais: [], vencidos: [], semPlano: [], limite: 10 };

describe('montarFila', () => {
  it('ordena mudança, vencido, descoberta e referências, nesta ordem', () => {
    const f = montarFila({
      ...base,
      sinais: [sinal('d', 'descoberta'), sinal('m', 'mudanca-declarada')],
      vencidos: [{ produto: 'v', data: '2025-01-01' }],
      semPlano: [{ id: 'r', referencias: 9 }],
    });
    expect(f.map((i) => i.produto)).toEqual(['m', 'v', 'd', 'r']);
  });
  it('junta os motivos de um produto e fica com a prioridade mais alta', () => {
    const f = montarFila({ ...base, sinais: [sinal('x', 'descoberta')], semPlano: [{ id: 'x', referencias: 3 }], vencidos: [{ produto: 'x', data: '2025-01-01' }] });
    expect(f).toHaveLength(1);
    expect(f[0]!.prioridade).toBe(1);
    expect(f[0]!.motivos).toHaveLength(3);
  });
  it('desempata por referências e corta no limite', () => {
    const f = montarFila({ ...base, semPlano: [{ id: 'a', referencias: 1 }, { id: 'b', referencias: 7 }, { id: 'c', referencias: 3 }], limite: 2 });
    expect(f.map((i) => i.produto)).toEqual(['b', 'c']);
  });
  it('não enfileira o que está em leitura manual', () => {
    expect(montarFila({ ...base, sinais: [sinal('x', 'mudanca-declarada')], leituraManual: ['x'] })).toEqual([]);
  });
});
