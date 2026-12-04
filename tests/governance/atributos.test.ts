// SPDX-License-Identifier: MIT
import { describe, expect, it } from 'vitest';
import { nomesAntigos } from '../../tools/validate/checks/atributos';

describe('atributos check', () => {
  it('points the new name', () => {
    expect(nomesAntigos('licenca', { urlOficial: 'x', quando_usar: [] })).toEqual(["use 'website' no lugar de 'urlOficial'"]);
    expect(nomesAntigos('padrao', { casosDeUso: [], categoria: 'x' })).toEqual([]);
  });
});
