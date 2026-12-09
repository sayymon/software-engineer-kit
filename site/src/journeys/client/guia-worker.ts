// SPDX-License-Identifier: MIT
// Classifier in a worker: only understands the message, writes nothing. Nothing is loaded before the person allows it.
import { EXEMPLOS } from '@lib/common/guia/exemplos';
import { type Intencao, ordenarIntencoes } from '@lib/common/guia/entender';

// The library is served by this site itself (tools/site/guia-biblioteca.ts), checked against a pinned SHA-512 at build time.
const BIBLIOTECA = 'vendor/guia';
const MODELO = 'Xenova/multilingual-e5-small';
// Fixed revision of the model files, so they do not change by themselves.
const REVISAO = '761b726dd34fb83930e26aab4e9ac3899aa1fa78';
const PREFIXO = 'query: ';

type Pedido = { tipo: 'carregar'; base: string } | { tipo: 'classificar'; id: number; texto: string };
let classificar: ((texto: string) => Promise<{ ordem: Intencao[]; folga: number }>) | undefined;

async function carregar(base: string): Promise<void> {
  const pasta = new URL(`${base.replace(/\/$/, '')}/${BIBLIOTECA}/`, self.location.origin).href;
  const { pipeline, env } = await import(/* @vite-ignore */ `${pasta}transformers.min.js`);
  // The WebAssembly engine too comes from this site, not from the default public CDN.
  env.backends.onnx.wasm.wasmPaths = { mjs: `${pasta}ort-wasm-simd-threaded.asyncify.mjs`, wasm: `${pasta}ort-wasm-simd-threaded.asyncify.wasm` };
  const progresso = (p: { status: string; file?: string; progress?: number }) => {
    if (p.status === 'progress' && p.file?.endsWith('.onnx')) self.postMessage({ tipo: 'progresso', n: Math.round(p.progress ?? 0) });
  };
  const extrair = await pipeline('feature-extraction', MODELO, { revision: REVISAO, dtype: 'q8', device: 'wasm', progress_callback: progresso });
  const vetores = async (textos: readonly string[]): Promise<number[][]> =>
    (
      await extrair(
        textos.map((t) => PREFIXO + t),
        { pooling: 'mean', normalize: true },
      )
    ).tolist();
  const exemplos: Partial<Record<Intencao, number[][]>> = {};
  for (const [intencao, frases] of Object.entries(EXEMPLOS)) exemplos[intencao as Intencao] = await vetores(frases);
  classificar = async (texto) => ordenarIntencoes((await vetores([texto]))[0] as number[], exemplos);
}

self.onmessage = async (e: MessageEvent<Pedido>) => {
  try {
    if (e.data.tipo === 'carregar') {
      await carregar(e.data.base);
      self.postMessage({ tipo: 'pronto' });
    } else if (classificar) {
      self.postMessage({ tipo: 'resultado', id: e.data.id, ...(await classificar(e.data.texto)) });
    }
  } catch {
    self.postMessage({ tipo: 'falhou' });
  }
};
