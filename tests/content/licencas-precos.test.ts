// SPDX-License-Identifier: MIT
import { describe, expect, it } from 'vitest';
import { licencaLivre, planoDeLicenca } from '@lib/catalog/precos/licencas-precos';

describe('planoDeLicenca', () => {
  it('cria plano gratuito marcado como apoio para licença livre do GitHub', () => {
    const p = planoDeLicenca({ origem: 'github', id: 'openai/openai-python', licenca: 'Apache-2.0' }, '2026-12-03');
    expect(p).toMatchObject({ cobranca: 'gratuito', valorUSD: 0, fonte: 'https://github.com/openai/openai-python', data: '2026-12-03' });
    expect(p?.observacao).toContain('Fonte de apoio');
  });

  it('cria plano para pesos abertos do Hugging Face e avisa do custo de rodar', () => {
    const p = planoDeLicenca({ origem: 'hf', id: 'openai/gpt-oss-120b', licenca: 'apache-2.0' }, '2026-12-03');
    expect(p?.fonte).toBe('https://huggingface.co/openai/gpt-oss-120b');
    expect(p?.observacao).toContain('infraestrutura própria');
  });

  it('recusa licença personalizada, ausente ou não livre', () => {
    for (const licenca of ['other', 'NOASSERTION', null, undefined, '', 'llama4', 'BUSL-1.1']) {
      expect(planoDeLicenca({ origem: 'github', id: 'x/y', licenca }, '2026-12-03')).toBeNull();
    }
    expect(licencaLivre('MIT')).toBe('mit');
  });
});
