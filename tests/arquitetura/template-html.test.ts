// SPDX-License-Identifier: MIT
// HTML is safe by default (spec arquitetura-e-organizacao, Requirement 3, task 2.4): the renderers build markup with the
// template of site/src/common/render/html.ts, which escapes every value. Escaping by hand is how a value once reached the
// HTML raw (CodeQL alert of PR #25), so `esc(` outside the template fails here, and every raw() names a known origin.
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { describe, expect, it } from 'vitest';

const raiz = join(__dirname, '..', '..');
const TEMPLATE = 'site/src/common/render/html.ts';
const ORIGENS = ['markdown', 'svg-proprio', 'json-em-script'];

function arquivos(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? arquivos(join(dir, e.name)) : /\.(ts|astro)$/.test(e.name) ? [join(dir, e.name)] : [],
  );
}

/** The origin of each raw( call: the last quoted literal before the parenthesis that closes the call. */
function origensDeRaw(texto: string): string[] {
  const origens: string[] = [];
  for (const m of texto.matchAll(/\braw\(/g)) {
    const inicio = (m.index ?? 0) + m[0].length;
    let nivel = 1;
    let i = inicio;
    for (; i < texto.length && nivel > 0; i++) {
      if (texto[i] === '(') nivel++;
      else if (texto[i] === ')') nivel--;
    }
    const literais = [...texto.slice(inicio, i - 1).matchAll(/'([^'\n]*)'/g)];
    origens.push(literais.at(-1)?.[1] ?? '(sem origem)');
  }
  return origens;
}

const fontes = arquivos(join(raiz, 'site/src')).map((f) => ({ caminho: relative(raiz, f).split(sep).join('/'), texto: readFileSync(f, 'utf8') }));

describe('HTML seguro por padrão', () => {
  it('ninguém escapa à mão: `esc(` só existe no módulo do template', () => {
    const fora = fontes.filter((f) => f.caminho !== TEMPLATE && /\besc\(/.test(f.texto)).map((f) => f.caminho);
    expect(fora).toEqual([]);
  });

  it('todo raw() declara uma origem confiável conhecida', () => {
    const usos = fontes.flatMap((f) => (f.caminho === TEMPLATE ? [] : origensDeRaw(f.texto).map((origem) => ({ caminho: f.caminho, origem }))));
    expect(usos.length).toBeGreaterThan(0);
    expect(usos.filter((u) => !ORIGENS.includes(u.origem))).toEqual([]);
  });

  it('a lista de origens do teste é a mesma do template', () => {
    const template = fontes.find((f) => f.caminho === TEMPLATE)!.texto;
    const declaradas = [...(/export type OrigemConfiavel =([\s\S]*?);/.exec(template)?.[1] ?? '').matchAll(/\|\s*'([^']+)'/g)].map((m) => m[1]);
    expect(declaradas.sort()).toEqual([...ORIGENS].sort());
  });
});
