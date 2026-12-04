// SPDX-License-Identifier: MIT
// The safe HTML template of the renderers (spec arquitetura-e-organizacao, Requirement 3, task 2.1): every value is escaped
// in text and in attributes, empty values render nothing, lists join, and only raw() lets markup through.
import { describe, expect, it } from 'vitest';
import { type Html, esc, html, juntar, raw, vazio } from '../../site/src/common/render/html';

const s = (h: Html): string => h.__html;

describe('html`...` escapa todo valor por padrão', () => {
  it('escapa & < > " e apóstrofo no texto', () => {
    expect(s(html`<p>${`<script>alert("x") & 'y'</script>`}</p>`)).toBe('<p>&lt;script&gt;alert(&quot;x&quot;) &amp; &#39;y&#39;&lt;/script&gt;</p>');
  });

  it('escapa dentro de atributo, com aspas duplas ou simples', () => {
    const valor = `" onmouseover="alert(1)' x='`;
    expect(s(html`<a title="${valor}">`)).toBe('<a title="&quot; onmouseover=&quot;alert(1)&#39; x=&#39;">');
    expect(s(html`<a title='${valor}'>`)).toBe("<a title='&quot; onmouseover=&quot;alert(1)&#39; x=&#39;'>");
  });

  it('número vira texto; null, undefined e false somem', () => {
    expect(s(html`<b>${3}</b><i>${0}</i>${null}${undefined}${false}`)).toBe('<b>3</b><i>0</i>');
  });

  it('Html interpolado não é escapado de novo', () => {
    const link = html`<a href="${'/a?b=1&c=2'}">${'A & B'}</a>`;
    expect(s(html`<li>${link}</li>`)).toBe('<li><a href="/a?b=1&amp;c=2">A &amp; B</a></li>');
  });

  it('lista renderiza cada item, sem separador, e escapa as strings dela', () => {
    expect(s(html`<ul>${['<a>', html`<li>b</li>`, null]}</ul>`)).toBe('<ul>&lt;a&gt;<li>b</li></ul>');
  });

  it('condição com && some quando falsa e renderiza quando verdadeira', () => {
    const tem = (x: boolean) => s(html`<p>${x && html`<em>sim</em>`}</p>`);
    expect(tem(false)).toBe('<p></p>');
    expect(tem(true)).toBe('<p><em>sim</em></p>');
  });

  it('valor de tipo inesperado falha em vez de virar texto', () => {
    expect(() => html`${true as unknown as string}`).toThrow(TypeError);
    expect(() => html`${{ a: 1 } as unknown as string}`).toThrow(TypeError);
  });
});

describe('raw(): HTML confiável só com origem declarada', () => {
  it('passa sem escape e entra num template como Html', () => {
    const md = raw('<p>texto <em>já</em> renderizado</p>', 'markdown');
    expect(s(html`<section>${md}</section>`)).toBe('<section><p>texto <em>já</em> renderizado</p></section>');
  });
});

describe('juntar()', () => {
  it('junta itens com separador de texto escapado', () => {
    expect(s(juntar(['a', 'b<'], ' & '))).toBe('a &amp; b&lt;');
  });

  it('junta com separador de marcação quando o separador é Html', () => {
    expect(s(juntar([html`<b>1</b>`, '2'], html`<br>`))).toBe('<b>1</b><br>2');
  });

  it('lista vazia dá Html vazio', () => {
    expect(s(juntar([], ', '))).toBe('');
    expect(vazio(juntar([]))).toBe(true);
    expect(vazio(html`<i></i>`)).toBe(false);
  });
});

describe('fronteira com código que ainda monta strings', () => {
  it('Html vira a marcação ao ser convertido em string (set:html do Astro)', () => {
    expect(`${html`<b>${'x'}</b>`}`).toBe('<b>x</b>');
    expect(String(raw('<i>y</i>', 'svg-proprio'))).toBe('<i>y</i>');
  });

  it('esc escapa os cinco caracteres', () => {
    expect(esc(`&<>"'`)).toBe('&amp;&lt;&gt;&quot;&#39;');
  });
});
