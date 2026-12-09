// SPDX-License-Identifier: MIT
// Puts the library that runs the SEK AI Bot classifier (Transformers.js and the ONNX Runtime WebAssembly engine) in the
// built site, so the browser loads it from the same origin and not from a public CDN. The two npm packages are downloaded
// from the registry and checked against the SHA-512 pinned here; a different byte stops the build. Only the files the
// bot loads are extracted, so the Node-only dependencies of the package (sharp, onnxruntime-node) are never installed.
// The model files are another matter: they come from Hugging Face, at the pinned revision (guia-worker.ts).
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync, copyFileSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

/** Folder, inside the output, where the library lands. The worker (site/src/journeys/client/guia-worker.ts) uses the same path. */
export const GUIA_BIBLIOTECA_DIR = 'vendor/guia';

export interface PacoteFixado {
  nome: string;
  versao: string;
  /** `dist.integrity` of the registry (sha512, base64). */
  integridade: string;
  /** Files taken from the package, relative to its root. */
  arquivos: readonly string[];
}

export const PACOTES_DO_GUIA: readonly PacoteFixado[] = [
  {
    nome: '@huggingface/transformers',
    versao: '4.3.2',
    integridade: 'sha512-V3+dqf3iWlRYJ9I9GreM3zGQd0lAXnnoPeddmkOQYWAEE4l/+Fi6p7tx/qVUJlKQgLXGim2W76rTOzz+eC0i7g==',
    arquivos: ['dist/transformers.min.js', 'LICENSE'],
  },
  {
    nome: 'onnxruntime-web',
    versao: '1.31.0-dev.20260914-8d85527a0',
    integridade: 'sha512-Iy7rtadoBgxS/LLvDr3QW38DB1PNXRnr0GJMcL0TAt7c9qjgVQl83UlGCVyeAnK2InpmW8Uc3PL8XIuqtDeF6g==',
    arquivos: ['dist/ort-wasm-simd-threaded.asyncify.mjs', 'dist/ort-wasm-simd-threaded.asyncify.wasm'],
  },
];

/** True when the bytes have exactly the pinned SHA-512. */
export function integridadeConfere(bytes: Uint8Array, integridade: string): boolean {
  return integridade === `sha512-${createHash('sha512').update(bytes).digest('base64')}`;
}

/** Address of the tarball in the npm registry. */
export function enderecoDoPacote(p: Pick<PacoteFixado, 'nome' | 'versao'>): string {
  const curto = p.nome.split('/').pop() as string;
  return `https://registry.npmjs.org/${p.nome}/-/${curto}-${p.versao}.tgz`;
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
  for (const p of PACOTES_DO_GUIA) {
    const tgz = join(cache, `${p.nome.replace(/[@/]/g, '_')}-${p.versao}.tgz`);
    if (!existsSync(tgz) || !integridadeConfere(readFileSync(tgz), p.integridade)) {
      const resposta = await fetch(enderecoDoPacote(p));
      if (!resposta.ok) throw new Error(`${p.nome}@${p.versao}: the registry answered ${resposta.status}`);
      writeFileSync(tgz, new Uint8Array(await resposta.arrayBuffer()));
    }
    if (!integridadeConfere(readFileSync(tgz), p.integridade)) {
      rmSync(tgz, { force: true });
      throw new Error(`${p.nome}@${p.versao}: the package does not match the pinned SHA-512 (tools/site/guia-biblioteca.ts)`);
    }
    const temp = mkdtempSync(join(tmpdir(), 'guia-biblioteca-'));
    try {
      const r = spawnSync('tar', ['-xzf', tgz, '-C', temp, '--strip-components=1', 'package/package.json', ...p.arquivos.map((a) => `package/${a}`)], {
        encoding: 'utf8',
      });
      if (r.status !== 0) throw new Error(`${p.nome}@${p.versao}: could not extract (${r.stderr.trim()})`);
      const licenca = (JSON.parse(readFileSync(join(temp, 'package.json'), 'utf8')) as { license?: string }).license ?? 'unknown';
      licencas.push(`${p.nome} ${p.versao}: ${licenca}`);
      for (const rel of p.arquivos) {
        const nome = rel.split('/').pop() as string;
        // The two LICENSE files keep the name of their package.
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
