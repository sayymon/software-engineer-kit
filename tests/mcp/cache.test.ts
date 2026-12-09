// SPDX-License-Identifier: MIT
// Cache do sek-mcp (spec servidor-mcp, tarefa 5): pasta por plataforma, caminho que sai do cache recusado, escrita atômica,
// troca de versão que só vale no fim e que preserva a versão anterior quando falha, e limite de versões guardadas.
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { Cache, cacheFolder, insideOf, writeAtomic } from '../../mcp/src/cache';

let raiz: string | undefined;
const novaRaiz = () => (raiz = mkdtempSync(join(tmpdir(), 'sek-mcp-')));
afterEach(() => {
  if (raiz) rmSync(raiz, { recursive: true, force: true });
  raiz = undefined;
});

describe('cacheFolder', () => {
  it('usa XDG_CACHE_HOME, ~/.cache ou LOCALAPPDATA conforme a plataforma', () => {
    // Expected paths use the separators of the machine running the test, the same as the code.
    const casa = resolve('/casa');
    const xdg = resolve('/x/cache');
    expect(cacheFolder(undefined, { XDG_CACHE_HOME: xdg }, 'linux', casa)).toBe(join(xdg, 'sek-mcp'));
    expect(cacheFolder(undefined, {}, 'darwin', casa)).toBe(join(casa, '.cache', 'sek-mcp'));
    expect(cacheFolder(undefined, { XDG_CACHE_HOME: 'relativo' }, 'linux', casa)).toBe(join(casa, '.cache', 'sek-mcp'));
    expect(cacheFolder(undefined, { LOCALAPPDATA: xdg }, 'win32', casa)).toBe(join(xdg, 'sek-mcp'));
    expect(cacheFolder(undefined, {}, 'win32', casa)).toBe(join(casa, 'AppData', 'Local', 'sek-mcp'));
  });

  it('--cache precisa ser absoluto', () => {
    const absoluto = resolve('/tmp/meu-cache');
    expect(cacheFolder(absoluto, {}, 'linux', '/casa')).toBe(absoluto);
    expect(() => cacheFolder('relativo', {}, 'linux', '/casa')).toThrow('absolute');
  });
});

describe('caminhos dentro do cache', () => {
  it('recusa .., caminho absoluto e a própria raiz', () => {
    const c = resolve('/c');
    expect(insideOf(c, 'v1.0.0/en/a.md')).toBe(join(c, 'v1.0.0', 'en', 'a.md'));
    for (const ruim of ['../fora', 'a/../../fora', '/etc/passwd', '', '.']) expect(() => insideOf(c, ruim), ruim).toThrow('outside');
  });

  it('a tag precisa ser SemVer com v, e o arquivo da nota não sai da pasta do idioma', () => {
    const cache = new Cache(novaRaiz());
    expect(() => cache.folder('../v1.0.0')).toThrow('tag');
    expect(() => cache.folder('main')).toThrow('tag');
    expect(() => cache.file('v1.0.0', 'en', '../pt-BR/x.md')).toThrow('outside');
    expect(cache.file('v1.0.0', 'en', 'fundamentals/x.md')).toBe(join(raiz as string, 'v1.0.0', 'en', 'fundamentals', 'x.md'));
  });
});

describe('escrita e versões', () => {
  it('writeAtomic cria as pastas e não deixa arquivo temporário', () => {
    const r = novaRaiz();
    writeAtomic(join(r, 'a', 'b', 'c.txt'), 'ok');
    expect(readFileSync(join(r, 'a', 'b', 'c.txt'), 'utf8')).toBe('ok');
    expect(readdirSync(join(r, 'a', 'b'))).toEqual(['c.txt']);
  });

  it('estado ausente ou quebrado vale como cache vazio', () => {
    const cache = new Cache(novaRaiz());
    expect(cache.state()).toEqual({ starHint: { calls: 0, shown: 0 } });
    writeFileSync(join(raiz as string, 'state.json'), '{quebrado');
    expect(cache.state().current).toBeUndefined();
  });

  it('switchVersion só vale no fim e grava a tag e a data no estado', async () => {
    const cache = new Cache(novaRaiz());
    await cache.switchVersion('v1.0.0', async (pasta) => writeFileSync(join(pasta, 'manifest.json'), '{}'), new Date('2026-12-08T10:00:00Z'));
    expect(existsSync(join(raiz as string, 'v1.0.0', 'manifest.json'))).toBe(true);
    expect(cache.state()).toMatchObject({ current: 'v1.0.0', syncedAt: '2026-12-08T10:00:00.000Z' });
  });

  it('falha no meio mantém a versão anterior e não deixa pasta temporária', async () => {
    const cache = new Cache(novaRaiz());
    await cache.switchVersion('v1.0.0', async () => {});
    await expect(
      cache.switchVersion('v1.1.0', async (pasta) => {
        writeFileSync(join(pasta, 'meio.json'), '{}');
        throw new Error('download cortado');
      }),
    ).rejects.toThrow('download cortado');
    expect(cache.state().current).toBe('v1.0.0');
    expect(readdirSync(raiz as string).sort()).toEqual(['state.json', 'v1.0.0']);
  });

  it('guarda só as duas versões mais novas', async () => {
    const cache = new Cache(novaRaiz());
    for (const tag of ['v1.0.0', 'v1.10.0', 'v1.2.0']) await cache.switchVersion(tag, async () => {});
    expect(cache.tags()).toEqual(['v1.10.0', 'v1.2.0']);
    expect(cache.state().current).toBe('v1.2.0');
  });
});
