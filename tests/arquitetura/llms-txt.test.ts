// SPDX-License-Identifier: MIT
// Checagem do llms.txt no smoke (ADR 0012, spec servidor-mcp, tarefa 3), sobre builds plantados: o arquivo certo passa;
// faltar o arquivo, faltar um fluxo da ordem do guia ou apontar para página que não existe no build falham.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { conferirLlmsTxt } from '../../tools/preview/llms';

let pasta: string | undefined;
afterEach(() => {
  if (pasta) rmSync(pasta, { recursive: true, force: true });
  pasta = undefined;
});

const SITE = 'https://exemplo.dev/kit';

/** Planta conteúdo (ordem do guia: feature, bug) e um build com as páginas dos dois fluxos. */
function montar(llms: string | undefined): { out: string; content: string } {
  pasta = mkdtempSync(join(tmpdir(), 'kit-llms-'));
  const escrever = (rel: string, texto: string) => {
    mkdirSync(dirname(join(pasta as string, rel)), { recursive: true });
    writeFileSync(join(pasta as string, rel), texto);
  };
  escrever('content/guide/comum.yaml', 'ordem_das_demandas: [feature, bug]\n');
  const items = ['feature', 'bug'].map((id) => ({ id, tipo: 'demanda', url: `/kit/pt-BR/flows/${id}/` }));
  escrever('dist/pt-BR/api/index.json', JSON.stringify({ items }));
  for (const id of ['feature', 'bug']) escrever(`dist/pt-BR/flows/${id}/index.html`, '<html></html>');
  if (llms !== undefined) escrever('dist/llms.txt', llms);
  return { out: join(pasta, 'dist'), content: join(pasta, 'content') };
}

const certo = [
  '# Software Engineering Kit',
  '',
  `- [Feature](${SITE}/pt-BR/flows/feature/) · source: https://github.com/dono/kit/blob/v1.0.0/content/guide/demandas/feature.yaml`,
  `- [Bug](${SITE}/pt-BR/flows/bug/) · JSON: ${SITE}/pt-BR/api/index.json`,
  '',
].join('\n');

describe('conferirLlmsTxt', () => {
  it('llms.txt com todos os fluxos e links que existem passa', () => {
    const { out, content } = montar(certo);
    expect(conferirLlmsTxt(out, content, '/kit')).toEqual([]);
  });

  it('sem o arquivo falha', () => {
    const { out, content } = montar(undefined);
    expect(conferirLlmsTxt(out, content, '/kit')).toEqual(['missing at the site root']);
  });

  it('fluxo da ordem do guia fora da lista falha', () => {
    const { out, content } = montar(certo.replace(/- \[Bug\].*\n/, ''));
    expect(conferirLlmsTxt(out, content, '/kit')).toEqual(['flow bug is not listed']);
  });

  it('link para página que o build não tem falha; links do GitHub não são conferidos', () => {
    const { out, content } = montar(`${certo}- [Sumiu](${SITE}/pt-BR/hubs/sumiu/)\n`);
    expect(conferirLlmsTxt(out, content, '/kit')).toEqual([`link to ${SITE}/pt-BR/hubs/sumiu/ has no file in the build`]);
  });
});
