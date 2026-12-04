// SPDX-License-Identifier: MIT
// Every relative Markdown link of the repository documents resolves to a file or folder (spec arquitetura-e-organizacao,
// Requirement 5, task 3.5): docs/, .kiro/, the agents' sources, AGENTS.md, the READMEs and the community files. Notes under
// content/ use wikilinks and are checked by `npm run validate`.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';

const raiz = join(__dirname, '..', '..');
const DENTRO = /^(docs\/|\.kiro\/|\.agents\/|[^/]+\.md$)/;

const documentos = execFileSync('git', ['ls-files', '*.md'], { cwd: raiz, encoding: 'utf8' })
  .split('\n')
  .filter((f) => f && DENTRO.test(f));

/** Relative targets of `[texto](alvo)` links, without the #fragment; code spans and fenced blocks are skipped. */
function alvos(texto: string): string[] {
  const semCodigo = texto.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');
  return [...semCodigo.matchAll(/\]\(([^)\s]+)\)/g)]
    .map((m) => (m[1] as string).split('#')[0] as string)
    .filter((a) => a && !/^[a-z][a-z0-9+.-]*:/i.test(a) && !a.startsWith('/'));
}

describe('links relativos de Markdown', () => {
  it('há documentos para conferir', () => {
    expect(documentos.length).toBeGreaterThan(50);
  });

  it('todo link relativo aponta para um arquivo ou pasta que existe', () => {
    const quebrados = documentos.flatMap((doc) =>
      alvos(readFileSync(join(raiz, doc), 'utf8'))
        .filter((alvo) => !existsSync(join(raiz, dirname(doc), decodeURIComponent(alvo))))
        .map((alvo) => `${doc} -> ${alvo}`),
    );
    expect(quebrados).toEqual([]);
  });
});
