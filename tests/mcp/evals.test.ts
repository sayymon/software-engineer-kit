// SPDX-License-Identifier: MIT
// Eval of the sek-mcp (spec servidor-mcp, task 14): the grading rules and the cases file. The eval itself calls a
// model and runs only on the owner's machine (npm run mcp:eval); these tests keep the cases in step with the server.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { avaliar, type Caso, placar } from '../../mcp/evals/avaliar';
import { TOOLS } from '../../mcp/src/catalog';

const casos = (JSON.parse(readFileSync('mcp/evals/casos.json', 'utf8')) as { casos: Caso[] }).casos;
const nomes = new Set(TOOLS.map((t) => t.name));

describe('avaliar', () => {
  const caso: Caso = { id: 'x', pedido: 'p', ferramenta: 'read_flow', args: { id: 'incidente' }, aceitas: ['guide_demand'] };

  it('certo com a ferramenta e os argumentos esperados, sem diferença de maiúsculas', () => {
    expect(avaliar(caso, { nome: 'read_flow', args: { id: ' Incidente ', locale: 'pt-BR' } }).nota).toBe('certo');
  });
  it('aceitável quando a primeira chamada é uma das aceitas', () => {
    expect(avaliar(caso, { nome: 'guide_demand', args: {} }).nota).toBe('aceitavel');
  });
  it('errado com argumento diferente, dizendo qual', () => {
    const r = avaliar(caso, { nome: 'read_flow', args: { id: 'bug' } });
    expect(r.nota).toBe('errado');
    expect(r.motivo).toContain('id="bug"');
  });
  it('lista de valores aceita qualquer um', () => {
    const c: Caso = { ...caso, args: { demand: ['migracao', 'trocar o banco'] } };
    expect(avaliar(c, { nome: 'read_flow', args: { demand: 'trocar o banco' } }).nota).toBe('certo');
  });
  it('sem chamada é errado, e certo quando nenhuma ferramenta era esperada', () => {
    expect(avaliar(caso, null).nota).toBe('errado');
    expect(avaliar({ ...caso, ferramenta: null }, null).nota).toBe('certo');
    expect(avaliar({ ...caso, ferramenta: null }, { nome: 'search', args: {} }).nota).toBe('errado');
  });
  it('placar com e sem as aceitas', () => {
    expect(placar(['certo', 'aceitavel', 'errado', 'certo'])).toEqual({ total: 4, certos: 2, aceitaveis: 1, errados: 1, taxa: 50, taxaComAceitas: 75 });
  });
});

describe('casos.json', () => {
  it('entre 30 e 40 casos, com ids únicos', () => {
    expect(casos.length).toBeGreaterThanOrEqual(30);
    expect(casos.length).toBeLessThanOrEqual(40);
    expect(new Set(casos.map((c) => c.id)).size).toBe(casos.length);
  });
  it('toda ferramenta esperada ou aceita existe no servidor', () => {
    for (const c of casos) {
      if (c.ferramenta !== null) expect(nomes, c.id).toContain(c.ferramenta);
      for (const a of c.aceitas ?? []) expect(nomes, c.id).toContain(a);
    }
  });
  it('pelo menos três casos por ferramenta', () => {
    for (const nome of nomes) expect(casos.filter((c) => c.ferramenta === nome).length, nome).toBeGreaterThanOrEqual(3);
  });
  it('pedidos em pt-BR e em inglês', () => {
    const ingles = casos.filter((c) => /\b(the|what|which|show|me|my|I'm|I'll)\b/.test(c.pedido)).length;
    expect(ingles).toBeGreaterThanOrEqual(8);
    expect(casos.length - ingles).toBeGreaterThanOrEqual(15);
  });
});
