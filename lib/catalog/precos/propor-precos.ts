// SPDX-License-Identifier: MIT
// Price candidates read from the text of an official pricing page (spec precos-automatizados, R2).
// Pure: the page fetch lives in tools/precos/propor.ts. A candidate is a proposal, never a plan.

export type Moeda = 'USD' | 'BRL' | 'EUR' | 'GBP' | 'OUTRA';

export type Candidato = {
  /** Text around the amount, as read. */
  trecho: string;
  moeda: Moeda;
  valor: number;
  /** Words that say the period or unit next to the amount (for example "per user / month", "billed annually"). */
  periodo: string;
  /** Plan name guessed from the words before the amount, empty when none is clear. */
  nomeProvavel: string;
  /** Marked when the amount sits beside another one, or near promotion words: the list price may be the other one. */
  promocional: boolean;
};

const SIMBOLO = /(R\$|US\$|A\$|C\$|\$|€|£)\s?(\d{1,3}(?:[.,]\d{3})+(?![\d])(?:[.,]\d{1,2})?|\d+(?:[.,]\d+)?)/g;
const PERIODO =
  /(per\s+(?:user|seat|member|host|editor|site|dev)[^.]{0,30}?(?:month|mo|year)|\/\s?(?:user|seat|mo|month|yr|year)[^.]{0,25}|per\s+month|per\s+year|billed\s+(?:annually|yearly|monthly)|a\s+month|\/mo)/i;
const PROMO = /(save|off\b|discount|special offer|limited|% off|promo|black friday|first month|trial)/i;
const PLANOS =
  /\b(Free|Starter|Basic|Hobby(?:ist)?|Developer|Standard|Plus|Pro(?:fessional)?|Premium|Team|Business|Scale|Growth|Enterprise|Essentials?|Advanced|Core|Lite|Max|Ultimate|Creator|Studio)\b/g;

export function numero(texto: string): number {
  // "1.299,50" (pt-BR) and "1,299.50" (en-US) both read as 1299.5; "7.25" stays 7.25.
  const t = texto.trim();
  const ultimoPonto = t.lastIndexOf('.');
  const ultimaVirgula = t.lastIndexOf(',');
  const decimal = Math.max(ultimoPonto, ultimaVirgula);
  if (decimal === -1) return Number(t);
  if (/^0[.,]\d+$/.test(t)) return Number(`0.${t.slice(2)}`);
  const casas = t.length - decimal - 1;
  if (casas === 3 && (ultimoPonto === -1 || ultimaVirgula === -1)) return Number(t.replace(/[.,]/g, ''));
  return Number(t.slice(0, decimal).replace(/[.,]/g, '') + '.' + t.slice(decimal + 1));
}

function moedaDe(simbolo: string): Moeda {
  if (simbolo === 'R$') return 'BRL';
  if (simbolo === '€') return 'EUR';
  if (simbolo === '£') return 'GBP';
  if (simbolo === '$' || simbolo === 'US$') return 'USD';
  return 'OUTRA';
}

/** Amounts with a currency symbol, in reading order, with the context needed to review each by hand. */
export function extrairCandidatos(texto: string, limite = 40): Candidato[] {
  const t = texto.replace(/\s+/g, ' ');
  const out: Candidato[] = [];
  const todos = [...t.matchAll(SIMBOLO)];
  for (let i = 0; i < todos.length && out.length < limite; i++) {
    const m = todos[i]!;
    const inicio = m.index ?? 0;
    const fim = inicio + m[0].length;
    const antes = t.slice(Math.max(0, inicio - 80), inicio);
    const depois = t.slice(fim, fim + 90);
    const vizinho = todos[i + 1] && (todos[i + 1]!.index ?? 0) - fim < 6;
    const anterior = todos[i - 1] && inicio - ((todos[i - 1]!.index ?? 0) + todos[i - 1]![0].length) < 6;
    const nomes = [...antes.matchAll(PLANOS)];
    out.push({
      trecho: `${antes.slice(-50)}${m[0]}${depois.slice(0, 60)}`.trim(),
      moeda: moedaDe(m[1]!),
      valor: numero(m[2]!),
      periodo: PERIODO.exec(depois)?.[0]?.trim() ?? '',
      nomeProvavel: nomes.length ? nomes[nomes.length - 1]![0] : '',
      promocional: Boolean(vizinho || anterior || PROMO.test(`${antes.slice(-40)} ${depois.slice(0, 40)}`)),
    });
  }
  return out;
}

export type Proposta = {
  produto: string;
  url: string;
  data: string;
  moedaPredominante: Moeda | null;
  /** Candidates in USD only; the rest is counted in `descartados`. */
  candidatos: Candidato[];
  descartados: { naoDolar: number };
  status: 'candidatos' | 'sem-preco' | 'moeda-errada' | 'bloqueada' | 'erro';
};

/** Keeps the USD candidates and says why a page gave nothing to review. */
export function montarProposta(produto: string, url: string, data: string, texto: string | null, http: number): Proposta {
  const base = { produto, url, data, candidatos: [] as Candidato[], descartados: { naoDolar: 0 }, moedaPredominante: null as Moeda | null };
  if (texto === null) return { ...base, status: http === 403 || http === 429 ? 'bloqueada' : 'erro' };
  const todos = extrairCandidatos(texto);
  const contagem = new Map<Moeda, number>();
  for (const c of todos) contagem.set(c.moeda, (contagem.get(c.moeda) ?? 0) + 1);
  const predominante = [...contagem.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  const usd = todos.filter((c) => c.moeda === 'USD');
  const naoDolar = todos.length - usd.length;
  if (todos.length === 0) return { ...base, status: http === 403 ? 'bloqueada' : 'sem-preco' };
  if (usd.length === 0 || (predominante && predominante !== 'USD' && usd.length < naoDolar)) {
    return { ...base, moedaPredominante: predominante, descartados: { naoDolar }, status: 'moeda-errada' };
  }
  return { ...base, moedaPredominante: predominante, candidatos: usd, descartados: { naoDolar }, status: 'candidatos' };
}
