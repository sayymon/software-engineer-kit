// SPDX-License-Identifier: MIT
// Local cache of the MCP server (spec servidor-mcp, design "Conteúdo sob demanda"): one folder per release tag, with one
// folder per locale inside, and `state.json` with the current tag, the last sync and the star hint counter. Every write is
// atomic (temporary file, then rename), a new version is prepared apart and only becomes current at the end, and every path
// is checked to stay inside the cache.
import { randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { z } from 'zod';

const NOME = 'sek-mcp';
/** How many tags the cache keeps (the current one and the one before). */
export const VERSOES_GUARDADAS = 2;

/**
 * Cache folder: `--cache <absolute path>` when given; otherwise `%LOCALAPPDATA%\sek-mcp` on Windows and
 * `$XDG_CACHE_HOME/sek-mcp` (or `~/.cache/sek-mcp`) elsewhere. A relative path is refused.
 */
export function pastaDoCache(
  opcao: string | undefined,
  env: NodeJS.ProcessEnv = process.env,
  plataforma: NodeJS.Platform = process.platform,
  casa: string = homedir(),
): string {
  if (opcao !== undefined) {
    if (!isAbsolute(opcao)) throw new Error('--cache must be an absolute path');
    return resolve(opcao);
  }
  if (plataforma === 'win32') {
    const local = env.LOCALAPPDATA;
    return join(local && isAbsolute(local) ? local : join(casa, 'AppData', 'Local'), NOME);
  }
  const xdg = env.XDG_CACHE_HOME;
  return join(xdg && isAbsolute(xdg) ? xdg : join(casa, '.cache'), NOME);
}

/** Absolute path of `rel` under `raiz`; throws when the result leaves `raiz` (`..`, absolute path, empty). */
export function dentroDe(raiz: string, rel: string): string {
  const alvo = resolve(raiz, rel);
  const r = relative(raiz, alvo);
  if (!r || r === '..' || r.startsWith(`..${sep}`) || isAbsolute(r)) throw new Error('path outside the cache');
  return alvo;
}

/** Writes a file through a temporary sibling and a rename, so a reader never sees half a file. */
export function gravarAtomico(arquivo: string, dados: string | Uint8Array): void {
  mkdirSync(dirname(arquivo), { recursive: true });
  const temporario = `${arquivo}.tmp-${randomBytes(6).toString('hex')}`;
  try {
    writeFileSync(temporario, dados);
    renameSync(temporario, arquivo);
  } catch (erro) {
    rmSync(temporario, { force: true });
    throw erro;
  }
}

const TAG = /^v\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;

export const EstadoSchema = z.object({
  atual: z.string().regex(TAG).optional(),
  sincronizadoEm: z.string().optional(),
  convite: z.object({ chamadas: z.number().int().nonnegative(), ultimo: z.string().optional(), mostrados: z.number().int().nonnegative() }),
});
export type Estado = z.infer<typeof EstadoSchema>;
const ESTADO_INICIAL: Estado = { convite: { chamadas: 0, mostrados: 0 } };

export class Cache {
  readonly raiz: string;

  constructor(raiz: string) {
    if (!isAbsolute(raiz)) throw new Error('cache root must be absolute');
    this.raiz = raiz;
  }

  /** State of the cache; a missing or broken `state.json` counts as an empty cache. */
  estado(): Estado {
    const arquivo = join(this.raiz, 'state.json');
    if (!existsSync(arquivo)) return structuredClone(ESTADO_INICIAL);
    try {
      return EstadoSchema.parse(JSON.parse(readFileSync(arquivo, 'utf8')));
    } catch {
      return structuredClone(ESTADO_INICIAL);
    }
  }

  gravarEstado(estado: Estado): void {
    gravarAtomico(join(this.raiz, 'state.json'), `${JSON.stringify(EstadoSchema.parse(estado), null, 1)}\n`);
  }

  /** Folder of a tag (and locale), checked to stay inside the cache. */
  pasta(tag: string, locale?: string): string {
    if (!TAG.test(tag)) throw new Error('invalid release tag');
    return locale ? dentroDe(this.raiz, join(tag, locale)) : dentroDe(this.raiz, tag);
  }

  /** Path of a file of the current tag and locale; `rel` comes from the manifest and is checked again here. */
  arquivo(tag: string, locale: string, rel: string): string {
    return dentroDe(this.pasta(tag, locale), rel);
  }

  lerTexto(tag: string, locale: string, rel: string): string | undefined {
    const arquivo = this.arquivo(tag, locale, rel);
    return existsSync(arquivo) ? readFileSync(arquivo, 'utf8') : undefined;
  }

  gravar(tag: string, locale: string, rel: string, dados: string | Uint8Array): void {
    gravarAtomico(this.arquivo(tag, locale, rel), dados);
  }

  /**
   * Makes `tag` the current version. `preparar` fills a temporary folder; only when it finishes is the folder renamed to the
   * tag and the state updated. When it throws, the temporary folder goes away and the current version stays.
   * Older tags beyond VERSOES_GUARDADAS are removed.
   */
  async trocarVersao(tag: string, preparar: (pasta: string) => Promise<void>, agora: Date = new Date()): Promise<void> {
    const final = this.pasta(tag);
    const temporaria = dentroDe(this.raiz, `.${tag}.tmp-${randomBytes(6).toString('hex')}`);
    mkdirSync(temporaria, { recursive: true });
    try {
      await preparar(temporaria);
      rmSync(final, { recursive: true, force: true });
      renameSync(temporaria, final);
    } catch (erro) {
      rmSync(temporaria, { recursive: true, force: true });
      throw erro;
    }
    const estado = this.estado();
    this.gravarEstado({ ...estado, atual: tag, sincronizadoEm: agora.toISOString() });
    this.limpar(tag);
  }

  /** Tags in the cache, newest first by SemVer order of the numbers. */
  tags(): string[] {
    if (!existsSync(this.raiz)) return [];
    const numeros = (t: string) => t.slice(1).split(/[.-]/).slice(0, 3).map(Number);
    return readdirSync(this.raiz)
      .filter((n) => TAG.test(n))
      .sort((a, b) => {
        const [x, y] = [numeros(a), numeros(b)];
        return y[0] - x[0] || y[1] - x[1] || y[2] - x[2] || b.localeCompare(a);
      });
  }

  private limpar(atual: string): void {
    const manter = new Set([
      atual,
      ...this.tags()
        .filter((t) => t !== atual)
        .slice(0, VERSOES_GUARDADAS - 1),
    ]);
    for (const t of this.tags()) if (!manter.has(t)) rmSync(this.pasta(t), { recursive: true, force: true });
    for (const n of readdirSync(this.raiz)) if (/^\.v.*\.tmp-[0-9a-f]+$/.test(n)) rmSync(join(this.raiz, n), { recursive: true, force: true });
  }
}
