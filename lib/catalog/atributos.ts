// SPDX-License-Identifier: MIT
// Old front matter names and what replaces them (spec atributos-e-filtros). The `atributos` check of npm run validate refuses
// them, so a replaced name cannot come back. The notes were migrated once in PR #14; the script left with spec
// arrumacao-pos-arquitetura and lives in the git history. `tipos` limits a rule to the note types where the name had that meaning.
export type Regra = { de: string; para: string | null; tipos?: readonly string[] };

export const REGRAS: readonly Regra[] = [
  { de: 'precoMedio', para: null },
  { de: 'casosDeUsoKit', para: null },
  { de: 'casosDeUsoRelacionados', para: 'casosDeUso' },
  { de: 'padroesRelacionados', para: 'padroes' },
  { de: 'ferramentasRelacionadas', para: 'ferramentas' },
  { de: 'categoriasRelacionadas', para: 'categorias' },
  { de: 'quandoUsar', para: 'quando_usar' },
  { de: 'quandoEvitar', para: 'quando_evitar' },
  { de: 'urlOficial', para: 'website' },
  { de: 'tipos', para: 'formasDeEntrega', tipos: ['ferramenta'] },
  // Free sentences, not links: they no longer share the name of the relation.
  { de: 'casosDeUso', para: 'exemplosDeUso', tipos: ['algoritmo', 'estrutura-de-dados'] },
  { de: 'categoria', para: 'classeDoAlgoritmo', tipos: ['algoritmo'] },
];

export const regrasDoTipo = (tipo: string): Regra[] => REGRAS.filter((r) => !r.tipos || r.tipos.includes(tipo));
