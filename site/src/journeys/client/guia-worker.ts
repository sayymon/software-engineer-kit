// SPDX-License-Identifier: MIT
// Classifier in a worker: only understands the message, writes nothing. Nothing is loaded before the person allows it.
import { EXEMPLOS } from '@lib/common/guia/exemplos';
import { type Intencao, ordenarIntencoes } from '@lib/common/guia/entender';

// PREVIEW ONLY: pinned CDN import. Before publishing, the library must come from the build (spec, design "Regras").
const BIBLIOTECA = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2';
const MODELO = 'Xenova/multilingual-e5-small';
// Fixed revision of the model files, so they do not change by themselves.
const REVISAO = '761b726dd34fb83930e26aab4e9ac3899aa1fa78';
const PREFIXO = 'query: ';

type Pedido = { tipo: 'carregar' } | { tipo: 'classificar'; id: number; texto: string };
let classificar: ((texto: string) => Promise<{ ordem: Intencao[]; folga: number }>) | undefined;

async function carregar(): Promise<void> {
  const { pipeline } = await import(/* @vite-ignore */ BIBLIOTECA);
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
      await carregar();
      self.postMessage({ tipo: 'pronto' });
    } else if (classificar) {
      self.postMessage({ tipo: 'resultado', id: e.data.id, ...(await classificar(e.data.texto)) });
    }
  } catch {
    self.postMessage({ tipo: 'falhou' });
  }
};
