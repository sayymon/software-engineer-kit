// SPDX-License-Identifier: MIT
// spec telas-largas, Requirement 4: the body's opening heading that repeats the note name leaves the page, once.
import { describe, expect, it } from 'vitest';
import { semTituloRepetido } from '../../site/src/common/render/entity';

describe('semTituloRepetido', () => {
  it('drops the opening heading equal to the name', () => {
    expect(semTituloRepetido('# Mapa de Segurança\n\n## Descrição\ntexto', 'Mapa de Segurança')).toBe('## Descrição\ntexto');
  });
  it('compares without accents, case or extra spaces', () => {
    expect(semTituloRepetido('#  mapa de seguranca \ntexto', 'Mapa de  Segurança')).toBe('texto');
  });
  it('keeps a heading that differs from the name and later headings', () => {
    expect(semTituloRepetido('# Outro título\ntexto', 'Mapa')).toBe('# Outro título\ntexto');
    expect(semTituloRepetido('texto\n# Mapa', 'Mapa')).toBe('texto\n# Mapa');
    expect(semTituloRepetido('## Mapa\ntexto', 'Mapa')).toBe('## Mapa\ntexto');
  });
  it('leaves an empty body when the heading was all there was', () => {
    expect(semTituloRepetido('# Mapa', 'Mapa')).toBe('');
  });
});

import { termosParaTela } from '@lib/common/palco/qualidade';

describe('termosParaTela (Requirement 2)', () => {
  it('keeps the count up to 1920x1080 and grows with the area, at most twice', () => {
    expect(termosParaTela(32, 1440, 900)).toBe(32);
    expect(termosParaTela(32, 1920, 1080)).toBe(32);
    expect(termosParaTela(32, 2560, 1080)).toBe(43);
    expect(termosParaTela(32, 3440, 1440)).toBe(64);
  });
});

import { marcarListasLongas, secoesDaNota } from '../../site/src/common/render/entity';

const links = (n: number) => Array.from({ length: n }, (_, i) => `<li><a href="/x${i}/">Item ${i}</a></li>`).join('\n');

describe('long link lists and the side index (Requirement 3)', () => {
  it('marks link-only lists longer than 8 items and leaves the others', () => {
    expect(marcarListasLongas(`<ul>\n${links(9)}\n</ul>`)).toContain('<ul class="lista-longa">');
    expect(marcarListasLongas(`<ul>\n${links(8)}\n</ul>`)).toBe(`<ul>\n${links(8)}\n</ul>`);
    const misturada = `<ul>\n${links(9)}\n<li>texto solto</li>\n</ul>`;
    expect(marcarListasLongas(misturada)).toBe(misturada);
  });
  it('lists the h2 with an id, keeps their escaped text and needs at least 3', () => {
    const html = '<h2 id="a">📖 A &amp; B</h2><h2>sem id</h2><h2 id="b"><span>B</span></h2><h2 id="c">C</h2>';
    expect(secoesDaNota(html)).toEqual([
      { id: 'a', texto: '📖 A &amp; B' },
      { id: 'b', texto: 'B' },
      { id: 'c', texto: 'C' },
    ]);
    expect(secoesDaNota('<h2 id="a">A</h2><h2 id="b">B</h2>')).toEqual([]);
    // Nested tags cannot rebuild markup after stripping (CodeQL js/incomplete-multi-character-sanitization).
    const aninhado = '<h2 id="x"><scr<script>ipt>alert(1)</h2><h2 id="y">Y</h2><h2 id="z">Z</h2>';
    expect(secoesDaNota(aninhado)[0]!.texto).not.toMatch(/[<>]/);
  });
});
