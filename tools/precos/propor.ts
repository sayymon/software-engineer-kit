// SPDX-License-Identifier: MIT
// npm run precos:propor -- <id>[=<url>]... | --top N [--navegador] [--saida <pasta>]
// Reads the official pricing page of products without a plan and writes a PROPOSAL (never a plan) outside `content/`
// (spec precos-automatizados, R2 and D4). A person turns a proposal into a plan file after checking the page.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cobertura } from '@lib/catalog/precos/cobertura-precos';
import { montarProposta, type Proposta } from '@lib/catalog/precos/propor-precos';
import { planosPorProduto, tabelaRows } from '@lib/kit';
import { createContext } from '../validate/context';
import { siteDoProduto } from './sites';

const root = fileURLToPath(new URL('../../', import.meta.url));
const args = process.argv.slice(2);
const navegador = args.includes('--navegador');
const iTop = args.indexOf('--top');
const top = iTop >= 0 ? Number(args[iTop + 1]) : 0;
const iSaida = args.indexOf('--saida');
const saida = iSaida >= 0 ? args[iSaida + 1]! : join(root, 'private/propostas-precos');
const pedidosBrutos = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--top' && args[i - 1] !== '--saida');

/** `id=url` forces the page: use it when several products share one host and the root /pricing is not theirs. */
const mapaDeUrls = (JSON.parse(readFileSync(join(root, 'tools/precos/urls-de-preco.json'), 'utf8')) as { urls: Record<string, string> }).urls;
const urlsForcadas = new Map<string, string>(Object.entries(mapaDeUrls));
// `id=url` on the command line wins over the map.
for (const a of pedidosBrutos.filter((x) => x.includes('='))) urlsForcadas.set(a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1));
const pedidos = pedidosBrutos.map((a) => a.split('=')[0]!);

const ctx = createContext(root);
const linhasDaTabela = tabelaRows(ctx.contentRoot);
const planos = planosPorProduto(ctx.contentRoot);
const estado = cobertura(ctx.source().entities, linhasDaTabela, planos);

const siteDe = (id: string) => siteDoProduto(id, linhasDaTabela, ctx.source().entities);

const alvos = pedidos.length
  ? pedidos
  : estado
      .filter((l) => l.estado === 'nao-verificado' && l.tipo !== 'modelo')
      .sort((a, b) => b.referencias - a.referencias)
      .slice(0, top || 20)
      .map((l) => l.id);

function candidatos(site: string): string[] {
  const base = new URL(site);
  const raiz = `${base.protocol}//${base.host}`;
  const dado = base.pathname.toLowerCase().includes('pric') ? [site] : [];
  return [...dado, `${raiz}/pricing`, `${raiz}/pricing/`, `${raiz}/plans`, `${raiz}/en-us/pricing`];
}

type Leitura = { texto: string | null; http: number; url: string };
async function lerSimples(urls: string[]): Promise<Leitura> {
  let ultimo: Leitura = { texto: null, http: 0, url: urls[0]! };
  for (const url of urls) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0', 'Accept-Language': 'en-US,en;q=0.9' }, signal: AbortSignal.timeout(20000) });
      ultimo = { texto: r.ok ? (await r.text()).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/g, ' ') : null, http: r.status, url };
      if (ultimo.texto) return ultimo;
    } catch {
      ultimo = { texto: null, http: 0, url };
    }
  }
  return ultimo;
}

const { chromium } = navegador ? await import('@playwright/test') : { chromium: undefined };
const browser = chromium ? await chromium.launch() : undefined;
const contexto = await browser?.newContext({
  locale: 'en-US',
  timezoneId: 'America/New_York',
  extraHTTPHeaders: { 'Accept-Language': 'en-US,en;q=0.9' },
  userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36',
});

async function lerComNavegador(urls: string[]): Promise<Leitura> {
  let ultimo: Leitura = { texto: null, http: 0, url: urls[0]! };
  for (const url of urls) {
    const pagina = await contexto!.newPage();
    try {
      const r = await pagina.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await pagina.waitForTimeout(3500);
      ultimo = { texto: r && r.status() < 400 ? await pagina.innerText('body') : null, http: r?.status() ?? 0, url };
      if (ultimo.texto) {
        await pagina.close();
        return ultimo;
      }
    } catch {
      ultimo = { texto: null, http: 0, url };
    }
    await pagina.close();
  }
  return ultimo;
}

mkdirSync(saida, { recursive: true });
const data = new Date().toISOString().slice(0, 10);
const resumo = new Map<string, number>();
for (const id of alvos) {
  const forcada = urlsForcadas.get(id);
  const site = forcada ?? siteDe(id);
  let proposta: Proposta;
  if (!site) proposta = { produto: id, url: '', data, moedaPredominante: null, candidatos: [], descartados: { naoDolar: 0 }, status: 'erro' };
  else {
    const paginas = forcada ? [forcada] : candidatos(site);
    const leitura = navegador ? await lerComNavegador(paginas) : await lerSimples(paginas);
    proposta = montarProposta(id, leitura.url, data, leitura.texto, leitura.http);
  }
  resumo.set(proposta.status, (resumo.get(proposta.status) ?? 0) + 1);
  writeFileSync(join(saida, `${id}.json`), `${JSON.stringify(proposta, null, 2)}\n`);
  console.log(
    `${proposta.status.padEnd(13)} ${id.padEnd(32)} ${proposta.candidatos.length} candidatos em dólar${proposta.descartados.naoDolar ? `, ${proposta.descartados.naoDolar} em outra moeda` : ''}`,
  );
  await new Promise((r) => setTimeout(r, 1000));
}
await browser?.close();
console.log(`\n${[...resumo].map(([k, v]) => `${k}: ${v}`).join(' | ')}\nPropostas em ${saida}. Nada em content/ foi alterado.`);
