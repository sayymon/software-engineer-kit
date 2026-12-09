// SPDX-License-Identifier: MIT
// Gera indice.json para o protótipo a partir da API do site já construído. Rodar na raiz, depois de `npm run build`.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';

const api = (f) => JSON.parse(readFileSync(`site/dist/pt-BR/api/${f}`, 'utf8')).items;
const TIPOS = ['ferramenta', 'tecnica', 'padrao', 'guia-pratico', 'jornada', 'competencia', 'certificacao', 'demanda', 'stack', 'skill', 'abordagem', 'algoritmo', 'estrutura-de-dados'];
const catalogo = new Map(api('catalog.json').map((i) => [i.id, i]));

// Papel e nível das certificações e jornadas, que a API do índice não traz.
const extras = new Map();
const ler = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const caminho = join(dir, e.name);
    if (e.isDirectory()) ler(caminho);
    else if (/\.(md|yaml)$/.test(e.name)) {
      const bruto = readFileSync(caminho, 'utf8');
      const m = e.name.endsWith('.md') ? /^---\n([\s\S]*?)\n---/.exec(bruto) : ['', bruto];
      if (!m) continue;
      const d = parse(m[1]);
      extras.set(d.id, {
        papeis: (d.papeis ?? []).map((p) => /\[\[([^|\]]+)/.exec(String(p))?.[1]).filter(Boolean),
        nivel: d.nivel ?? '',
        resumo: d.oQueComprova ?? d.paraQuem ?? '',
        // Os padrões clássicos citam o livro do GoF como fonte.
        grupos: (d.fonte_ids ?? []).includes('book_gof') ? ['gof'] : [],
      });
    }
  }
};
ler('content/pt-BR/journeys');
ler('content/pt-BR/certifications');
ler('content/pt-BR/fundamentals/patterns');

// Quantas ligações apontam para cada item: ordena o mais usado no kit primeiro.
const referencias = new Map();
for (const e of JSON.parse(readFileSync('site/dist/pt-BR/api/graph.json', 'utf8')).edges) referencias.set(e.target, (referencias.get(e.target) ?? 0) + 1);

const itens = api('index.json')
  .filter((i) => TIPOS.includes(i.tipo) && i.id !== 'comum')
  .map((i) => {
    const c = catalogo.get(i.id);
    const x = extras.get(i.id) ?? {};
    // Só categoria e caso de uso ajudam a achar; empresa, licença e preço traziam ruído.
    const faceta = (n) => (c?.facetas?.[n] ?? []).join(' ').replaceAll('_', ' ');
    return { id: i.id, tipo: i.tipo, nome: i.nome, url: i.url, resumo: (i.descricao || c?.resumo || x.resumo || '').slice(0, 180), categorias: faceta('categorias'), usos: faceta('casosDeUso'), papeis: x.papeis ?? [], nivel: x.nivel ?? '', grupos: x.grupos ?? [], ref: referencias.get(i.id) ?? 0 };
  });
writeFileSync('docs/registros/spikes/conversa-local/indice.json', `${JSON.stringify(itens)}\n`);
console.log(itens.length, 'itens');
