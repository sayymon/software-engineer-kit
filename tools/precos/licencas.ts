// SPDX-License-Identifier: MIT
// npm run precos:licencas [-- --gravar]
// Reads the license that GitHub (repos API) or Hugging Face (models API) declare for each product of tools/precos/licencas.yaml and, when it is a free license,
// proposes a "gratuito" plan marked as a support source in `observacao`. Products that already have a plan are skipped. `--gravar` creates the file (spec precos-automatizados, R5).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';
import { arquivosDePrecos, tabelaRows } from '@lib/kit';
import { planoDeLicenca } from '@lib/catalog/precos/licencas-precos';
import { caminhosEsperados, produtosDoCatalogo } from '@lib/catalog/precos/precos-layout';
import { createContext } from '../validate/context';

type Item = { produto: string; github?: string; hf?: string };
const root = fileURLToPath(new URL('../../', import.meta.url));
const gravar = process.argv.includes('--gravar');
const itens = parse(readFileSync(join(root, 'tools/precos/licencas.yaml'), 'utf8')) as Item[];
const token = process.env.GH_TOKEN ?? process.env.GITHUB_TOKEN;

const ler = async <T>(url: string, cabecalhos: Record<string, string> = {}): Promise<T> => {
  const r = await fetch(url, { headers: { 'user-agent': 'software-engineering-kit', ...cabecalhos }, signal: AbortSignal.timeout(60000) });
  if (!r.ok) throw new Error(`HTTP ${r.status} em ${url}`);
  return (await r.json()) as T;
};

const ctx = createContext(root);
const base = join(ctx.contentRoot, 'data/precos');
const comPlano = new Set<string>();
for (const rel of arquivosDePrecos(ctx.contentRoot)) {
  const arq = JSON.parse(readFileSync(join(base, rel), 'utf8')) as { produto: string; planos?: unknown[] };
  if (arq.planos?.length) comPlano.add(arq.produto);
}
const catalogo = produtosDoCatalogo(ctx.source().entities, tabelaRows(ctx.contentRoot));
const data = new Date().toISOString().slice(0, 10);
let criados = 0;

for (const item of itens) {
  if (comPlano.has(item.produto)) {
    console.log(`ja-tem-plano ${item.produto}`);
    continue;
  }
  try {
    const origem = item.github ? 'github' : 'hf';
    const id = (item.github ?? item.hf) as string;
    const licenca =
      origem === 'github'
        ? (await ler<{ license?: { spdx_id?: string } | null }>(`https://api.github.com/repos/${id}`, token ? { authorization: `Bearer ${token}` } : {}))
            .license?.spdx_id
        : (await ler<{ cardData?: { license?: string } }>(`https://huggingface.co/api/models/${id}`)).cardData?.license;
    const plano = planoDeLicenca({ origem, id, licenca }, data);
    if (!plano) {
      console.log(`sem-licenca-livre ${item.produto} (${licenca ?? 'não declarada'})`);
      continue;
    }
    console.log(`proposto     ${item.produto} ${licenca} ${plano.fonte}`);
    if (!gravar) continue;
    const rel = caminhosEsperados(catalogo, [item.produto]).get(item.produto) ?? `${item.produto}.json`;
    const alvo = join(base, rel);
    mkdirSync(dirname(alvo), { recursive: true });
    if (existsSync(alvo)) continue;
    writeFileSync(alvo, `${JSON.stringify({ produto: item.produto, planos: [plano] }, null, 2)}\n`);
    criados++;
  } catch (erro) {
    console.log(`erro         ${item.produto} ${(erro as Error).message}`);
  }
}
console.log(`\ncriados: ${criados}`);
