// SPDX-License-Identifier: MIT
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { planosPorId } from '../../lib/content/site';
import { Plano, PrecosArquivo } from '../../lib/schema/planos';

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

  it('o arquivo de preços exige id minúsculo e ao menos um plano', () => {
    const plano = { cobranca: 'gratuito', valorUSD: 0, ...base };
    expect(PrecosArquivo.safeParse([{ id: 'x', planos: [plano] }]).success).toBe(true);
    expect(PrecosArquivo.safeParse([{ id: 'X', planos: [plano] }]).success).toBe(false);
    expect(PrecosArquivo.safeParse([{ id: 'x', planos: [] }]).success).toBe(false);
  });

  it('planosPorId junta os arquivos de todos os grupos', () => {
    const raiz = mkdtempSync(join(tmpdir(), 'precos-'));
    mkdirSync(join(raiz, 'data/precos'), { recursive: true });
    const plano = { cobranca: 'gratuito', valorUSD: 0, ...base };
    writeFileSync(join(raiz, 'data/precos/a.json'), JSON.stringify([{ id: 'um', planos: [plano] }]));
    writeFileSync(join(raiz, 'data/precos/b.json'), JSON.stringify([{ id: 'dois', planos: [plano] }]));
    expect([...planosPorId(raiz).keys()].sort()).toEqual(['dois', 'um']);
    expect(planosPorId(join(raiz, 'vazio')).size).toBe(0);
  });
});
