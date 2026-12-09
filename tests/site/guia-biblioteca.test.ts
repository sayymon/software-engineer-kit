// SPDX-License-Identifier: MIT
// Library of the SEK AI Bot served by the site itself, with the packages pinned by SHA-512 (spec autoavaliacao-com-ia-local).
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { PACOTES_DO_GUIA, enderecoDoPacote, integridadeConfere } from '../../tools/site/guia-biblioteca';

const sha = (bytes: Uint8Array) => `sha512-${createHash('sha512').update(bytes).digest('base64')}`;

describe('biblioteca do guia', () => {
  it('só aceita os bytes que têm exatamente o SHA-512 fixado', () => {
    const bytes = new TextEncoder().encode('pacote');
    expect(integridadeConfere(bytes, sha(bytes))).toBe(true);
    expect(integridadeConfere(new TextEncoder().encode('pacote alterado'), sha(bytes))).toBe(false);
  });

  it('fixa versão exata e integridade sha512 de cada pacote, sem faixa de versão', () => {
    for (const p of PACOTES_DO_GUIA) {
      expect(p.versao).toMatch(/^\d+\.\d+\.\d+(-[\w.-]+)?$/);
      expect(p.integridade).toMatch(/^sha512-[A-Za-z0-9+/]{86}==$/);
      expect(p.arquivos.length).toBeGreaterThan(0);
    }
  });

  it('o endereço do pacote é o do registro npm, também para nome com escopo', () => {
    expect(enderecoDoPacote({ nome: '@huggingface/transformers', versao: '4.3.2' })).toBe(
      'https://registry.npmjs.org/@huggingface/transformers/-/transformers-4.3.2.tgz',
    );
    expect(enderecoDoPacote({ nome: 'onnxruntime-web', versao: '1.0.0' })).toBe('https://registry.npmjs.org/onnxruntime-web/-/onnxruntime-web-1.0.0.tgz');
  });

  it('o worker não aponta para CDN pública', async () => {
    const { readFileSync } = await import('node:fs');
    const worker = readFileSync('site/src/journeys/client/guia-worker.ts', 'utf8');
    expect(worker).not.toMatch(/jsdelivr|unpkg|cdnjs/);
  });
});
