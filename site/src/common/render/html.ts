// SPDX-License-Identifier: MIT
// Safe HTML template of the build renderers (spec arquitetura-e-organizacao, Requirement 3). Every value interpolated in
// html`...` is escaped unless it is already Html. Markup that is trusted by origin (the Markdown pipeline output, the SVG of
// our own icons) enters only through raw(), which names the origin, so a `grep "raw("` finds every trusted HTML of the site.
// This is the only module that escapes: tests/arquitetura/template-html.test.ts fails on `esc(` anywhere else in site/src.

/** HTML that is safe to emit: built by html`...`, juntar() or raw(). Interpolating it in html`...` does not escape it again. */
export class Html {
  constructor(readonly __html: string) {}
  /** The markup, for the boundary with Astro (`set:html`) and with code that still builds strings. */
  toString(): string {
    return this.__html;
  }
}

/**
 * What html`...` accepts. Strings and numbers are escaped; Html goes in as it is; null, undefined and false render nothing
 * (so `${cond && html`...`}` works); arrays render each item, with no separator. `true` is not accepted: it is always a bug.
 */
export type Valor = Html | string | number | null | undefined | false | readonly Valor[];

/** Where trusted markup comes from. A new origin is a review decision, so the list is closed. */
export type OrigemConfiavel =
  /** Output of the Markdown pipeline (lib/common/content/site.ts): unified with remark and rehype, which escapes the text. */
  | 'markdown'
  /** SVG or markup written in this repository's code, with no content value inside. */
  | 'svg-proprio'
  /** JSON.stringify output with every `<` written as \u003c, inside <script type="application/json">: it cannot close the tag. */
  | 'json-em-script';

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escapes `& < > " '`: safe in text and in attribute values, with double or single quotes. */
export function esc(value: unknown): string {
  return String(value).replace(/[&<>"']/g, (c) => ESCAPES[c] as string);
}

function render(valor: Valor): string {
  if (valor === null || valor === undefined || valor === false) return '';
  if (valor instanceof Html) return valor.__html;
  if (Array.isArray(valor)) return valor.map(render).join('');
  if (typeof valor === 'string' || typeof valor === 'number') return esc(valor);
  throw new TypeError(`html: valor não suportado (${typeof valor})`);
}

/** Tagged template: the literal parts are markup written in the code; every interpolated value is escaped (see Valor). */
export function html(partes: TemplateStringsArray, ...valores: Valor[]): Html {
  let saida = partes[0] as string;
  for (let i = 0; i < valores.length; i++) saida += render(valores[i] as Valor) + (partes[i + 1] as string);
  return new Html(saida);
}

/** Trusted markup, named by its origin. Never for a value read from content: that goes through html`...`. */
export function raw(confiavel: string, _origem: OrigemConfiavel): Html {
  return new Html(confiavel);
}

/** Joins items with a separator. A string separator is text (escaped); markup between items is passed as Html. */
export function juntar(itens: readonly Valor[], separador: Html | string = ''): Html {
  return new Html(itens.map(render).join(render(separador)));
}

/** True when the value renders nothing (so callers can skip a wrapper around an empty list). */
export function vazio(valor: Valor): boolean {
  return render(valor) === '';
}
