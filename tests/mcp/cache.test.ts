// SPDX-License-Identifier: MIT
// Cache do sek-mcp (spec servidor-mcp, tarefa 5): pasta por plataforma, caminho que sai do cache recusado, escrita atômica,
// troca de versão que só vale no fim e que preserva a versão anterior quando falha, e limite de versões guardadas.
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { Cache, dentroDe, gravarAtomico, pastaDoCache } from '../../mcp/src/cache';

let raiz: string | undefined;
const novaRaiz = () => (raiz = mkdtempSync(join(tmpdir(), 'sek-mcp-')));
afterEach(() => {
  if (raiz) rmSync(raiz, { recursive: true, force: true });
  raiz = undefined;
});

describe('pastaDoCache', () => {
  it('usa XDG_CACHE_HOME, ~/.cache ou LOCALAPPDATA conforme a plataforma', () => {
    expect(pastaDoCache(undefined, { XDG_CACHE_HOME: '/x/cache' }, 'linux', '/casa')).toBe('/x/cache/sek-mcp');
    expect(pastaDoCache(undefined, {}, 'darwin', '/casa')).toBe('/casa/.cache/sek-mcp');
    expect(pastaDoCache(undefined, { XDG_CACHE_HOME: 'relativo' }, 'linux', '/casa')).toBe('/casa/.cache/sek-mcp');
  });

  it('--cache precisa ser absoluto', () => {
    expect(pastaDoCache('/tmp/meu-cache', {}, 'linux', '/casa')).toBe('/tmp/meu-cache');
    expect(() => pastaDoCache('relativo', {}, 'linux', '/casa')).toThrow('absolute');
  });
});

describe('caminhos dentro do cache', () => {
  it('recusa .., caminho absoluto e a própria raiz', () => {
    expect(dentroDe('/c', 'v1.0.0/en/a.md')).toBe('/c/v1.0.0/en/a.md');
    for (const ruim of ['../fora', 'a/../../fora', '/etc/passwd', '', '.']) expect(() => dentroDe('/c', ruim), ruim).toThrow('outside');
  });

  it('a tag precisa ser SemVer com v, e o arquivo da nota não sai da pasta do idioma', () => {
    const cache = new Cache(novaRaiz());
    expect(() => cache.pasta('../v1.0.0')).toThrow('tag');
    expect(() => cache.pasta('main')).toThrow('tag');
    expect(() => cache.arquivo('v1.0.0', 'en', '../pt-BR/x.md')).toThrow('outside');
    expect(cache.arquivo('v1.0.0', 'en', 'fundamentals/x.md')).toBe(join(raiz as string, 'v1.0.0', 'en', 'fundamentals', 'x.md'));
  });
});

describe('escrita e versões', () => {
  it('gravarAtomico cria as pastas e não deixa arquivo temporário', () => {
    const r = novaRaiz();
    gravarAtomico(join(r, 'a', 'b', 'c.txt'), 'ok');
    expect(readFileSync(join(r, 'a', 'b', 'c.txt'), 'utf8')).toBe('ok');
    expect(readdirSync(join(r, 'a', 'b'))).toEqual(['c.txt']);
  });

  it('estado ausente ou quebrado vale como cache vazio', () => {
    const cache = new Cache(novaRaiz());
    expect(cache.estado()).toEqual({ convite: { chamadas: 0, mostrados: 0 } });
    writeFileSync(join(raiz as string, 'state.json'), '{quebrado');
    expect(cache.estado().atual).toBeUndefined();
  });

  it('trocarVersao só vale no fim e grava a tag e a data no estado', async () => {
    const cache = new Cache(novaRaiz());
    await cache.trocarVersao('v1.0.0', async (pasta) => writeFileSync(join(pasta, 'manifest.json'), '{}'), new Date('2026-12-08T10:00:00Z'));
    expect(existsSync(join(raiz as string, 'v1.0.0', 'manifest.json'))).toBe(true);
    expect(cache.estado()).toMatchObject({ atual: 'v1.0.0', sincronizadoEm: '2026-12-08T10:00:00.000Z' });
  });

  it('falha no meio mantém a versão anterior e não deixa pasta temporária', async () => {
    const cache = new Cache(novaRaiz());
    await cache.trocarVersao('v1.0.0', async () => {});
    await expect(
      cache.trocarVersao('v1.1.0', async (pasta) => {
        writeFileSync(join(pasta, 'meio.json'), '{}');
        throw new Error('download cortado');
      }),
    ).rejects.toThrow('download cortado');
    expect(cache.estado().atual).toBe('v1.0.0');
    expect(readdirSync(raiz as string).sort()).toEqual(['state.json', 'v1.0.0']);
  });

  it('guarda só as duas versões mais novas', async () => {
    const cache = new Cache(novaRaiz());
    for (const tag of ['v1.0.0', 'v1.10.0', 'v1.2.0']) await cache.trocarVersao(tag, async () => {});
    expect(cache.tags()).toEqual(['v1.10.0', 'v1.2.0']);
    expect(cache.estado().atual).toBe('v1.2.0');
  });
});
