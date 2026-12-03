// SPDX-License-Identifier: MIT
import { describe, expect, it } from 'vitest';
import { cobertura, contarReferencias, frescorPorSegmento, planosDesatualizados } from '@lib/catalog/precos/cobertura-precos';
import type { Plano } from '@lib/catalog/schema/planos';
import type { LoadedEntity } from '@lib/kit';

const base = { fonte: 'https://exemplo.dev/precos' };
const plano = (data: string, modelo?: string): Plano => ({ cobranca: 'gratuito', valorUSD: 0, data, ...base, ...(modelo ? { modelo } : {}) });
const nota = (id: string, tipo: string, data: Record<string, unknown> = {}, body = ''): LoadedEntity => ({ id, tipo, data: { id, tipo, nome: id, ...data }, body }) as unknown as LoadedEntity;

describe('cobertura de precos', () => {
  const entidades = [
    nota('com', 'ferramenta'),
    nota('antigo', 'ferramenta'),
    nota('sem', 'ferramenta'),
    nota('m1', 'modelo'),
    nota('m2', 'modelo'),
    nota('guia', 'guia-pratico', {}, 'Use [[antigo]] e [[antigo]] com [[sem]].'),
    nota('outra', 'guia-pratico', { ferramentas: ['[[antigo]]', 'tabela:linha1'] }),
  ];
  const linhas = [
    { id: 'linha1' },
    { id: 'linha2' },
  ];
  const planos = new Map([['com', [plano('2026-11-01')]], ['api', [plano('2026-11-01', 'm1')]]]);
  const c = cobertura(entidades, linhas, planos);
  const de = (id: string) => c.find((l) => l.id === id)!;

  it('classifica o estado do preço de ferramenta, modelo e linha', () => {
    expect(de('com').estado).toBe('com-plano');
    expect(de('antigo').estado).toBe('nao-verificado');
    expect(de('sem').estado).toBe('nao-verificado');
    expect(de('m1').estado).toBe('com-plano');
    expect(de('m2').estado).toBe('nao-verificado');
    expect(de('linha1').estado).toBe('nao-verificado');
    expect(de('linha2').estado).toBe('nao-verificado');
  });

  it('conta uma nota por produto, mesmo com a menção repetida', () => {
    expect(de('antigo').referencias).toBe(2);
    expect(de('sem').referencias).toBe(1);
    expect(de('linha1').referencias).toBe(1);
    expect(contarReferencias(entidades).get('guia')).toBeUndefined();
  });

  it('aponta planos com mais de 180 dias', () => {
    const lista = new Map([['velho', [plano('2026-01-01'), plano('2026-11-01')]], ['novo', [plano('2026-11-01')]]]);
    expect(planosDesatualizados(lista, new Date('2026-12-02'))).toEqual([{ produto: 'velho', data: '2026-01-01' }]);
  });

  it('agrupa o frescor por segmento nas faixas de 90, 180 e 365 dias', () => {
    const l = [
      { id: 'a', tipo: 'ferramenta', segmento: 's1', estado: 'com-plano', referencias: 1 },
      { id: 'b', tipo: 'ferramenta', segmento: 's1', estado: 'com-plano', referencias: 5 },
      { id: 'c', tipo: 'ferramenta', segmento: 's2', estado: 'com-plano', referencias: 2 },
    ] as Parameters<typeof frescorPorSegmento>[0];
    const mapa = new Map([['a', [plano('2026-08-01')]], ['b', [plano('2025-10-01')]], ['c', [plano('2026-11-30')]]]);
    const r = frescorPorSegmento(l, mapa, new Date('2026-12-02'));
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({ segmento: 's1', acima90: 2, acima180: 1, acima365: 1 });
    expect(r[0]!.produtos.map((p) => p.produto)).toEqual(['b', 'a']);
  });
});
