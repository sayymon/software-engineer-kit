// SPDX-License-Identifier: MIT
// Grading of the sek-mcp eval (spec servidor-mcp, task 14): compares the first tool call of the model with the
// expected tool and arguments of a case. Pure, so the rules are tested without calling a model.

export type Caso = {
  id: string;
  pedido: string;
  /** Expected first tool; null means the model should answer without any tool. */
  ferramenta: string | null;
  /** Arguments that must match: strings ignore case and outer spaces, a list accepts any of its values. */
  args?: Record<string, unknown>;
  /** Other first calls that are reasonable for the request; counted apart from the exact hits. */
  aceitas?: string[];
};

export type Chamada = { nome: string; args: Record<string, unknown> } | null;

export type Nota = 'certo' | 'aceitavel' | 'errado';

export type Resultado = { nota: Nota; motivo: string };

const normalizar = (v: unknown): unknown => (typeof v === 'string' ? v.trim().toLowerCase() : v);

function argumentoBate(esperado: unknown, recebido: unknown): boolean {
  if (Array.isArray(esperado)) return esperado.some((e) => argumentoBate(e, recebido));
  return normalizar(esperado) === normalizar(recebido);
}

/** Grades one case from the first tool call the model made (null when it made none). */
export function avaliar(caso: Caso, chamada: Chamada): Resultado {
  if (caso.ferramenta === null) {
    return chamada === null ? { nota: 'certo', motivo: 'respondeu sem ferramenta' } : { nota: 'errado', motivo: `chamou ${chamada.nome} sem precisar` };
  }
  if (chamada === null) return { nota: 'errado', motivo: `não chamou ferramenta (esperada ${caso.ferramenta})` };
  if (chamada.nome !== caso.ferramenta) {
    if (caso.aceitas?.includes(chamada.nome)) return { nota: 'aceitavel', motivo: `chamou ${chamada.nome}, aceita no lugar de ${caso.ferramenta}` };
    return { nota: 'errado', motivo: `chamou ${chamada.nome}, esperada ${caso.ferramenta}` };
  }
  const diferentes = Object.entries(caso.args ?? {}).filter(([k, v]) => !argumentoBate(v, chamada.args[k]));
  if (diferentes.length > 0) {
    const detalhe = diferentes.map(([k, v]) => `${k}=${JSON.stringify(chamada.args[k])} (esperado ${JSON.stringify(v)})`).join(', ');
    return { nota: 'errado', motivo: `${caso.ferramenta} com argumento diferente: ${detalhe}` };
  }
  return { nota: 'certo', motivo: caso.ferramenta };
}

export type Placar = { total: number; certos: number; aceitaveis: number; errados: number; taxa: number; taxaComAceitas: number };

export function placar(notas: readonly Nota[]): Placar {
  const total = notas.length;
  const certos = notas.filter((n) => n === 'certo').length;
  const aceitaveis = notas.filter((n) => n === 'aceitavel').length;
  const pct = (n: number) => (total === 0 ? 0 : Math.round((n / total) * 1000) / 10);
  return { total, certos, aceitaveis, errados: total - certos - aceitaveis, taxa: pct(certos), taxaComAceitas: pct(certos + aceitaveis) };
}
