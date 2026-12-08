// SPDX-License-Identifier: MIT
// Conteúdo sob demanda e sync do sek-mcp (spec servidor-mcp, tarefa 6), contra um GitHub falso local: só o manifest do idioma
// na primeira chamada, nota baixada uma vez, sha256 conferido, formato maior recusado, sync que reaproveita notas iguais,
// falha no meio que mantém o cache, sync all, e a lista fechada de endereços valendo também no redirecionamento.
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Cache } from '../../mcp/src/cache';
import { Content } from '../../mcp/src/content';
import { LIMITS, type Source, download } from '../../mcp/src/network';
import { GithubFalso, type Nota } from './github-falso';

const CQRS: Nota = { id: 'cqrs', source: 'content/pt-BR/fundamentals/patterns/cqrs.md', local: 'fundamentals/patterns/cqrs.md', texto: '# CQRS\n' };
const SAGA: Nota = { id: 'saga', source: 'content/pt-BR/fundamentals/patterns/saga.md', local: 'fundamentals/patterns/saga.md', texto: '# Saga\n' };
const SAGA_NOVA: Nota = { ...SAGA, texto: '# Saga, revista\n' };

let raiz: string;
let github: GithubFalso;
let source: Source;
let content: Content;

async function montar(releases: ConstructorParameters<typeof GithubFalso>[0]) {
  github = new GithubFalso(releases);
  source = await github.iniciar();
  content = new Content(new Cache(raiz), source);
}

beforeEach(() => {
  raiz = mkdtempSync(join(tmpdir(), 'sek-mcp-'));
});
afterEach(async () => {
  await github?.parar();
  rmSync(raiz, { recursive: true, force: true });
});

describe('primeiro uso e leitura sob demanda', () => {
  it('a primeira chamada baixa só a release mais nova e o manifest do idioma pedido', async () => {
    await montar([{ tag: 'v1.0.0', notas: [CQRS, SAGA] }]);
    const manifest = await content.manifest('en');
    expect(manifest.items.map((i) => i.id)).toEqual(['cqrs', 'saga']);
    expect(github.novosPedidos()).toEqual([
      '/api/repos/o/r/releases/latest',
      '/gh/o/r/releases/download/v1.0.0/kit-manifest-en-v1.0.0.json.gz.sha256',
      '/assets/v1.0.0/kit-manifest-en-v1.0.0.json.gz.sha256',
      '/gh/o/r/releases/download/v1.0.0/kit-manifest-en-v1.0.0.json.gz',
      '/assets/v1.0.0/kit-manifest-en-v1.0.0.json.gz',
    ]);
    expect(existsSync(join(raiz, 'v1.0.0', 'pt-BR'))).toBe(false);
  });

  it('a nota é baixada uma vez, guardada no caminho em inglês e lida do cache depois', async () => {
    await montar([{ tag: 'v1.0.0', notas: [CQRS] }]);
    await content.manifest('en');
    github.novosPedidos();
    expect((await content.note('en', 'cqrs'))?.text).toBe('# CQRS\n');
    expect(github.novosPedidos()).toEqual(['/raw/o/r/v1.0.0/content/pt-BR/fundamentals/patterns/cqrs.md']);
    expect(existsSync(join(raiz, 'v1.0.0', 'en', 'fundamentals', 'patterns', 'cqrs.md'))).toBe(true);
    const outro = new Content(new Cache(raiz), source);
    expect((await outro.note('en', 'cqrs'))?.text).toBe('# CQRS\n');
    expect(github.novosPedidos()).toEqual([]);
  });

  it('id fora do manifest não chama a rede', async () => {
    await montar([{ tag: 'v1.0.0', notas: [CQRS] }]);
    await content.manifest('en');
    github.novosPedidos();
    expect(await content.note('en', 'nao_existe')).toBeUndefined();
    expect(github.novosPedidos()).toEqual([]);
  });

  it('os fluxos vêm num asset só, baixado uma vez', async () => {
    await montar([{ tag: 'v1.0.0', notas: [CQRS] }]);
    expect(Object.keys((await content.flows('pt-BR')).flows)).toEqual(['bug']);
    github.novosPedidos();
    await content.flows('pt-BR');
    expect(github.novosPedidos()).toEqual([]);
  });
});

describe('integridade', () => {
  it('nota com conteúdo diferente do sha256 do manifest é recusada e não fica no cache', async () => {
    await montar([{ tag: 'v1.0.0', notas: [CQRS] }]);
    github.trocas.set('/raw/o/r/v1.0.0/content/pt-BR/fundamentals/patterns/cqrs.md', '# adulterada\n');
    await expect(content.note('en', 'cqrs')).rejects.toThrow('checksum mismatch');
    expect(existsSync(join(raiz, 'v1.0.0', 'en', 'fundamentals', 'patterns', 'cqrs.md'))).toBe(false);
  });

  it('asset que não bate com o .sha256 da release é recusado', async () => {
    await montar([{ tag: 'v1.0.0', notas: [CQRS] }]);
    github.trocas.set('/assets/v1.0.0/kit-manifest-en-v1.0.0.json.gz.sha256', `${'0'.repeat(64)}  x\n`);
    await expect(content.manifest('en')).rejects.toThrow('checksum mismatch');
  });

  it('formato maior que o do servidor pede para atualizar o pacote', async () => {
    await montar([{ tag: 'v1.0.0', notas: [CQRS], formato: 2 }]);
    await expect(content.manifest('en')).rejects.toThrow('newer sek-mcp');
  });
});

describe('sync', () => {
  it('check só informa se há versão nova', async () => {
    await montar([
      { tag: 'v1.0.0', notas: [CQRS] },
      { tag: 'v1.1.0', notas: [CQRS] },
    ]);
    github.latest = 'v1.0.0';
    await content.manifest('en');
    github.latest = 'v1.1.0';
    expect(await content.sync({ check: true })).toEqual({ status: 'available', current: 'v1.0.0', latest: 'v1.1.0' });
    expect(new Cache(raiz).state().current).toBe('v1.0.0');
  });

  it('troca de versão reaproveita a nota igual e deixa a que mudou para quando for lida', async () => {
    await montar([
      { tag: 'v1.0.0', notas: [CQRS, SAGA] },
      { tag: 'v1.1.0', notas: [CQRS, SAGA_NOVA] },
    ]);
    github.latest = 'v1.0.0';
    await content.note('en', 'cqrs');
    await content.note('en', 'saga');
    github.latest = 'v1.1.0';
    github.novosPedidos();
    const r = await content.sync({});
    expect(r).toMatchObject({ status: 'updated', previous: 'v1.0.0', version: 'v1.1.0', locales: ['en'], reused: 1, downloaded: 0 });
    expect(github.novosPedidos().some((p) => p.startsWith('/raw/'))).toBe(false);
    expect((await content.note('en', 'saga'))?.text).toBe('# Saga, revista\n');
    expect(github.novosPedidos()).toEqual(['/raw/o/r/v1.1.0/content/pt-BR/fundamentals/patterns/saga.md']);
  });

  it('falha no meio da troca mantém a versão anterior', async () => {
    await montar([
      { tag: 'v1.0.0', notas: [CQRS] },
      { tag: 'v1.1.0', notas: [CQRS] },
    ]);
    github.latest = 'v1.0.0';
    await content.note('en', 'cqrs');
    github.latest = 'v1.1.0';
    github.trocas.set('/assets/v1.1.0/kit-manifest-en-v1.1.0.json.gz', 500);
    await expect(content.sync({})).rejects.toThrow('GitHub answered 500');
    expect(new Cache(raiz).state().current).toBe('v1.0.0');
    expect((await content.note('en', 'cqrs'))?.text).toBe('# CQRS\n');
  });

  it('all baixa todas as notas e os fluxos para uso sem rede', async () => {
    await montar([{ tag: 'v1.0.0', notas: [CQRS, SAGA] }]);
    const r = await content.sync({ all: true });
    expect(r).toMatchObject({ status: 'updated', version: 'v1.0.0', locales: ['en'], downloaded: 2 });
    github.novosPedidos();
    await content.note('en', 'saga');
    await content.flows('en');
    expect(github.novosPedidos()).toEqual([]);
  });

  it('versão fora do formato vX.Y.Z é recusada sem chamar a rede', async () => {
    await montar([{ tag: 'v1.0.0', notas: [CQRS] }]);
    await expect(content.sync({ version: '../main' })).rejects.toThrow('v1.2.3');
    expect(github.novosPedidos()).toEqual([]);
  });
});

describe('rede', () => {
  it('endereço fora da lista é recusado, inclusive quando vem de um redirecionamento', async () => {
    await montar([{ tag: 'v1.0.0', notas: [CQRS] }]);
    await expect(download(source, 'https://exemplo.dev/x', 10)).rejects.toThrow('not allowed');
    github.trocas.set('/raw/o/r/v1.0.0/x', 302);
    const fechado = { ...source, allowed: [`${github.origem}/raw/`] };
    await expect(download(fechado, `${github.origem}/gh/o/r/releases/download/v1.0.0/a`, 10)).rejects.toThrow('not allowed');
  });

  it('resposta maior que o limite é cortada', async () => {
    await montar([{ tag: 'v1.0.0', notas: [CQRS] }]);
    github.trocas.set('/raw/o/r/v1.0.0/grande.md', Buffer.alloc(LIMITS.noteBytes + 1, 97));
    await expect(download(source, `${github.origem}/raw/o/r/v1.0.0/grande.md`, LIMITS.noteBytes)).rejects.toThrow('too large');
  });
});
