// SPDX-License-Identifier: MIT
// Content assets of a release for the MCP server (spec servidor-mcp, task 4): per locale, a manifest (index, relations and the
// notes the server downloads on demand, each with its local path in English and its sha256) and the flows. Built from the site
// build (`site/dist/<locale>/api/`) and the repository files, so the manifest matches the pages of the same release.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import {
  FORMAT,
  type Flows,
  FlowsSchema,
  LOCALES,
  type Locale,
  type Manifest,
  ManifestSchema,
  flowsFileName,
  guideFileName,
  manifestFileName,
} from '../../mcp/src/format';
import { gerarGuia } from './guia';

export type Entrada = {
  /** Site build (`site/dist`). */
  outDir: string;
  /** Repository root, where `fonte` paths start. */
  raiz: string;
  tag: string;
  /** Site with its base path (`https://host/base`), as SITE_URL of the release. */
  site: string;
  repo: string;
  /** `YYYY-MM-DD`. */
  data: string;
};

type IndexItem = { id: string; tipo: string; layer: string; nome: string; descricao: string; url: string; fallback: boolean; fonte?: string };

const sha256 = (dados: Buffer | string): string => createHash('sha256').update(dados).digest('hex');
const lerJson = <T>(arquivo: string): T => JSON.parse(readFileSync(arquivo, 'utf8')) as T;

/** Page url without the base path of the site: `/base/en/x/` → `/en/x/`. */
function semBase(url: string, base: string): string {
  return base && url.startsWith(`${base}/`) ? url.slice(base.length) : url;
}

/** Copy of a flow of the site API with every `url` field without the base path, like the items of the manifest. */
function fluxoSemBase(valor: unknown, base: string): unknown {
  if (Array.isArray(valor)) return valor.map((v) => fluxoSemBase(v, base));
  if (!valor || typeof valor !== 'object') return valor;
  return Object.fromEntries(Object.entries(valor).map(([k, v]) => [k, k === 'url' && typeof v === 'string' ? semBase(v, base) : fluxoSemBase(v, base)]));
}

/** Local path of a note in the cache, from the English route of the site: `/en/fundamentals/patterns/cqrs/` → `fundamentals/patterns/cqrs.md`. */
export function caminhoLocal(url: string, locale: Locale): string {
  const resto = url.slice(`/${locale}/`.length).replace(/\/$/, '');
  return `${resto}.md`;
}

export function gerarAssets(e: Entrada, locale: Locale): { manifest: Manifest; fluxos: Flows } {
  const api = join(e.outDir, locale, 'api');
  const base = new URL(e.site).pathname.replace(/\/$/, '');
  const index = lerJson<{ items: IndexItem[] }>(join(api, 'index.json'));
  const graph = lerJson<{ edges: Manifest['relations'] }>(join(api, 'graph.json'));
  // The site API keeps the Portuguese field names of the kit; the format of the MCP package is in English.
  const items = index.items.map((i) => ({
    id: i.id,
    type: i.tipo,
    layer: i.layer,
    name: i.nome,
    description: i.descricao,
    url: semBase(i.url, base),
    fallback: i.fallback,
  }));
  const arquivos = index.items
    .filter((i) => i.fonte?.endsWith('.md'))
    .map((i) => ({
      id: i.id,
      source: i.fonte as string,
      local: caminhoLocal(semBase(i.url, base), locale),
      sha256: sha256(readFileSync(join(e.raiz, i.fonte as string))),
    }));
  const cabecalho = { format: FORMAT, version: e.tag, locale, generatedAt: e.data } as const;
  const manifest = ManifestSchema.parse({ ...cabecalho, site: e.site, repo: e.repo, items, relations: graph.edges, files: arquivos });
  const fluxos: Flows['flows'] = {};
  for (const nome of readdirSync(join(api, 'flows')).sort()) {
    if (!nome.endsWith('.json') || nome.endsWith('.graph.json')) continue;
    fluxos[nome.replace(/\.json$/, '')] = fluxoSemBase(lerJson<Record<string, unknown>>(join(api, 'flows', nome)), base) as Record<string, unknown>;
  }
  return { manifest, fluxos: FlowsSchema.parse({ ...cabecalho, flows: fluxos }) };
}

/** Writes `<nome>.json.gz` and `<nome>.json.gz.sha256` (`sha256sum` format) for each locale of the build; returns the file names. */
export function escreverAssets(e: Entrada, destino: string): string[] {
  mkdirSync(destino, { recursive: true });
  const escritos: string[] = [];
  for (const locale of LOCALES) {
    if (!existsSync(join(e.outDir, locale, 'api', 'index.json'))) continue;
    const { manifest, fluxos } = gerarAssets(e, locale);
    for (const [nome, dados] of [
      [manifestFileName(locale, e.tag), manifest],
      [flowsFileName(locale, e.tag), fluxos],
      [guideFileName(locale, e.tag), gerarGuia(e.raiz, locale, e.tag, e.data)],
    ] as const) {
      const gz = gzipSync(JSON.stringify(dados), { level: 9 });
      writeFileSync(join(destino, nome), gz);
      writeFileSync(join(destino, `${nome}.sha256`), `${sha256(gz)}  ${nome}\n`);
      escritos.push(nome, `${nome}.sha256`);
    }
  }
  return escritos;
}
