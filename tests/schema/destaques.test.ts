// SPDX-License-Identifier: MIT
import { describe, expect, it } from 'vitest';
import { Destaque } from '@lib/schema/destaques';
import { TabelaRow } from '@lib/schema/tabela';

const base = { nivel: 'essencial', criterio: 'não verificado' };

describe('destaque declarado pela ferramenta', () => {
  it('aponta para uma categoria ou para um caso de uso, nunca para os dois', () => {
    expect(Destaque.safeParse({ ...base, categoria: 'objetos_cdn' }).success).toBe(true);
    expect(Destaque.safeParse({ ...base, casoDeUso: 'revisao_de_codigo' }).success).toBe(true);
    expect(Destaque.safeParse({ ...base }).success).toBe(false);
    expect(Destaque.safeParse({ ...base, categoria: 'a', casoDeUso: 'b' }).success).toBe(false);
  });

  it('a variação só vai com caso de uso', () => {
    expect(Destaque.safeParse({ ...base, casoDeUso: 'b', variacao: 'equipes-pequenas' }).success).toBe(true);
    expect(Destaque.safeParse({ ...base, categoria: 'a', variacao: 'x' }).success).toBe(false);
  });

  it('exige o critério e o nível de uma lista fechada', () => {
    expect(Destaque.safeParse({ categoria: 'a', nivel: 'essencial' }).success).toBe(false);
    expect(Destaque.safeParse({ categoria: 'a', nivel: 'essencial', criterio: '' }).success).toBe(false);
    expect(Destaque.safeParse({ categoria: 'a', nivel: 'barata', criterio: 'x' }).success).toBe(false);
  });

  it('a linha de tabela também declara destaques', () => {
    const linha = {
      id: 'x',
      nome: 'X',
      categorias: ['C'],
      plataformas: [],
      linguagens: [],
      porte: [],
      segmentos: [],
      preco: { modelo: [], usd: null, status: 'nao-verificado', fonte: null, data: null },
    };
    expect(TabelaRow.safeParse({ ...linha, destaques: [{ ...base, categoria: 'a' }] }).success).toBe(true);
    expect(TabelaRow.safeParse({ ...linha, destaques: [{ nivel: 'essencial', categoria: 'a' }] }).success).toBe(false);
  });
});
