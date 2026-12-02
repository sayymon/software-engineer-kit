// SPDX-License-Identifier: MIT
// Index of the specs (spec arquitetura-e-organizacao, Requirement 1): reads the `Estado:` line of each
// requirements.md and counts the tasks of tasks.md, and writes .kiro/specs/README.md. `npm run specs` regenerates it;
// the `specs` check of `npm run validate` fails when the file differs from what this module generates.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const PASTA_DAS_SPECS = '.kiro/specs';
export const ARQUIVO_DO_INDICE = 'README.md';

/** Allowed states, in the order the index lists them. */
export const ESTADOS = ['ativa', 'rascunho', 'pausada', 'concluída', 'superada', 'abandonada'] as const;
export type Estado = (typeof ESTADOS)[number];

export type Tarefas = { feitas: number; abertas: number; riscadas: number };
export type Spec = { nome: string; estado: Estado | undefined; detalhe: string; tarefas: Tarefas | undefined };

const LINHA_DE_ESTADO = /^Estado:\s*(.+)$/m;

/** Reads the state line: the first word is the state, the rest is the detail (date, PR, reason). */
export function lerEstado(requirements: string): { estado: Estado | undefined; detalhe: string } | undefined {
  const m = LINHA_DE_ESTADO.exec(requirements);
  if (!m) return undefined;
  const texto = m[1]!.trim();
  const palavra = /^[\p{L}]+/u.exec(texto)?.[0]?.toLowerCase() ?? '';
  const estado = (ESTADOS as readonly string[]).includes(palavra) ? (palavra as Estado) : undefined;
  return { estado, detalhe: texto.slice(palavra.length).replace(/^[\s.:,]+/, '') };
}

/** Counts checkbox tasks; a struck task (`- [x] ~~...~~`) left the plan and does not count as done. */
export function contarTarefas(tasks: string): Tarefas {
  const t: Tarefas = { feitas: 0, abertas: 0, riscadas: 0 };
  for (const m of tasks.matchAll(/^\s*- \[([ x])\]\*?\s+(~~)?/gm)) {
    if (m[2]) t.riscadas++;
    else if (m[1] === 'x') t.feitas++;
    else t.abertas++;
  }
  return t;
}

export function lerSpecs(root: string): Spec[] {
  const pasta = join(root, PASTA_DAS_SPECS);
  return readdirSync(pasta, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => {
      const req = join(pasta, d.name, 'requirements.md');
      const tasks = join(pasta, d.name, 'tasks.md');
      const lido = existsSync(req) ? lerEstado(readFileSync(req, 'utf8')) : undefined;
      return {
        nome: d.name,
        estado: lido?.estado,
        detalhe: lido?.detalhe ?? '',
        tarefas: existsSync(tasks) ? contarTarefas(readFileSync(tasks, 'utf8')) : undefined,
      };
    })
    .sort((a, b) => a.nome.localeCompare(b.nome));
}

/** Problems that make the index invalid: a spec without a state line or with an unknown state. */
export function problemasDasSpecs(specs: Spec[], root: string): string[] {
  const problemas: string[] = [];
  for (const s of specs) {
    const req = join(root, PASTA_DAS_SPECS, s.nome, 'requirements.md');
    if (!existsSync(req)) problemas.push(`${s.nome}: sem requirements.md`);
    else if (!LINHA_DE_ESTADO.test(readFileSync(req, 'utf8'))) problemas.push(`${s.nome}: sem a linha "Estado:" no requirements.md`);
    else if (!s.estado) problemas.push(`${s.nome}: estado desconhecido (use ${ESTADOS.join(', ')})`);
  }
  return problemas;
}

/** Table cell text: the backslash is escaped first, then the pipe, so neither breaks the Markdown table. */
export const celula = (texto: string): string => texto.replace(/\\/g, '\\\\').replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();

function progresso(t: Tarefas | undefined): string {
  if (!t) return 'sem tasks.md';
  const total = t.feitas + t.abertas;
  return `${t.feitas}/${total}${t.riscadas ? ` (${t.riscadas} fora do plano)` : ''}`;
}

export function gerarIndice(specs: Spec[]): string {
  const linhas = [
    '# Specs',
    '',
    'Índice gerado por `npm run specs` a partir da linha `Estado:` de cada `requirements.md` e das tarefas de cada `tasks.md`. Não edite à mão: o `npm run validate` falha quando este arquivo não bate com as specs.',
    '',
    `Estados: ${ESTADOS.map((e) => `\`${e}\``).join(', ')}. Tarefa riscada (\`- [x] ~~...~~\`) saiu do plano e não conta no progresso.`,
    '',
  ];
  for (const estado of ESTADOS) {
    const doEstado = specs.filter((s) => s.estado === estado);
    if (doEstado.length === 0) continue;
    linhas.push(`## ${estado[0]!.toUpperCase()}${estado.slice(1)} (${doEstado.length})`, '', '| Spec | Tarefas | Detalhe |', '|---|---|---|');
    for (const s of doEstado) linhas.push(`| [${s.nome}](${s.nome}/) | ${progresso(s.tarefas)} | ${celula(s.detalhe)} |`);
    linhas.push('');
  }
  return linhas.join('\n');
}

function main(): void {
  const root = fileURLToPath(new URL('../../', import.meta.url));
  const specs = lerSpecs(root);
  const problemas = problemasDasSpecs(specs, root);
  for (const p of problemas) console.error(p);
  writeFileSync(join(root, PASTA_DAS_SPECS, ARQUIVO_DO_INDICE), gerarIndice(specs));
  console.log(`specs: ${specs.length} no índice${problemas.length ? `, ${problemas.length} problema(s)` : ''}`);
  if (problemas.length) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
