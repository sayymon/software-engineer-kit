// SPDX-License-Identifier: MIT
// Editorial style of the content tree (spec revisao-editorial-agnostica, R4.1): no dashes used as punctuation and no emojis.
// Since correcoes-da-avaliacao D01 (lote 0 da sessao-editorial): no Obsidian Dataview expression either, the site does not run it.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { extname, join, relative } from 'node:path';
import { fail, na, ok, type Check } from '../types';

const EXT = new Set(['.md', '.yaml', '.yml', '.json']);
/** Em and en dash. */
const TRAVESSAO = /[–—]/u;
/** Inline Dataview expression (`= this.campo`): the site would show it as raw code. */
const DATAVIEW = /`=\s*this\./;
/** Pictographs, except typographic symbols that Unicode also classifies as such (copyright, trademark, arrows). */
const EMOJI = /(?![©®™↔-↪])\p{Extended_Pictographic}|[️‍]/u;

function arquivos(dir: string, out: string[] = []): string[] {
  for (const nome of readdirSync(dir).sort()) {
    const caminho = join(dir, nome);
    if (statSync(caminho).isDirectory()) arquivos(caminho, out);
    else if (EXT.has(extname(nome))) out.push(caminho);
  }
  return out;
}

export const estilo: Check = {
  name: 'estilo',
  description: 'no em or en dash, no emoji and no Dataview expression in content/',
  run(ctx) {
    if (!existsSync(ctx.contentRoot)) return na('no content folder');
    const lista = arquivos(ctx.contentRoot);
    const problemas: string[] = [];
    for (const arquivo of lista) {
      readFileSync(arquivo, 'utf8')
        .split('\n')
        .forEach((linha, i) => {
          const onde = `${relative(ctx.root, arquivo)}:${i + 1}`;
          if (TRAVESSAO.test(linha)) problemas.push(`${onde} travessão`);
          if (EMOJI.test(linha)) problemas.push(`${onde} emoji`);
          if (DATAVIEW.test(linha)) problemas.push(`${onde} expressão Dataview`);
        });
    }
    return problemas.length ? fail(problemas) : ok(`${lista.length} files`);
  },
};
