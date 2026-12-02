// SPDX-License-Identifier: MIT
import { describe, expect, it } from 'vitest';
import { cobertura, contarReferencias, planosDesatualizados } from '@lib/content/cobertura-precos';
import type { Plano } from '@lib/schema/planos';
import type { LoadedEntity } from '@lib/content';

const base = { fonte: 'https://exemplo.dev/precos' };
const plano = (data: string, modelo?: string): Plano => ({ cobranca: 'gratuito', valorUSD: 0, data, ...base, ...(modelo ? { modelo } : {}) });
const nota = (id: string, tipo: string, data: Record<string, unknown> = {}, body = ''): LoadedEntity => ({ id, tipo, data: { id, tipo, nome: id, ...data }, body }) as unknown as LoadedEntity;

describe('cobertura de precos', () => {
  const entidades = [
    nota('com', 'ferramenta'),
    nota('antigo', 'ferramenta', { precoUSD: 9 }),
    nota('sem', 'ferramenta'),
    nota('m1', 'modelo'),
    nota('m2', 'modelo'),
    nota('guia', 'guia-pratico', {}, 'Use [[antigo]] e [[antigo]] com [[sem]].'),
    nota('outra', 'guia-pratico', { ferramentas: ['[[antigo]]', 'tabela:linha1'] }),
  ];
  const linhas = [
    { id: 'linha1', preco: { status: 'verificado' } },
    { id: 'linha2', preco: { status: 'nao-verificado' } },
  ];
  const planos = new Map([['com', [plano('2026-11-01')]], ['api', [plano('2026-11-01', 'm1')]]]);
  const c = cobertura(entidades, linhas, planos);
  const de = (id: string) => c.find((l) => l.id === id)!;

  it('classifica o estado do preço de ferramenta, modelo e linha', () => {
    expect(de('com').estado).toBe('com-plano');
    expect(de('antigo').estado).toBe('so-campo-antigo');
    expect(de('sem').estado).toBe('nao-verificado');
    expect(de('m1').estado).toBe('com-plano');
    expect(de('m2').estado).toBe('nao-verificado');
    expect(de('linha1').estado).toBe('so-campo-antigo');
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
});
