// SPDX-License-Identifier: MIT
// correcoes-da-avaliacao D09 e D10: relevância dos resultados da busca.
import { describe, expect, it } from 'vitest';
import { casamento, ordenarPorRelevancia } from '../../site/src/common/scripts/relevancia';

describe('casamento', () => {
  it('termo sem palavra correspondente não casa, mesmo que o motor tenha casado um pedaço (D09)', () => {
    expect(casamento('xyzzyqwe', 'Matriz de alocação agente x pessoa')).toBe('nenhum');
  });
  it('palavra inteira casa como inteiro, sem caixa nem acento', () => {
    expect(casamento('RACI', 'A matriz RACI define papéis')).toBe('inteiro');
    expect(casamento('raciocinio', 'Raciocínio complexo')).toBe('inteiro');
  });
  it('palavra que só começa pelo termo casa como prefixo (D10)', () => {
    expect(casamento('RACI', 'Raciocínio complexo e matemática')).toBe('prefixo');
    expect(casamento('gate', 'API gateway')).toBe('prefixo');
  });
  it('com vários termos, o mais fraco decide', () => {
    expect(casamento('teste mutação', 'Teste de mutação')).toBe('inteiro');
    expect(casamento('teste muta', 'Teste de mutação')).toBe('prefixo');
    expect(casamento('teste xyz', 'Teste de mutação')).toBe('nenhum');
  });
});

describe('ordenarPorRelevancia', () => {
  it('põe o termo inteiro antes do prefixo e descarta o resto, mantendo a ordem do motor em cada grupo', () => {
    const itens = ['API gateway', 'Quality gate', 'Gateways', 'x', 'Gate de release'];
    const r = ordenarPorRelevancia('gate', itens, (i) => i);
    expect(r.inteiros).toEqual(['Quality gate', 'Gate de release']);
    expect(r.prefixos).toEqual(['API gateway', 'Gateways']);
  });
  it('a página cujo título é a própria consulta vem primeiro entre as de palavra inteira', () => {
    const itens = ['Kubernetes MCP Server', 'Certified Kubernetes Administrator', 'Kubernetes'];
    const r = ordenarPorRelevancia(
      'kubernetes',
      itens,
      (i) => i,
      (i) => i,
    );
    expect(r.inteiros).toEqual(['Kubernetes', 'Kubernetes MCP Server', 'Certified Kubernetes Administrator']);
  });
});
