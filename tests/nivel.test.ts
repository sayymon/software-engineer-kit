// SPDX-License-Identifier: MIT
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { LoadedEntity } from '../lib/content';
import { ligarNomes, nomesSemLink } from '../tools/relatorio-nivel/nomes';
import { violacoesDeNivel } from '../tools/validate/checks/nivel';

const nota = (id: string, tipo: string, data: Record<string, unknown> = {}, body = '') =>
  ({ id, tipo, body, relPath: `${id}.md`, data: { id, tipo, nome: id, ...data } }) as unknown as LoadedEntity;

const ferramenta = nota('alfa_tool', 'ferramenta', { nome: 'Alfa Tool' });
const empresa = nota('beta_corp', 'empresa', { nome: 'Beta Corp' });

describe('violacoesDeNivel', () => {
  it('aponta campo, corpo e linha de tabela em nota abstrata, e ignora fontes', () => {
    const cat = nota('cat', 'categoria', { maisBarata: ['[[alfa_tool]]', 'tabela:got'], fontes: [{ titulo: '[[beta_corp]]' }] }, 'Veja [[beta_corp]].');
    expect(violacoesDeNivel([ferramenta, empresa, cat]).map((v) => `${v.onde} ${v.alvo}`)).toEqual([
      'campo alfa_tool',
      'campo tabela:got',
      'corpo beta_corp',
    ]);
  });

  it('permite empresa em guia, mas não ferramenta', () => {
    const guia = nota('guia', 'guia-pratico', {}, '[[beta_corp]] e [[alfa_tool]]');
    expect(violacoesDeNivel([ferramenta, empresa, guia]).map((v) => v.alvo)).toEqual(['alfa_tool']);
  });

  it('não aponta nota concreta', () => {
    expect(violacoesDeNivel([ferramenta, nota('stack', 'stack', {}, '[[alfa_tool]]')])).toEqual([]);
  });
});

describe('nomesSemLink', () => {
  it('acha o nome em texto e ignora link, código, URL e título', () => {
    const solto = nota('p', 'padrao', {}, 'Use Alfa Tool.');
    const limpo = nota('q', 'padrao', {}, '## Alfa Tool\n[[alfa_tool|Alfa Tool]] `Alfa Tool` https://x.test/Alfa Alfa-Tool');
    expect(nomesSemLink([ferramenta, solto, limpo])).toEqual([
      { origem: 'p', tipo: 'padrao', nome: 'Alfa Tool', alvo: 'alfa_tool', tipoAlvo: 'ferramenta', permitido: false },
    ]);
  });
});

describe('ligar nomes', () => {
  const montar = (corpo: string) => {
    const dir = mkdtempSync(join(tmpdir(), 'ligar-'));
    const arquivo = join(dir, 'a.md');
    writeFileSync(arquivo, `---\nid: a\ntipo: ferramenta\nnome: A\n---\n${corpo}\n`);
    const e = (id: string, tipo: string, nome: string, file = ''): LoadedEntity =>
      ({ id, tipo, data: { nome }, body: id === 'a' ? corpo : '', file, relPath: '', locale: 'pt-BR', fallback: false, stale: false }) as LoadedEntity;
    return { arquivo, entidades: [e('a', 'ferramenta', 'A', arquivo), e('locust', 'ferramenta', 'Locust'), e('redis', 'ferramenta', 'Redis')] };
  };

  it('liga a primeira menção e deixa código, links e nomes de produto maiores', () => {
    const { arquivo, entidades } = montar('Use Locust e depois Locust.\n- Redis MCP\n`Locust` e [Locust](https://x.dev)\n## Locust');
    ligarNomes(entidades, true);
    const texto = readFileSync(arquivo, 'utf8');
    expect(texto).toContain('Use [[locust|Locust]] e depois Locust.');
    expect(texto).toContain('- Redis MCP');
    expect(texto).toContain('`Locust` e [Locust](https://x.dev)');
    expect(texto).toContain('## Locust');
  });

  it('com --seco não grava', () => {
    const { arquivo, entidades } = montar('Use Locust.');
    expect(ligarNomes(entidades, false)).toHaveLength(1);
    expect(readFileSync(arquivo, 'utf8')).not.toContain('[[locust');
  });
});
