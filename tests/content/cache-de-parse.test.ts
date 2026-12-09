// SPDX-License-Identifier: MIT
// Parse cache (spec cache-de-conteudo, task 2): hit and miss by the hash of the bytes, a new copy on every hit, parse
// errors and values that do not survive JSON never stored, a broken or older file counted as empty, pruning, a failed
// write ignored, and processes writing at once leaving a whole file that readers never see by halves.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { CacheDeParse, FORMATO_DO_CACHE, arquivoDoCache, sha256 } from '@lib/common/content/cache';

const root = fileURLToPath(new URL('../../', import.meta.url));
let pasta: string | undefined;
const novaPasta = () => (pasta = mkdtempSync(join(tmpdir(), 'kit-cache-')));
afterEach(() => {
  if (pasta) rmSync(pasta, { recursive: true, force: true });
  pasta = undefined;
});

const bytes = (texto: string) => Buffer.from(texto, 'utf8');
/** A parse that counts its own calls, to tell a hit from a miss without trusting the cache's own counter. */
const contador = () => {
  const c = { chamadas: 0, parse: (t: string) => (c.chamadas++, JSON.parse(t) as unknown) };
  return c;
};

describe('CacheDeParse', () => {
  it('fica em node_modules/.cache, fora do repositório e do site', () => {
    expect(arquivoDoCache('/r').replace(/\\/g, '/')).toBe('/r/node_modules/.cache/kit-conteudo/parse.json');
  });

  it('parseia na primeira vez e reaproveita depois de gravar, num processo novo', () => {
    const arquivo = join(novaPasta(), 'parse.json');
    const c = contador();
    const a = new CacheDeParse(arquivo, 'yaml@1');
    expect(a.obter('pt-BR/x.md', bytes('{"id":"x"}'), c.parse)).toEqual({ id: 'x' });
    expect(a.gravar()).toBe(true);
    const b = new CacheDeParse(arquivo, 'yaml@1');
    expect(b.obter('pt-BR/x.md', bytes('{"id":"x"}'), c.parse)).toEqual({ id: 'x' });
    expect(c.chamadas).toBe(1);
    expect(b.parses).toBe(0);
    expect(b.gravar()).toBe(false);
  });

  it('parseia de novo quando os bytes mudam, e só aquele arquivo', () => {
    const arquivo = join(novaPasta(), 'parse.json');
    const a = new CacheDeParse(arquivo, 'k');
    a.obter('a', bytes('1'), JSON.parse);
    a.obter('b', bytes('2'), JSON.parse);
    a.gravar();
    const c = contador();
    const b = new CacheDeParse(arquivo, 'k');
    expect(b.obter('a', bytes('1'), c.parse)).toBe(1);
    expect(b.obter('b', bytes('3'), c.parse)).toBe(3);
    expect(c.chamadas).toBe(1);
  });

  it('devolve uma cópia nova a cada acerto: mudar o resultado não muda a próxima leitura', () => {
    const a = new CacheDeParse(join(novaPasta(), 'parse.json'), 'k');
    a.obter('x', bytes('{"lista":[1]}'), JSON.parse);
    const primeiro = a.obter<{ lista: number[] }>('x', bytes('{"lista":[1]}'), JSON.parse);
    primeiro.lista.push(2);
    expect(a.obter('x', bytes('{"lista":[1]}'), JSON.parse)).toEqual({ lista: [1] });
  });

  it('nunca guarda um erro de parse: o erro volta a cada carga', () => {
    const arquivo = join(novaPasta(), 'parse.json');
    const quebra = () => {
      throw new Error('yaml inválido');
    };
    const a = new CacheDeParse(arquivo, 'k');
    expect(() => a.obter('x', bytes('::'), quebra)).toThrow('yaml inválido');
    expect(a.tamanho).toBe(0);
    expect(a.gravar()).toBe(false);
    expect(() => new CacheDeParse(arquivo, 'k').obter('x', bytes('::'), quebra)).toThrow('yaml inválido');
  });

  it('não guarda valor que o JSON mudaria, e devolve o valor original', () => {
    const a = new CacheDeParse(join(novaPasta(), 'parse.json'), 'k');
    for (const [rel, valor] of [
      ['nan', { n: Number.NaN }],
      ['infinito', { n: Number.POSITIVE_INFINITY }],
      ['indefinido', { a: undefined }],
    ] as const) {
      expect(a.obter(rel, bytes(rel), () => valor)).toBe(valor);
    }
    expect(a.tamanho).toBe(0);
  });

  it('cache ausente, truncado, de outro formato, de outra chave ou malformado vale como vazio, e a gravação o refaz', () => {
    const dir = novaPasta();
    const valido = { formato: FORMATO_DO_CACHE, chave: 'k', arquivos: { x: { sha256: sha256('1'), json: '1' } } };
    const casos: Record<string, string | undefined> = {
      ausente: undefined,
      truncado: JSON.stringify(valido).slice(0, 20),
      'outro formato': JSON.stringify({ ...valido, formato: FORMATO_DO_CACHE + 1 }),
      'outra chave': JSON.stringify({ ...valido, chave: 'yaml@2' }),
      'arquivos não é objeto': JSON.stringify({ ...valido, arquivos: null }),
      'entrada sem json': JSON.stringify({ ...valido, arquivos: { x: { sha256: sha256('1') } } }),
    };
    for (const [nome, texto] of Object.entries(casos)) {
      const arquivo = join(dir, `${nome}.json`);
      if (texto !== undefined) writeFileSync(arquivo, texto);
      const c = contador();
      const cache = new CacheDeParse(arquivo, 'k');
      expect(cache.tamanho, nome).toBe(0);
      expect(cache.obter('x', bytes('1'), c.parse), nome).toBe(1);
      expect(c.chamadas, nome).toBe(1);
      expect(cache.gravar(), nome).toBe(true);
      expect(new CacheDeParse(arquivo, 'k').tamanho, nome).toBe(1);
    }
    // The valid file itself is read: the cases above fail for their own reason.
    writeFileSync(join(dir, 'valido.json'), JSON.stringify(valido));
    expect(new CacheDeParse(join(dir, 'valido.json'), 'k').tamanho).toBe(1);
  });

  it('podar tira as entradas de arquivos que não existem mais', () => {
    const arquivo = join(novaPasta(), 'parse.json');
    const a = new CacheDeParse(arquivo, 'k');
    a.obter('fica', bytes('1'), JSON.parse);
    a.obter('sai', bytes('2'), JSON.parse);
    a.gravar();
    const b = new CacheDeParse(arquivo, 'k');
    b.podar((rel) => rel === 'fica');
    expect(b.gravar()).toBe(true);
    expect(new CacheDeParse(arquivo, 'k').tamanho).toBe(1);
  });

  it('grava sem deixar arquivo temporário, e uma falha de escrita é ignorada', () => {
    const dir = novaPasta();
    const a = new CacheDeParse(join(dir, 'sub', 'parse.json'), 'k');
    a.obter('x', bytes('1'), JSON.parse);
    expect(a.gravar()).toBe(true);
    expect(readdirSync(join(dir, 'sub'))).toEqual(['parse.json']);
    // The parent of the cache file is a file: the write cannot happen, and the load goes on.
    writeFileSync(join(dir, 'arquivo'), '');
    const b = new CacheDeParse(join(dir, 'arquivo', 'parse.json'), 'k');
    b.obter('x', bytes('1'), JSON.parse);
    expect(b.gravar()).toBe(false);
    expect(readdirSync(dir).sort()).toEqual(['arquivo', 'sub']);
  });

  it('processos gravando ao mesmo tempo deixam um arquivo inteiro, e quem lê nunca vê meio arquivo', async () => {
    const dir = novaPasta();
    const arquivo = join(dir, 'parse.json');
    const modulo = pathToFileURL(join(root, 'lib/common/content/cache.ts')).href;
    const escritor = join(dir, 'escritor.ts');
    writeFileSync(
      escritor,
      `import { CacheDeParse } from ${JSON.stringify(modulo)};
const [arquivo, quem] = process.argv.slice(2);
const grande = 'x'.repeat(20000);
for (let i = 0; i < 40; i++) {
  const c = new CacheDeParse(arquivo, 'k');
  c.obter(quem + '-' + i, Buffer.from(quem + i), () => ({ quem, i, grande }));
  c.gravar();
}
`,
    );
    const leitor = join(dir, 'leitor.ts');
    writeFileSync(
      leitor,
      `import { readFileSync } from 'node:fs';
const [arquivo, ms] = process.argv.slice(2);
let meias = 0;
const fim = Date.now() + Number(ms);
while (Date.now() < fim) {
  let texto;
  try { texto = readFileSync(arquivo, 'utf8'); } catch { continue; }
  try { JSON.parse(texto); } catch { meias++; }
}
console.log(meias);
`,
    );
    const tsx = join(root, 'node_modules/tsx/dist/cli.mjs');
    const rodar = (script: string, args: string[]) =>
      new Promise<string>((resolve, reject) => {
        const p = spawn(process.execPath, [tsx, script, ...args], { cwd: root });
        let saida = '';
        let erro = '';
        p.stdout.on('data', (d) => (saida += d));
        p.stderr.on('data', (d) => (erro += d));
        p.on('close', (code) => (code === 0 ? resolve(saida.trim()) : reject(new Error(`${script} saiu com ${code}: ${erro}`))));
      });
    const [meias] = await Promise.all([rodar(leitor, [arquivo, '8000']), ...['a', 'b', 'c', 'd'].map((quem) => rodar(escritor, [arquivo, quem]))]);
    expect(Number(meias)).toBe(0);
    expect(existsSync(arquivo)).toBe(true);
    expect(() => JSON.parse(readFileSync(arquivo, 'utf8'))).not.toThrow();
    expect(new CacheDeParse(arquivo, 'k').tamanho).toBeGreaterThan(0);
    expect(readdirSync(dir).filter((f) => f.includes('.tmp-'))).toEqual([]);
  }, 120_000);
});
