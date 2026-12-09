// SPDX-License-Identifier: MIT
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';
import { describe, expect, it } from 'vitest';

const root = fileURLToPath(new URL('../../', import.meta.url));
const dir = join(root, '.github/workflows');
// appsec-*.yml belong to the appsec gate and are out of scope of these checks.
const files = readdirSync(dir).filter((f) => f.endsWith('.yml') && !f.startsWith('appsec-'));
type Job = {
  name?: string;
  permissions?: Record<string, string>;
  needs?: string | string[];
  steps?: { id?: string; if?: string; uses?: string; run?: string }[];
  if?: string;
};
type Workflow = { on: Record<string, unknown>; permissions?: unknown; jobs: Record<string, Job> };
const load = (f: string): Workflow => YAML.parse(readFileSync(join(dir, f), 'utf8')) as Workflow;
const raw = (f: string): string => readFileSync(join(dir, f), 'utf8');

describe('workflows', () => {
  it('finds the five workflows', () => {
    expect(files.sort()).toEqual(['codeql.yml', 'pr.yml', 'precos-automatico.yml', 'release.yml', 'spike-desempenho.yml']);
  });

  it('pins every action to a 40 hex commit SHA', () => {
    for (const f of files) {
      for (const m of raw(f).matchAll(/^\s*-?\s*uses:\s*(\S+)/gm)) {
        expect(m[1], `${f}: ${m[1]}`).toMatch(/^[\w.-]+\/[\w./-]+@[0-9a-f]{40}$/);
      }
    }
  });

  it('never uses pull_request_target', () => {
    for (const f of files) expect(raw(f)).not.toContain('pull_request_target');
  });

  it('sets empty top-level permissions and explicit job permissions', () => {
    for (const f of files) {
      const wf = load(f);
      expect(wf.permissions, f).toEqual({});
      for (const [id, job] of Object.entries(wf.jobs)) expect(job.permissions, `${f}:${id}`).toBeTypeOf('object');
    }
  });

  it('runs the PR workflow on pull_request only', () => {
    const on = load('pr.yml').on;
    expect(Object.keys(on).sort()).toEqual(['pull_request', 'workflow_dispatch']);
  });

  it('runs the browser suite only when the site or the lib change, and always reports the check', () => {
    const job = load('pr.yml').jobs.browser;
    // The job itself never has `if`: a skipped job would leave the required check pending. Only the steps are conditional.
    expect(job.if).toBeUndefined();
    const escopo = job.steps?.find((s) => s.id === 'escopo');
    expect(escopo?.run).toBeDefined();
    // The Playwright run is a script that picks the affected areas (DT-01), so it is found by its command anywhere in the step.
    const pesados = job.steps?.filter((s) => s.run?.match(/^(npm ci|npm run build|npx playwright|npm run test:browser)|npx playwright test/m)) ?? [];
    expect(pesados.length).toBe(4);
    for (const s of pesados) expect(s.if, s.run).toBe("steps.escopo.outputs.rodar == 'sim'");
    const padrao = new RegExp(escopo?.run?.match(/grep -qE '([^']+)'/)?.[1] ?? '(?!)');
    for (const mudou of [
      'site/src/pages/index.astro',
      'lib/kit/index.ts',
      'schema/json/ferramenta.json',
      'tests/browser/home.spec.ts',
      'package-lock.json',
      '.github/workflows/pr.yml',
      'tools/site/build.ts',
      'tools/test-area/afetadas.ts',
    ]) {
      expect(padrao.test(mudou), mudou).toBe(true);
    }
    for (const nao of [
      'content/data/precos/snowflake.json',
      'content/pt-BR/tools/catalog/x.md',
      'docs/produto/prd.md',
      '.kiro/specs/a/tasks.md',
      'tools/precos/importar.ts',
      'tests/content/a.test.ts',
      'AGENTS.md',
    ]) {
      expect(padrao.test(nao), nao).toBe(false);
    }
  });

  it('releases on version tags with an owner guard', () => {
    const wf = load('release.yml');
    expect(wf.on).toEqual({ push: { tags: ['v*.*.*'] } });
    expect(raw('release.yml')).toContain('merge-base --is-ancestor');
    expect(wf.jobs.guard.steps?.some((s) => s.run?.includes('sayymon'))).toBe(true);
    expect(wf.jobs.verify.needs).toBe('guard');
  });

  it('runs the weekly price routine on schedule and by hand, and never merges', () => {
    const wf = load('precos-automatico.yml');
    expect(Object.keys(wf.on as object).sort()).toEqual(['schedule', 'workflow_dispatch']);
    expect(raw('precos-automatico.yml')).not.toMatch(/gh pr merge|--admin|--auto/);
    expect(raw('precos-automatico.yml')).toContain('gh pr create --draft');
    expect(wf.jobs.rotina.permissions).toEqual({ contents: 'write', 'pull-requests': 'write', issues: 'write', actions: 'write' });
  });

  it('grants write scopes only to the release and deploy jobs', () => {
    const wf = load('release.yml');
    for (const [id, job] of Object.entries(wf.jobs)) {
      const p = job.permissions ?? {};
      expect(Object.values(p).includes('write'), id).toBe(id === 'release' || id === 'deploy-pages');
      if (id === 'release') expect(p.contents).toBe('write');
      if (id === 'deploy-pages') expect(p.pages).toBe('write');
    }
  });

  it('configures dependabot for npm and github-actions', () => {
    const d = YAML.parse(readFileSync(join(root, '.github/dependabot.yml'), 'utf8')) as { updates: { 'package-ecosystem': string; directory: string }[] };
    expect(d.updates.map((u) => `${u['package-ecosystem']} ${u.directory}`).sort()).toEqual(['github-actions /', 'npm /', 'npm /tools/site/guia']);
  });

  it('parses the issue templates', () => {
    for (const f of ['bug_report', 'content_suggestion', 'config']) {
      expect(() => YAML.parse(readFileSync(join(root, `.github/ISSUE_TEMPLATE/${f}.yml`), 'utf8'))).not.toThrow();
    }
  });
});
