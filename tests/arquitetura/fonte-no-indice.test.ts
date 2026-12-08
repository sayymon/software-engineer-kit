// SPDX-License-Identifier: MIT
// Campo `fonte` do index.json (spec servidor-mcp, tarefa 2): cada página aponta para o arquivo do repositório de onde
// nasce (a nota, o overlay do idioma ou o YAML do guia), e o caminho existe. É por ele que o servidor MCP baixa a nota.
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { caminhoNoRepositorio } from '@lib/common/content';
import { loadContent } from '@lib/kit';

const raiz = join(__dirname, '..', '..');
const contentRoot = join(raiz, 'content');
let temp: string | undefined;
afterEach(() => {
  if (temp) rmSync(temp, { recursive: true, force: true });
  temp = undefined;
});

describe('fonte de cada entidade', () => {
  const pt = loadContent(contentRoot, 'pt-BR').entities;

  it('toda entidade com arquivo em content/ tem fonte, e o arquivo existe', () => {
    // Sem fonte só fica o que nasce do código, sem arquivo de conteúdo (os tipos de artefato de lib/guide/taxonomia.ts).
    const sem = pt.filter((e) => !e.fonte);
    expect(sem.every((e) => e.derived && !e.file.startsWith(contentRoot))).toBe(true);
    expect(new Set(sem.map((e) => e.tipo))).toEqual(new Set(['tipo-de-artefato']));
    const faltando = [...new Set(pt.flatMap((e) => (e.fonte ? [e.fonte] : [])))].filter((f) => !existsSync(join(raiz, f)));
    expect(faltando).toEqual([]);
  });

  it('nota aponta para o .md em content/pt-BR; item derivado, para o YAML do guia', () => {
    const nota = pt.find((e) => !e.derived);
    expect(nota?.fonte).toBe(`content/pt-BR/${nota?.relPath}`);
    const derivados = pt.filter((e) => e.derived && e.fonte);
    expect(derivados.length).toBeGreaterThan(1000);
    expect(derivados.every((e) => /^content\/guide\/.+\.yaml$/.test(e.fonte ?? ''))).toBe(true);
  });

  it('em en sem overlay a fonte é o pt-BR; com overlay, o arquivo do overlay', () => {
    temp = mkdtempSync(join(tmpdir(), 'kit-fonte-'));
    mkdirSync(join(temp, 'pt-BR', 'tools'), { recursive: true });
    mkdirSync(join(temp, 'en', 'tools'), { recursive: true });
    const nota = (id: string, nome: string) => `---\nid: ${id}\ntipo: ferramenta\nnome: ${nome}\n---\nTexto.\n`;
    writeFileSync(join(temp, 'pt-BR', 'tools', 'a.md'), nota('a', 'A'));
    writeFileSync(join(temp, 'pt-BR', 'tools', 'b.md'), nota('b', 'B'));
    writeFileSync(join(temp, 'en', 'tools', 'b.md'), '---\nnome: B en\n---\nText.\n');
    const en = loadContent(temp, 'en').entities;
    expect(en.find((e) => e.id === 'a')?.fonte).toBe('content/pt-BR/tools/a.md');
    expect(en.find((e) => e.id === 'b')?.fonte).toBe('content/en/tools/b.md');
  });

  it('arquivo fora da raiz do conteúdo não vira fonte', () => {
    expect(caminhoNoRepositorio(contentRoot, join(raiz, 'package.json'))).toBeUndefined();
    expect(caminhoNoRepositorio(contentRoot, join(contentRoot, 'guide', 'comum.yaml'))).toBe('content/guide/comum.yaml');
  });
});
