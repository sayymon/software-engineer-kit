// SPDX-License-Identifier: MIT
// Parse cache of the content (spec cache-de-conteudo): one JSON file in node_modules/.cache with, per content file, the
// sha256 of its bytes and the result of its parse. A file whose hash matches is not parsed again; any other file is.
// The cache only ever speeds a load up: an absent, broken or older file counts as empty, a parse error is never stored,
// a value that does not survive JSON is never stored, and a failed write is ignored.
import { createHash, randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { isDeepStrictEqual } from 'node:util';

/** Version of the file layout. A file with another version counts as empty. */
export const FORMATO_DO_CACHE = 1;

/** Path of the cache file under the repository root. node_modules/ is ignored by Git and never reaches the site. */
export const arquivoDoCache = (raiz: string): string => join(raiz, 'node_modules', '.cache', 'kit-conteudo', 'parse.json');

/** One cached parse: the hash of the bytes it came from and the result, kept as JSON text so every hit is a new object. */
type Entrada = { sha256: string; json: string };

type ArquivoDoCache = { formato: number; chave: string; arquivos: Record<string, Entrada> };

export const sha256 = (bytes: Uint8Array | string): string => createHash('sha256').update(bytes).digest('hex');

function lerArquivo(arquivo: string, chave: string): Map<string, Entrada> {
  try {
    const dado = JSON.parse(readFileSync(arquivo, 'utf8')) as Partial<ArquivoDoCache>;
    if (dado.formato !== FORMATO_DO_CACHE || dado.chave !== chave || dado.arquivos === null || typeof dado.arquivos !== 'object') return new Map();
    const entradas = new Map<string, Entrada>();
    for (const [rel, e] of Object.entries(dado.arquivos))
      if (typeof e?.sha256 === 'string' && typeof e.json === 'string') entradas.set(rel, { sha256: e.sha256, json: e.json });
    return entradas;
  } catch {
    // Absent, truncated or not JSON: an empty cache, rebuilt by the next write.
    return new Map();
  }
}

/**
 * Parse cache of one process. `chave` names everything else the result depends on (for the content, the version of the
 * YAML library): a file written under another key counts as empty.
 */
export class CacheDeParse {
  private readonly entradas: Map<string, Entrada>;
  private mudou = false;
  /** Parses run by `obter` since the cache was opened (tests count misses with it). */
  parses = 0;

  constructor(
    readonly arquivo: string,
    readonly chave: string,
  ) {
    this.entradas = lerArquivo(arquivo, chave);
  }

  /** True when an entry was added or removed since the last write. */
  get alterado(): boolean {
    return this.mudou;
  }

  /** Number of cached files. */
  get tamanho(): number {
    return this.entradas.size;
  }

  /**
   * Result of `parse(texto)` for the file `rel` (a stable name, such as its path under content/ with `/`) whose bytes
   * are `bytes`. A hit returns a new copy of the stored result; a miss parses, and stores the result when it survives
   * JSON unchanged. An error of `parse` reaches the caller and stores nothing.
   */
  obter<T>(rel: string, bytes: Uint8Array, parse: (texto: string) => T): T {
    const hash = sha256(bytes);
    const entrada = this.entradas.get(rel);
    if (entrada?.sha256 === hash) return JSON.parse(entrada.json) as T;
    this.parses += 1;
    const valor = parse(Buffer.from(bytes).toString('utf8'));
    const json = JSON.stringify(valor);
    if (json !== undefined && isDeepStrictEqual(JSON.parse(json), valor)) {
      this.entradas.set(rel, { sha256: hash, json });
      this.mudou = true;
    } else if (entrada) {
      this.entradas.delete(rel);
      this.mudou = true;
    }
    return valor;
  }

  /** Drops the entries whose file `existe` says is gone, so a deleted note does not stay in the cache forever. */
  podar(existe: (rel: string) => boolean): void {
    for (const rel of [...this.entradas.keys()])
      if (!existe(rel)) {
        this.entradas.delete(rel);
        this.mudou = true;
      }
  }

  /**
   * Writes the cache when something changed, through a temporary sibling and a rename, so a reader in another process
   * never sees half a file. Two processes writing at once leave the last complete file. Returns true when it wrote;
   * a failure (read-only folder, file locked by another process on Windows) is ignored and returns false.
   */
  gravar(): boolean {
    if (!this.mudou) return false;
    const dado: ArquivoDoCache = { formato: FORMATO_DO_CACHE, chave: this.chave, arquivos: Object.fromEntries(this.entradas) };
    const temporario = `${this.arquivo}.tmp-${randomBytes(6).toString('hex')}`;
    try {
      mkdirSync(dirname(this.arquivo), { recursive: true });
      writeFileSync(temporario, JSON.stringify(dado));
      renameSync(temporario, this.arquivo);
      this.mudou = false;
      return true;
    } catch {
      if (existsSync(temporario)) rmSync(temporario, { force: true });
      return false;
    }
  }
}

/** The parse cache of one repository, as the loaders use it. */
export type CacheDoRepositorio = {
  /** Folder that holds node_modules: the cache keys are paths relative to it. */
  raiz: string;
  cache: CacheDeParse;
  /** Cache key of a file: its path relative to `raiz`, with `/`. */
  chaveDe(arquivo: string): string;
};

const raizes = new Map<string, string | null>();
const abertos = new Map<string, CacheDoRepositorio>();

/** Nearest folder, from `desde` up, that holds node_modules; null when none does (a temporary folder, for one). */
function acharRaiz(desde: string): string | null {
  const memo = raizes.get(desde);
  if (memo !== undefined) return memo;
  let pasta = resolve(desde);
  let raiz: string | null = null;
  for (;;) {
    if (existsSync(join(pasta, 'node_modules'))) {
      raiz = pasta;
      break;
    }
    const acima = dirname(pasta);
    if (acima === pasta) break;
    pasta = acima;
  }
  raizes.set(desde, raiz);
  return raiz;
}

function versaoDe(raiz: string, pacote: string): string {
  try {
    return (JSON.parse(readFileSync(join(raiz, 'node_modules', pacote, 'package.json'), 'utf8')) as { version?: string }).version ?? '?';
  } catch {
    return '?';
  }
}

/**
 * Parse cache of the repository that holds `desde` (a content root or the guide folder). Undefined when `KIT_CACHE=0`
 * or when no folder above holds node_modules. `KIT_CACHE_ARQUIVO` points the cache to another file (tests, CI caches).
 * One cache per repository and file in each process, so the notes and the guide share it.
 */
export function cacheDoRepositorio(desde: string, env: NodeJS.ProcessEnv = process.env): CacheDoRepositorio | undefined {
  if (env.KIT_CACHE === '0') return undefined;
  const raiz = acharRaiz(desde);
  if (!raiz) return undefined;
  const arquivo = env.KIT_CACHE_ARQUIVO || arquivoDoCache(raiz);
  const id = `${raiz}\0${arquivo}`;
  let aberto = abertos.get(id);
  if (!aberto) {
    // The result depends on the parsers too: another version of either one invalidates the whole file.
    const chave = `yaml@${versaoDe(raiz, 'yaml')} gray-matter@${versaoDe(raiz, 'gray-matter')}`;
    aberto = {
      raiz,
      cache: new CacheDeParse(arquivo, chave),
      chaveDe: (f) => {
        const rel = relative(raiz, resolve(f));
        return (rel.startsWith('..') || isAbsolute(rel) ? resolve(f) : rel).split(sep).join('/');
      },
    };
    abertos.set(id, aberto);
  }
  return aberto;
}

/** Writes every open cache that changed, after dropping the entries whose file is gone. Loaders call it at the end. */
export function gravarCaches(): void {
  for (const { raiz, cache } of abertos.values()) {
    if (!cache.alterado) continue;
    cache.podar((rel) => existsSync(isAbsolute(rel) ? rel : join(raiz, rel)));
    cache.gravar();
  }
}

/** Forgets the open caches, so the next load reads the file again (tests). */
export function esquecerCaches(): void {
  abertos.clear();
  raizes.clear();
}
