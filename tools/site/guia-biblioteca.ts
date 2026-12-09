// SPDX-License-Identifier: MIT
// Puts the library that runs the SEK AI Bot classifier (Transformers.js and the ONNX Runtime WebAssembly engine) in the
// built site, so the browser loads it from the same origin and not from a public CDN (ADR 0013). The two npm packages are
// downloaded from the registry and checked against the SHA-512 of the lockfile in tools/site/guia; a different byte stops
// the build. Only the files the bot loads are extracted, so the Node-only dependencies of the package (sharp,
// onnxruntime-node) are never installed. The model files are another matter: they come from Hugging Face, at the pinned
// revision (guia-worker.ts).
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

/** Folder, inside the output, where the library lands. The worker (site/src/journeys/client/guia-worker.ts) uses the same path. */
export const GUIA_BIBLIOTECA_DIR = 'vendor/guia';

/** Folder with the manifest and the lockfile that pin the library. Dependabot watches it (.github/dependabot.yml). */
export const GUIA_PINS_DIR = 'tools/site/guia';

export interface PacoteFixado {
  nome: string;
  versao: string;
  /** `integrity` of the lockfile (sha512, base64). */
  integridade: string;
  /** Address of the tarball in the npm registry, from the lockfile. */
  endereco: string;
  /** Files taken from the package, relative to its root. */
  arquivos: readonly string[];
}

/** What the bot loads from each package. The versions and hashes are not here: they come from the lockfile. */
const ARQUIVOS: Readonly<Record<string, readonly string[]>> = {
  '@huggingface/transformers': ['dist/transformers.min.js', 'LICENSE'],
  'onnxruntime-web': ['dist/ort-wasm-simd-threaded.asyncify.mjs', 'dist/ort-wasm-simd-threaded.asyncify.wasm'],
};

/** The pinned packages, read from `tools/site/guia/package-lock.json`: a Dependabot update of the manifest changes version and hash together. */
export function pacotesDoGuia(root: string): PacoteFixado[] {
  const lock = JSON.parse(readFileSync(join(root, GUIA_PINS_DIR, 'package-lock.json'), 'utf8')) as {
    packages: Record<string, { version?: string; integrity?: string; resolved?: string }>;
  };
  return Object.entries(ARQUIVOS).map(([nome, arquivos]) => {
    const e = lock.packages[`node_modules/${nome}`];
    if (!e?.version || !e.integrity || !e.resolved)
      throw new Error(`${nome} is missing from ${GUIA_PINS_DIR}/package-lock.json: run npm install --package-lock-only there`);
    return { nome, versao: e.version, integridade: e.integrity, endereco: e.resolved, arquivos };
  });
}

/** True when the bytes have exactly the pinned SHA-512. */
export function integridadeConfere(bytes: Uint8Array, integridade: string): boolean {
  return integridade === `sha512-${createHash('sha512').update(bytes).digest('base64')}`;
}

export interface CopiaDaBiblioteca {
  arquivos: number;
  bytes: number;
  destino: string;
}

/** Downloads (or reuses the cached copy of) each pinned package, checks it and copies its files to `<outDir>/vendor/guia`. */
export async function copiarBibliotecaDoGuia(root: string, outDir: string): Promise<CopiaDaBiblioteca> {
  const cache = join(root, 'node_modules', '.cache', 'guia');
  mkdirSync(cache, { recursive: true });
  const destino = join(outDir, GUIA_BIBLIOTECA_DIR);
  rmSync(destino, { recursive: true, force: true });
  mkdirSync(destino, { recursive: true });
  let arquivos = 0;
  let bytes = 0;
  const licencas: string[] = [];
  for (const p of pacotesDoGuia(root)) {
    const tgz = join(cache, `${p.nome.replace(/[@/]/g, '_')}-${p.versao}.tgz`);
    if (!existsSync(tgz) || !integridadeConfere(readFileSync(tgz), p.integridade)) {
      const resposta = await fetch(p.endereco);
      if (!resposta.ok) throw new Error(`${p.nome}@${p.versao}: the registry answered ${resposta.status}`);
      writeFileSync(tgz, new Uint8Array(await resposta.arrayBuffer()));
    }
    if (!integridadeConfere(readFileSync(tgz), p.integridade)) {
      rmSync(tgz, { force: true });
      throw new Error(`${p.nome}@${p.versao}: the package does not match the SHA-512 of ${GUIA_PINS_DIR}/package-lock.json`);
    }
    const temp = mkdtempSync(join(tmpdir(), 'guia-biblioteca-'));
    try {
      // The archive goes through stdin: GNU tar (the one of Git for Windows) reads `E:\...` in `-f` as a remote host.
      const r = spawnSync('tar', ['-xzf', '-', '-C', temp, '--strip-components=1', 'package/package.json', ...p.arquivos.map((a) => `package/${a}`)], {
        encoding: 'utf8',
        input: readFileSync(tgz),
      });
      if (r.status !== 0) throw new Error(`${p.nome}@${p.versao}: could not extract (${r.stderr.trim()})`);
      const licenca = (JSON.parse(readFileSync(join(temp, 'package.json'), 'utf8')) as { license?: string }).license ?? 'unknown';
      licencas.push(`${p.nome} ${p.versao}: ${licenca}`);
      for (const rel of p.arquivos) {
        const nome = rel.split('/').pop() as string;
        // A LICENSE file keeps the name of its package.
        const saida = nome === 'LICENSE' ? `LICENSE-${p.nome.replace(/[@/]/g, '_')}` : nome;
        copyFileSync(join(temp, rel), join(destino, saida));
        bytes += statSync(join(destino, saida)).size;
        arquivos += 1;
      }
    } finally {
      rmSync(temp, { recursive: true, force: true });
    }
  }
  writeFileSync(
    join(destino, 'LICENCAS.txt'),
    `Files of this folder come from these npm packages, unchanged and checked by SHA-512 when the site is built:\n${licencas.join('\n')}\n`,
  );
  if (readdirSync(destino).length === 0) throw new Error('the bot library is empty');
  return { arquivos, bytes, destino };
}
