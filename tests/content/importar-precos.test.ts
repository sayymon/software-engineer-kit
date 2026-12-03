// SPDX-License-Identifier: MIT
import { describe, expect, it } from 'vitest';
import { comparar, montarPlano, trocarPlano, selecionarAws, selecionarAzure, selecionarGcp, type Entrada, type ItemAzure, type OfertaAws, type SkuGcp } from '@lib/catalog/precos/importar-precos';

const base: Entrada = { produto: 'amazon_sqs', provedor: 'aws', oferta: 'AWSQueueService', regiao: 'us-east-1', filtro: { usagetype: '^Requests-Tier1$' }, escala: 1_000_000, plano: { nome: 'Fila padrão', cobranca: 'por-uso', unidade: '1m-requisicoes' }, observacao: 'por milhão de requisições' };
const dim = (usd: string, begin = '0') => ({ unit: 'Requests', description: 'req', beginRange: begin, endRange: 'Inf', pricePerUnit: { USD: usd } });
const oferta: OfertaAws = {
  products: { A: { attributes: { usagetype: 'Requests-Tier1' } }, B: { attributes: { usagetype: 'Requests-FIFO-Tier1' } } },
  terms: { OnDemand: { A: { t: { priceDimensions: { d1: dim('0.0000000000', '0'), d2: dim('0.0000004000', '0') } } }, B: { t: { priceDimensions: { d: dim('0.0000005000') } } } } },
};

describe('selecionarAws', () => {
  it('pega a dimensão paga do produto filtrado e ignora a gratuita', () => {
    expect(selecionarAws(oferta, base).valor).toBe(0.0000004);
  });
  it('falha quando o filtro não acha nada ou acha preços diferentes', () => {
    expect(() => selecionarAws(oferta, { ...base, filtro: { usagetype: 'inexistente' } })).toThrow(/nenhuma dimensão/);
    expect(() => selecionarAws(oferta, { ...base, filtro: { usagetype: 'Requests' } })).toThrow(/2 preços diferentes/);
  });
});

describe('selecionarAzure', () => {
  const itens: ItemAzure[] = [
    { retailPrice: 0.013441, unitOfMeasure: '1/Hour', productName: 'Service Bus', skuName: 'Standard', meterName: 'Standard Base Unit' },
    { retailPrice: 0.9275, unitOfMeasure: '1/Hour', productName: 'Service Bus', skuName: 'Premium', meterName: 'Premium Messaging Unit' },
  ];
  it('filtra por sku e medidor', () => {
    const e: Entrada = { ...base, provedor: 'azure', oferta: 'Service Bus', regiao: 'eastus', filtro: { skuName: '^Standard$', meterName: 'Base Unit' }, plano: { nome: 'Standard', cobranca: 'assinatura', unidade: 'hora' } };
    expect(selecionarAzure(itens, e).valor).toBe(0.013441);
  });
});

describe('montarPlano e comparar', () => {
  const plano = montarPlano(base, { valor: 0.0000004, unidadeApi: 'Requests', descricao: 'req' }, '2026-12-03', 'https://exemplo.dev/index.json');
  it('escala o preço e anota a fonte na observação', () => {
    expect(plano.valorUSD).toBe(0.4);
    expect(plano.observacao).toContain('API de preços oficial da AWS');
    expect(plano.observacao).toContain('us-east-1');
  });
  it('compara sem sobrescrever', () => {
    expect(comparar(undefined, plano).estado).toBe('sem-gravado');
    expect(comparar([plano], plano).estado).toBe('igual');
    expect(comparar([{ ...plano, valorUSD: 0.5 }], plano)).toEqual({ estado: 'diferente', gravado: 0.5, novo: 0.4 });
  });
});

describe('trocarPlano', () => {
  const novo = montarPlano(base, { valor: 0.0000005, unidadeApi: 'Requests', descricao: 'req' }, '2026-12-10', 'https://exemplo.dev/index.json');
  const outro = montarPlano({ ...base, plano: { ...base.plano, nome: 'Fila FIFO' } }, { valor: 0.0000005, unidadeApi: 'Requests', descricao: 'req' }, '2026-11-01', 'https://exemplo.dev/index.json');
  const antigo = montarPlano(base, { valor: 0.0000004, unidadeApi: 'Requests', descricao: 'req' }, '2026-11-01', 'https://exemplo.dev/index.json');
  it('troca só o plano de mesmo nome e mantém a ordem', () => {
    const r = trocarPlano([outro, antigo], novo);
    expect(r.map((p) => p.nome)).toEqual(['Fila FIFO', 'Fila padrão']);
    expect(r[1]).toMatchObject({ valorUSD: 0.5, data: '2026-12-10' });
    expect(r[0]).toBe(outro);
  });
  it('falha quando o plano não existe', () => {
    expect(() => trocarPlano([outro], novo)).toThrow(/não há plano/);
  });
});

describe('selecionarGcp', () => {
  const sku = (description: string, regioes: string[], tiers: Array<[number, number]>, unit = 'GiBy.mo'): SkuGcp => ({
    description,
    category: { resourceGroup: 'Storage', usageType: 'OnDemand' },
    serviceRegions: regioes,
    pricingInfo: [{ pricingExpression: { usageUnit: unit, tieredRates: tiers.map(([inicio, nanos]) => ({ startUsageAmount: inicio, unitPrice: { units: '0', nanos } })) } }],
  });
  const e: Entrada = { ...base, produto: 'google_bigquery', provedor: 'gcp', oferta: 'BigQuery', regiao: 'us-central1', filtro: { description: '^Active Logical Storage' }, escala: 1, plano: { nome: 'Armazenamento', cobranca: 'por-uso', unidade: 'gb' } };
  it('pega a primeira faixa paga da região e converte nanos', () => {
    const r = selecionarGcp([sku('Active Logical Storage (us-central1)', ['us-central1'], [[0, 0], [10, 20_000_000]]), sku('Active Logical Storage (europe-west1)', ['europe-west1'], [[0, 90_000_000]])], e);
    expect(r.valor).toBeCloseTo(0.02, 9);
    expect(r.unidadeApi).toBe('GiBy.mo');
  });
  it('respeita a faixa pedida e falha sem SKU', () => {
    const s = sku('Active Logical Storage', ['us-central1'], [[0, 10_000_000], [100, 5_000_000]]);
    expect(selecionarGcp([s], { ...e, faixaInicial: 100 }).valor).toBeCloseTo(0.005, 9);
    expect(() => selecionarGcp([s], { ...e, filtro: { description: 'inexistente' } })).toThrow(/nenhuma dimensão/);
  });
});
