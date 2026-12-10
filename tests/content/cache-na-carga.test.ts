// SPDX-License-Identifier: MIT
// Parse cache in the loaders (spec cache-de-conteudo, task 3): the load gives the same result with and without the
// cache over the real content, a changed file is parsed again and only it, a parse error comes back on every load and
// never enters the cache, the guide goes through the same cache, KIT_CACHE=0 turns it off and the key names the parsers.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cacheDoRepositorio, esquecerCaches, gravarCaches, parseFileCached } from '@lib/common/content';
import { loadContent } from '@lib/kit';
import { loadGuideFiles } from '@lib/flows/guide';

const root = fileURLToPath(new URL('../../', import.meta.url));
const ambiente = { KIT_CACHE: process.env.KIT_CACHE, KIT_CACHE_ARQUIVO: process.env.KIT_CACHE_ARQUIVO };
let pasta: string | undefined;

beforeEach(() => {
  // Each test turns the cache on or off itself: KIT_CACHE=0 from the shell (npm test without the cache) must not leak in.
  delete process.env.KIT_CACHE;
  esquecerCaches();
});
afterEach(() => {
  for (const [k, v] of Object.entries(ambiente)) {
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
  esquecerCaches();
  if (pasta) rmSync(pasta, { recursive: true, force: true });
  pasta = undefined;
});

/** A temporary repository: a node_modules folder (where the cache lives) and the given files. */
function repositorio(arquivos: Record<string, string>): string {
  pasta = mkdtempSync(join(tmpdir(), 'kit-carga-'));
  mkdirSync(join(pasta, 'node_modules'));
  for (const [rel, texto] of Object.entries(arquivos)) {
    mkdirSync(dirname(join(pasta, rel)), { recursive: true });
    writeFileSync(join(pasta, rel), texto);
  }
  return pasta;
}

const nota = (id: string, nome: string) => `---\nid: ${id}\ntipo: ferramenta\nnome: ${nome}\n---\nCorpo de ${id}.\n`;

describe('cache na carga do conteúdo', () => {
  it('dá o mesmo resultado com e sem cache sobre o conteúdo real, nos dois idiomas', () => {
    pasta = mkdtempSync(join(tmpdir(), 'kit-equivalencia-'));
    const content = join(root, 'content');
    for (const locale of ['pt-BR', 'en'] as const) {
      process.env.KIT_CACHE = '0';
      const semCache = loadContent(content, locale);
      delete process.env.KIT_CACHE;
      process.env.KIT_CACHE_ARQUIVO = join(pasta, `${locale}.json`);
      esquecerCaches();
      const frio = loadContent(content, locale);
      const repo = cacheDoRepositorio(content);
      expect(repo?.cache.parses, `${locale}: a primeira carga parseia`).toBeGreaterThan(1000);
      esquecerCaches();
      const quente = loadContent(content, locale);
      expect(cacheDoRepositorio(content)?.cache.parses, `${locale}: a segunda carga não parseia nada`).toBe(0);
      expect(semCache.entities.length).toBeGreaterThan(1000);
      expect(isDeepStrictEqual(frio, semCache), `${locale}: carga fria igual à carga sem cache`).toBe(true);
      expect(isDeepStrictEqual(quente, semCache), `${locale}: carga quente igual à carga sem cache`).toBe(true);
    }
  }, 300_000);

  it('parseia de novo só o arquivo que mudou', () => {
    const raiz = repositorio({ 'content/pt-BR/tools/a.md': nota('a', 'A'), 'content/pt-BR/tools/b.md': nota('b', 'B') });
    const a = join(raiz, 'content/pt-BR/tools/a.md');
    const b = join(raiz, 'content/pt-BR/tools/b.md');
    parseFileCached(a);
    parseFileCached(b);
    gravarCaches();
    expect(existsSync(join(raiz, 'node_modules/.cache/kit-conteudo/parse.json'))).toBe(true);
    esquecerCaches();
    writeFileSync(b, nota('b', 'B mudou'));
    expect(parseFileCached(a).data.nome).toBe('A');
    expect(parseFileCached(b).data.nome).toBe('B mudou');
    expect(cacheDoRepositorio(raiz)?.cache.parses).toBe(1);
  });

  it('a carga grava o cache ao fim, mesmo sem guia, e a seguinte não parseia nada', () => {
    const raiz = repositorio({ 'content/pt-BR/tools/a.md': nota('a', 'A'), 'content/en/tools/a.md': '---\nnome: A en\n---\n' });
    const content = join(raiz, 'content');
    loadContent(content, 'en');
    expect(cacheDoRepositorio(raiz)?.cache.parses).toBe(2);
    esquecerCaches();
    const deNovo = loadContent(content, 'en');
    expect(cacheDoRepositorio(raiz)?.cache.parses).toBe(0);
    expect(deNovo.entities.map((e) => e.id)).toEqual(['a']);
  });

  it('as chaves são caminhos relativos à raiz do repositório, com /', () => {
    const raiz = repositorio({ 'content/pt-BR/tools/a.md': nota('a', 'A') });
    parseFileCached(join(raiz, 'content/pt-BR/tools/a.md'));
    gravarCaches();
    const dado = JSON.parse(readFileSync(join(raiz, 'node_modules/.cache/kit-conteudo/parse.json'), 'utf8')) as { arquivos: object };
    expect(Object.keys(dado.arquivos)).toEqual(['content/pt-BR/tools/a.md']);
  });

  it('um erro de parse volta a cada carga e nunca entra no cache', () => {
    const raiz = repositorio({ 'content/pt-BR/tools/ruim.md': '---\nid: ruim\nnome: [aberto\n---\n' });
    const ruim = join(raiz, 'content/pt-BR/tools/ruim.md');
    for (let vez = 0; vez < 2; vez++) {
      esquecerCaches();
      expect(() => parseFileCached(ruim)).toThrow();
      const problemas = loadContent(join(raiz, 'content'), 'pt-BR').problems.map((p) => p.message);
      expect(problemas.some((m) => m.startsWith('cannot parse'))).toBe(true);
      expect(cacheDoRepositorio(raiz)?.cache.tamanho).toBe(0);
    }
  });

  it('o guia passa pelo mesmo cache', () => {
    const raiz = repositorio({ 'content/guide/comum.yaml': 'versao: 1\n' });
    const guia = join(raiz, 'content/guide');
    expect(loadGuideFiles(guia)[0].data).toEqual({ versao: 1 });
    expect(cacheDoRepositorio(raiz)?.cache.parses).toBe(1);
    esquecerCaches();
    expect(loadGuideFiles(guia)[0].data).toEqual({ versao: 1 });
    expect(cacheDoRepositorio(raiz)?.cache.parses).toBe(0);
  });

  it('KIT_CACHE=0 desliga o cache e não grava nada', () => {
    const raiz = repositorio({ 'content/pt-BR/tools/a.md': nota('a', 'A') });
    process.env.KIT_CACHE = '0';
    expect(cacheDoRepositorio(raiz)).toBeUndefined();
    expect(parseFileCached(join(raiz, 'content/pt-BR/tools/a.md')).data.id).toBe('a');
    gravarCaches();
    expect(existsSync(join(raiz, 'node_modules/.cache'))).toBe(false);
  });

  it('a chave do arquivo nomeia as versões do yaml e do gray-matter instaladas', () => {
    const versao = (p: string) => (JSON.parse(readFileSync(join(root, 'node_modules', p, 'package.json'), 'utf8')) as { version: string }).version;
    expect(cacheDoRepositorio(join(root, 'content'))?.cache.chave).toBe(`yaml@${versao('yaml')} gray-matter@${versao('gray-matter')}`);
  });
});
