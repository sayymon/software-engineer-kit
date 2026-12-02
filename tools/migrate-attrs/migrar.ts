// SPDX-License-Identifier: MIT
// Text-level rewrite of one note: only the renamed keys of the front matter and the `this.<name>` queries of the body
// change, so order, quoting and comments stay as they are.
import YAML from 'yaml';
import { regrasDoTipo } from './rules';

const vazio = (v: unknown): boolean => v === null || v === '' || (Array.isArray(v) && v.length === 0);

/** Lines [start, end) of a top-level key and its value. */
function bloco(linhas: string[], chave: string): [number, number] | undefined {
  const i = linhas.findIndex((l) => l.startsWith(`${chave}:`));
  if (i < 0) return undefined;
  let j = i + 1;
  while (j < linhas.length && /^(\s|- |-$)/.test(linhas[j])) j++;
  return [i, j];
}

export function migrarNota(texto: string): { texto: string; mudancas: string[] } {
  const m = /^---\n([\s\S]*?\n)---\n/.exec(texto);
  if (!m) return { texto, mudancas: [] };
  const dados = (YAML.parse(m[1]) ?? {}) as Record<string, unknown>;
  const linhas = m[1].split('\n');
  let corpo = texto.slice(m[0].length);
  const mudancas: string[] = [];
  for (const r of regrasDoTipo(String(dados.tipo))) {
    const b = bloco(linhas, r.de);
    if (b) {
      if (r.para === null) {
        linhas.splice(b[0], b[1] - b[0]);
        mudancas.push(`remove ${r.de}`);
      } else {
        const destino = bloco(linhas, r.para);
        if (destino && !vazio(dados[r.de]) && !vazio(dados[r.para])) throw new Error(`${dados.id}: ${r.de} e ${r.para} preenchidos`);
        if (destino && vazio(dados[r.de])) linhas.splice(b[0], b[1] - b[0]);
        else {
          if (destino) linhas.splice(destino[0], destino[1] - destino[0]);
          const i = linhas.findIndex((l) => l.startsWith(`${r.de}:`));
          linhas[i] = r.para + linhas[i].slice(r.de.length);
        }
        mudancas.push(`${r.de} -> ${r.para}`);
      }
    }
    if (r.para !== null) {
      const consulta = new RegExp(`\\bthis\\.${r.de}\\b`, 'g');
      if (consulta.test(corpo)) {
        corpo = corpo.replace(consulta, `this.${r.para}`);
        mudancas.push(`consulta this.${r.de}`);
      }
    }
  }
  return mudancas.length ? { texto: `---\n${linhas.join('\n')}---\n${corpo}`, mudancas } : { texto, mudancas };
}
