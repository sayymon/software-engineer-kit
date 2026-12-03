// SPDX-License-Identifier: MIT
import { describe, expect, it } from 'vitest';
import { TabelaRow } from '@lib/catalog/schema/tabela';

const linha = {
  id: 'x',
  nome: 'X',
  categorias: ['C'],
  plataformas: [],
  linguagens: [],
  porte: [],
  segmentos: [],
};

describe('linha de tabela', () => {
  it('declara casos de uso e padrões, sem exigir', () => {
    expect(TabelaRow.safeParse(linha).success).toBe(true);
    expect(TabelaRow.safeParse({ ...linha, casosDeUso: ['a_b'], padroes: ['c'] }).success).toBe(true);
    expect(TabelaRow.safeParse({ ...linha, padroes: ['[[c]]'] }).success).toBe(false);
  });
});
