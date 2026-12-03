// SPDX-License-Identifier: MIT
import { describe, expect, it } from 'vitest';
import { extrairCandidatos, montarProposta, numero } from '@lib/catalog/precos/propor-precos';

describe('numero', () => {
  it('lê os formatos pt-BR e en-US', () => {
    expect(numero('1.299,50')).toBe(1299.5);
    expect(numero('1,299.50')).toBe(1299.5);
    expect(numero('7.25')).toBe(7.25);
    expect(numero('1.299')).toBe(1299);
    expect(numero('19')).toBe(19);
    expect(numero('0.025')).toBe(0.025);
  });
});

describe('extrairCandidatos', () => {
  const datadog = 'Pro STARTING AT $ 15 Per host, per month* Centralize *Billed annually or $18 on-demand START FREE TRIAL Enterprise STARTING AT $ 23 Per host, per month*';
  it('acha valor, moeda e plano provável', () => {
    const c = extrairCandidatos(datadog);
    expect(c[0]).toMatchObject({ moeda: 'USD', valor: 15, nomeProvavel: 'Pro' });
    expect(c.some((x) => x.valor === 23 && x.nomeProvavel === 'Enterprise')).toBe(true);
  });
  it('marca preço promocional ao lado do preço cheio', () => {
    const c = extrairCandidatos('Pro Drive productivity $7.25$4.35 USD per user / month, when paying yearly');
    expect(c).toHaveLength(2);
    expect(c.every((x) => x.promocional)).toBe(true);
  });
  it('mantém valores pequenos com muitas casas e milhares', () => {
    const c = extrairCandidatos('CPU (per vCPU-second) $0.000018 e $1,299.50 e $0.025 / 1,000 count');
    expect(c.map((x) => x.valor)).toEqual([0.000018, 1299.5, 0.025]);
  });
  it('separa a moeda', () => {
    const c = extrairCandidatos('Standard R$ 105 /mês por usuário e €18 e £9');
    expect(c.map((x) => x.moeda)).toEqual(['BRL', 'EUR', 'GBP']);
  });
});

describe('montarProposta', () => {
  it('descarta página em reais', () => {
    const p = montarProposta('docusign', 'https://x', '2026-12-02', 'Personal R$ 45 /mês Standard R$ 105 /mês Pro R$ 170 /mês', 200);
    expect(p.status).toBe('moeda-errada');
    expect(p.candidatos).toHaveLength(0);
    expect(p.descartados.naoDolar).toBe(3);
  });
  it('mantém só dólar quando a página é em dólar', () => {
    const p = montarProposta('zapier', 'https://x', '2026-12-02', 'Free $0 /month Professional Starting from $19.99 /month Team $69 /month', 200);
    expect(p.status).toBe('candidatos');
    expect(p.candidatos.map((c) => c.valor)).toEqual([0, 19.99, 69]);
  });
  it('distingue bloqueio, erro e página sem preço', () => {
    expect(montarProposta('a', 'u', 'd', null, 403).status).toBe('bloqueada');
    expect(montarProposta('a', 'u', 'd', null, 0).status).toBe('erro');
    expect(montarProposta('a', 'u', 'd', 'Contact sales for pricing', 200).status).toBe('sem-preco');
  });
});
