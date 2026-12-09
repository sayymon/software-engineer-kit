// SPDX-License-Identifier: MIT
// Classificador por similaridade, no navegador (Transformers.js, WASM). Só entende a fala; não escreve nada.
import { ordenarIntencoes } from './guia.mjs';

export const MODELOS = {
  'Xenova/multilingual-e5-small': { nome: 'E5 small multilíngue, cerca de 135 MB', prefixo: 'query: ' },
  'Xenova/paraphrase-multilingual-MiniLM-L12-v2': { nome: 'MiniLM multilíngue, cerca de 135 MB', prefixo: '' },
};

export async function criarClassificador(modelo, aoProgredir = () => {}) {
  const { pipeline } = await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2');
  const extrair = await pipeline('feature-extraction', modelo, { dtype: 'q8', device: 'wasm', progress_callback: aoProgredir });
  const vetor = async (textos) => (await extrair(textos.map((t) => MODELOS[modelo].prefixo + t), { pooling: 'mean', normalize: true })).tolist();
  const brutos = await (await fetch('exemplos.json')).json();
  const exemplos = Object.fromEntries(await Promise.all(Object.entries(brutos).map(async ([k, v]) => [k, await vetor(v)])));
  return async (texto) => ordenarIntencoes((await vetor([texto]))[0], exemplos);
}
