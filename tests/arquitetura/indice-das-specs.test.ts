// SPDX-License-Identifier: MIT
// Index of the specs (spec arquitetura-e-organizacao, Requirement 1).
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { celula, contarTarefas, gerarIndice, lerEstado, lerSpecs, problemasDasSpecs, relatorioDeProgresso } from '../../tools/specs/indice';
import { specs as checkDasSpecs } from '../../tools/validate/checks/specs';
import { createContext } from '../../tools/validate/context';

function repo(specs: Record<string, { requirements?: string; tasks?: string }>): string {
  const root = mkdtempSync(join(tmpdir(), 'kit-specs-'));
  for (const [nome, arquivos] of Object.entries(specs)) {
    mkdirSync(join(root, '.kiro/specs', nome), { recursive: true });
    if (arquivos.requirements !== undefined) writeFileSync(join(root, '.kiro/specs', nome, 'requirements.md'), arquivos.requirements);
    if (arquivos.tasks !== undefined) writeFileSync(join(root, '.kiro/specs', nome, 'tasks.md'), arquivos.tasks);
  }
  return root;
}

describe('lerEstado', () => {
  it('splits the state word from the detail', () => {
    expect(lerEstado('# T\n\nEstado: concluída em 2026-11-28 (PR #12).\n')).toEqual({ estado: 'concluída', detalhe: 'em 2026-11-28 (PR #12).' });
    expect(lerEstado('Estado: ativa.')).toEqual({ estado: 'ativa', detalhe: '' });
  });

  it('reports an unknown state and a missing line', () => {
    expect(lerEstado('Estado: aprovado em 2026-11-30')?.estado).toBeUndefined();
    expect(lerEstado('# Sem estado')).toBeUndefined();
  });
});

describe('contarTarefas', () => {
  it('counts done, open and struck tasks, including the optional marker', () => {
    const tasks = [
      '- [x] 1.1 feita',
      '- [ ] 1.2 aberta',
      '  - [x] 1.3 subtarefa feita',
      '- [x] ~~1.4 saiu~~ (superada)',
      '- [ ]* 1.5 opcional',
      'texto - [ ] no meio',
    ].join('\n');
    expect(contarTarefas(tasks)).toEqual({ feitas: 2, abertas: 2, riscadas: 1 });
  });
});

describe('celula', () => {
  it('escapes the backslash before the pipe and folds whitespace', () => {
    expect(celula('a | b')).toBe('a \\| b');
    expect(celula('c:\\x\\|y')).toBe('c:\\\\x\\\\\\|y');
    expect(celula(' linha\n  nova ')).toBe('linha nova');
  });
});

describe('índice', () => {
  const root = repo({
    beta: { requirements: '# B\n\nEstado: pausada em 2026-12-01: sem pessoa.\n', tasks: '- [ ] 1 a\n' },
    alfa: { requirements: '# A\n\nEstado: concluída em 2026-11-01 (PR #1).\n', tasks: '- [x] 1 a\n- [x] ~~2 b~~ (x)\n' },
    gama: { requirements: '# G\n\nsem linha\n' },
  });

  it('groups by state in the declared order, without task progress', () => {
    const texto = gerarIndice(lerSpecs(root));
    expect(texto.indexOf('## Pausada (1)')).toBeLessThan(texto.indexOf('## Concluída (1)'));
    expect(texto).toContain('| [alfa](alfa/) | em 2026-11-01 (PR #1). |');
    expect(texto).toContain('| [beta](beta/) | em 2026-12-01: sem pessoa. |');
    expect(texto).not.toContain('fora do plano');
  });

  it('checking a task does not change the committed index; the report shows the progress', () => {
    const antes = gerarIndice(lerSpecs(root));
    writeFileSync(join(root, '.kiro/specs/beta/tasks.md'), '- [x] 1 a\n');
    expect(gerarIndice(lerSpecs(root))).toBe(antes);
    expect(relatorioDeProgresso(lerSpecs(root))).toMatch(/alfa\s+concluída\s+1\/1 \(1 fora do plano\)/);
    expect(relatorioDeProgresso(lerSpecs(root))).toMatch(/beta\s+pausada\s+1\/1/);
  });

  it('flags a spec without a state line', () => {
    expect(problemasDasSpecs(lerSpecs(root), root)).toEqual(['gama: sem a linha "Estado:" no requirements.md']);
  });

  it('the specs check fails when the index is stale and passes when it is current', async () => {
    const limpo = repo({ alfa: { requirements: '# A\n\nEstado: ativa.\n' } });
    const ctx = createContext(limpo);
    expect((await checkDasSpecs.run(ctx)).status).toBe('fail');
    writeFileSync(join(limpo, '.kiro/specs/README.md'), gerarIndice(lerSpecs(limpo)));
    expect((await checkDasSpecs.run(ctx)).status).toBe('ok');
  });
});
