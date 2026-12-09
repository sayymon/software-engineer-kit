// SPDX-License-Identifier: MIT
// URL of the site (spec renomeacao-software-engineering-kit, task 2.3): the base and the URL come from the repository
// variables SITE_BASE and SITE_URL, so no workflow, build config or library keeps a host of its own; the schema $id and
// every absolute $ref point to the same schema, under SITE_URL when the test runs with it (as in the CI).
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const root = fileURLToPath(new URL('../../', import.meta.url));
const ler = (rel: string) => readFileSync(join(root, rel), 'utf8');
const id = (JSON.parse(ler('schema/flows.schema.json')) as { $id: string }).$id;

function refsAbsolutos(valor: unknown, out: string[] = []): string[] {
  if (Array.isArray(valor)) for (const v of valor) refsAbsolutos(v, out);
  else if (valor && typeof valor === 'object')
    for (const [k, v] of Object.entries(valor)) {
      if (k === '$ref' && typeof v === 'string' && /^https?:/.test(v)) out.push(v);
      else refsAbsolutos(v, out);
    }
  return out;
}

describe('URL do site', () => {
  it('os workflows leem SITE_BASE e SITE_URL das variáveis do repositório, sem host literal', () => {
    for (const wf of ['pr.yml', 'release.yml']) {
      const texto = ler(`.github/workflows/${wf}`);
      expect(texto, wf).not.toMatch(/SITE_(BASE|URL):\s*(?!\$\{\{ vars\.SITE_(BASE|URL) \}\})\S/);
      expect(texto, wf).toContain('${{ vars.SITE_URL }}');
    }
  });

  it('a configuração do build e a lib não têm o host publicado como padrão', () => {
    for (const rel of ['site/astro.config.mjs', 'lib/common/routes/index.ts', 'tools/mcp/index.ts', 'site/src/pages/llms.txt.ts'])
      expect(ler(rel), rel).not.toMatch(/github\.io/);
  });

  it('o $id do esquema e todo $ref absoluto da API apontam para o mesmo esquema', () => {
    expect(id).toMatch(/^https:\/\/.+\/schema\/flows\.schema\.json$/);
    const pasta = join(root, 'schema/api');
    const refs = readdirSync(pasta)
      .filter((f) => f.endsWith('.json'))
      .flatMap((f) => refsAbsolutos(JSON.parse(readFileSync(join(pasta, f), 'utf8'))));
    expect(refs.length).toBeGreaterThan(0);
    for (const ref of refs) expect(ref.split('#')[0]).toBe(id);
  });

  it('o nome antigo do repositório só aparece no runbook da renomeação e no histórico', () => {
    // Built from parts, so this file does not list itself.
    const antigo = ['software', 'engineer', 'kit'].join('-');
    const r = spawnSync('git', ['grep', '-I', '-l', '-w', antigo], { cwd: root, encoding: 'utf8' });
    const permitido = (f: string) => f.startsWith('.kiro/specs/renomeacao-software-engineering-kit/') || f.startsWith('docs/registros/');
    expect(r.stdout.split('\n').filter((f) => f && !permitido(f))).toEqual([]);
  });

  it.runIf(process.env.SITE_URL)('o $id do esquema fica sob SITE_URL', () => {
    expect(id).toBe(`${String(process.env.SITE_URL).replace(/\/$/, '')}/schema/flows.schema.json`);
  });
});
