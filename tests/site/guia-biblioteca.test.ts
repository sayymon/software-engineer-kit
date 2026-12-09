// SPDX-License-Identifier: MIT
// Library of the SEK AI Bot served by the site itself, with the packages pinned by SHA-512 (spec autoavaliacao-com-ia-local).
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { GUIA_PINS_DIR, integridadeConfere, pacotesDoGuia } from '../../tools/site/guia-biblioteca';

const root = join(__dirname, '../..');
const sha = (bytes: Uint8Array) => `sha512-${createHash('sha512').update(bytes).digest('base64')}`;

describe('biblioteca do guia', () => {
  it('só aceita os bytes que têm exatamente o SHA-512 fixado', () => {
    const bytes = new TextEncoder().encode('pacote');
    expect(integridadeConfere(bytes, sha(bytes))).toBe(true);
    expect(integridadeConfere(new TextEncoder().encode('pacote alterado'), sha(bytes))).toBe(false);
  });

  it('lê do lockfile a versão exata, o sha512 e o registro npm de cada pacote', () => {
    const pacotes = pacotesDoGuia(root);
    expect(pacotes.map((p) => p.nome)).toEqual(['@huggingface/transformers', 'onnxruntime-web']);
    for (const p of pacotes) {
      expect(p.versao).toMatch(/^\d+\.\d+\.\d+(-[\w.-]+)?$/);
      expect(p.integridade).toMatch(/^sha512-[A-Za-z0-9+/]{86}==$/);
      expect(p.endereco).toMatch(/^https:\/\/registry\.npmjs\.org\//);
      expect(p.arquivos.length).toBeGreaterThan(0);
    }
  });

  it('o manifesto fixa a biblioteca sem faixa de versão, e o Dependabot vigia a pasta', () => {
    const manifesto = JSON.parse(readFileSync(join(root, GUIA_PINS_DIR, 'package.json'), 'utf8'));
    expect(manifesto.dependencies['@huggingface/transformers']).toMatch(/^\d+\.\d+\.\d+$/);
    expect(readFileSync(join(root, '.github/dependabot.yml'), 'utf8')).toContain(`directory: /${GUIA_PINS_DIR}`);
  });

  it('o worker não aponta para CDN pública', () => {
    const worker = readFileSync('site/src/journeys/client/guia-worker.ts', 'utf8');
    expect(worker).not.toMatch(/jsdelivr|unpkg|cdnjs/);
  });
});
