// SPDX-License-Identifier: MIT
import { describe, expect, it } from 'vitest';
import { migrarNota } from '../../tools/migrate-attrs/migrar';
import { nomesAntigos } from '../../tools/validate/checks/atributos';

const nota = (corpo: string, texto = 'texto\n') => `---\n${corpo}---\n${texto}`;

describe('migrarNota', () => {
  it('renames keys by note type, removes dropped ones and rewrites body queries', () => {
    const r = migrarNota(
      nota('id: a\ntipo: algoritmo\ncategoria: guloso\ncasosDeUso:\n  - ordenar\n  - agendar\ncasosDeUsoKit: []\n', 'Classe: `= this.categoria`\n'),
    );
    expect(r.texto).toBe(
      nota('id: a\ntipo: algoritmo\nclasseDoAlgoritmo: guloso\nexemplosDeUso:\n  - ordenar\n  - agendar\n', 'Classe: `= this.classeDoAlgoritmo`\n'),
    );
  });

  it('keeps casosDeUso as a relation outside algorithms, and is a no-op the second time', () => {
    const ferramenta = nota('id: f\ntipo: ferramenta\ntipos:\n- SAAS\ncasosDeUso:\n- "[[x]]"\nprecoMedio: 0\n');
    const uma = migrarNota(ferramenta).texto;
    expect(uma).toBe(nota('id: f\ntipo: ferramenta\nformasDeEntrega:\n- SAAS\ncasosDeUso:\n- "[[x]]"\n'));
    expect(migrarNota(uma).mudancas).toEqual([]);
  });

  it('refuses to merge two filled fields', () => {
    expect(() => migrarNota(nota('id: p\ntipo: padrao\npadroes: [a]\npadroesRelacionados: [b]\n'))).toThrow(/preenchidos/);
  });
});

describe('atributos check', () => {
  it('points the new name', () => {
    expect(nomesAntigos('licenca', { urlOficial: 'x', quando_usar: [] })).toEqual(["use 'website' no lugar de 'urlOficial'"]);
    expect(nomesAntigos('padrao', { casosDeUso: [], categoria: 'x' })).toEqual([]);
  });
});
