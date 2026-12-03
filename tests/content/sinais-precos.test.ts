// SPDX-License-Identifier: MIT
import { describe, expect, it } from 'vitest';
import { casarPricePulse, sinalDoVerifiedPricing, valoresEmDolar } from '@lib/catalog/precos/sinais-precos';
import type { Plano } from '@lib/catalog/schema/planos';

const plano = (valorUSD: number, data = '2026-01-10'): Plano => ({ nome: 'Pro', cobranca: 'assinatura', valorUSD, unidade: 'usuario-mes', fonte: 'https://x.dev/p', data });
const notion = { slug: 'notion', name: 'Notion', url: 'notion.so/pricing', last_change: '2026-03', summary: 'Plus de 8 para 10' };

describe('casarPricePulse', () => {
  it('sinaliza mudança depois da data do plano gravado', () => {
    const r = casarPricePulse([notion], [{ id: 'notion' }], new Map([['notion', [plano(8)]]]), '2026-12-03');
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({ produto: 'notion', tipo: 'mudanca-declarada', fonte: 'pricepulse' });
  });
  it('ignora mudança anterior à leitura que já temos', () => {
    expect(casarPricePulse([notion], [{ id: 'notion' }], new Map([['notion', [plano(10, '2026-06-01')]]]), '2026-12-03')).toEqual([]);
  });
  it('casa pelo domínio e trata produto sem plano como descoberta', () => {
    const r = casarPricePulse([notion], [{ id: 'notion_app', site: 'https://www.notion.so/product' }], new Map(), '2026-12-03');
    expect(r[0]).toMatchObject({ produto: 'notion_app', tipo: 'descoberta' });
  });
  it('não inventa casamento', () => {
    expect(casarPricePulse([notion], [{ id: 'outro' }], new Map(), 'd')).toEqual([]);
  });
});

describe('valoresEmDolar', () => {
  it('guarda só dólar positivo, sem repetir', () => {
    expect(valoresEmDolar([{ amount: '19.99', currency: 'USD' }, { amount: '19.99', currency: '$' }, { amount: '0', currency: 'USD' }, { amount: '18', currency: 'EUR' }, { amount: null, currency: 'USD' }])).toEqual([19.99]);
  });
});

describe('sinalDoVerifiedPricing', () => {
  it('não sinaliza quando algum valor bate com um plano pago em 5%', () => {
    expect(sinalDoVerifiedPricing('zapier', [plano(19.99)], [19.99, 69], '2026-12-03')).toBeNull();
    expect(sinalDoVerifiedPricing('zapier', [plano(20)], [19.99], '2026-12-03')).toBeNull();
  });
  it('sinaliza divergência quando nenhum valor bate', () => {
    expect(sinalDoVerifiedPricing('x', [plano(20)], [30], 'd')).toMatchObject({ tipo: 'divergencia' });
  });
  it('sinaliza descoberta para produto sem plano e nada sem valor em dólar', () => {
    expect(sinalDoVerifiedPricing('datadog', undefined, [15, 23], 'd')).toMatchObject({ tipo: 'descoberta' });
    expect(sinalDoVerifiedPricing('heap', undefined, [], 'd')).toBeNull();
  });
});
