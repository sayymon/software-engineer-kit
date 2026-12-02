// SPDX-License-Identifier: MIT
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { planosPorProduto, precosDoModelo } from '@lib/content/site';
import { Plano, PrecosProduto } from '@lib/schema/planos';

const base = { fonte: 'https://exemplo.dev/precos', data: '2026-11-21' };

describe('plano de preço', () => {
  it('gratuito tem valor 0 e não tem unidade', () => {
    expect(Plano.safeParse({ cobranca: 'gratuito', valorUSD: 0, ...base }).success).toBe(true);
    expect(Plano.safeParse({ cobranca: 'gratuito', valorUSD: 5, ...base }).success).toBe(false);
    expect(Plano.safeParse({ cobranca: 'gratuito', valorUSD: 0, unidade: 'mes', ...base }).success).toBe(false);
  });

  it('plano pago declara a unidade, de uma lista fechada', () => {
    expect(Plano.safeParse({ cobranca: 'assinatura', valorUSD: 20, unidade: 'usuario-mes', ...base }).success).toBe(true);
    expect(Plano.safeParse({ cobranca: 'assinatura', valorUSD: 20, ...base }).success).toBe(false);
    expect(Plano.safeParse({ cobranca: 'assinatura', valorUSD: 20, unidade: 'por lua cheia', ...base }).success).toBe(false);
  });

  it('exige fonte https e data ISO', () => {
    expect(Plano.safeParse({ cobranca: 'gratuito', valorUSD: 0, fonte: 'http://x.dev', data: '2026-11-21' }).success).toBe(false);
    expect(Plano.safeParse({ cobranca: 'gratuito', valorUSD: 0, fonte: base.fonte, data: '21/11/2026' }).success).toBe(false);
  });

  it('o arquivo do produto exige id minúsculo e ao menos um plano', () => {
    const plano = { cobranca: 'gratuito', valorUSD: 0, ...base };
    expect(PrecosProduto.safeParse({ produto: 'x', planos: [plano] }).success).toBe(true);
    expect(PrecosProduto.safeParse({ produto: 'X', planos: [plano] }).success).toBe(false);
    expect(PrecosProduto.safeParse({ produto: 'x', planos: [] }).success).toBe(false);
  });

  it('o mesmo modelo tem preço por produto que o vende', () => {
    const raiz = mkdtempSync(join(tmpdir(), 'precos-'));
    const grava = (rel: string, produto: string, valorUSD: number) => {
      mkdirSync(join(raiz, 'data/precos', rel), { recursive: true });
      const plano = { nome: 'entrada', modelo: 'm1', cobranca: 'por-uso', valorUSD, unidade: '1m-tokens', ...base };
      writeFileSync(join(raiz, 'data/precos', rel, `${produto}.json`), JSON.stringify({ produto, planos: [plano] }));
    };
    grava('anthropic', 'claude-api', 3);
    grava('openrouter', 'openrouter', 3.3);
    const planos = planosPorProduto(raiz);
    expect([...planos.keys()].sort()).toEqual(['claude-api', 'openrouter']);
    const donos = precosDoModelo(planos, 'm1').map((d) => [d.produto, d.planos[0]!.valorUSD]);
    expect(donos).toEqual([
      ['claude-api', 3],
      ['openrouter', 3.3],
    ]);
    expect(precosDoModelo(planos, 'outro')).toEqual([]);
    expect(planosPorProduto(join(raiz, 'vazio')).size).toBe(0);
  });
});
