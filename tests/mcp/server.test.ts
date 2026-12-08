// SPDX-License-Identifier: MIT
// Pacote sek-mcp (spec servidor-mcp, tarefa 5): linha de comando e servidor que responde ao protocolo MCP por um cliente
// do SDK em memória. As ferramentas entram nas tarefas seguintes.
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { afterEach, describe, expect, it } from 'vitest';
import { Cache } from '../../mcp/src/cache';
import { parseOptions } from '../../mcp/src/options';
import { createServer } from '../../mcp/src/server';

let raiz: string | undefined;
afterEach(() => {
  if (raiz) rmSync(raiz, { recursive: true, force: true });
  raiz = undefined;
});

describe('parseOptions', () => {
  it('aceita --cache e --no-star-hint e recusa argumento desconhecido', () => {
    expect(parseOptions([])).toEqual({ noStarHint: false });
    expect(parseOptions(['--cache', '/c', '--no-star-hint'])).toEqual({ cache: '/c', noStarHint: true });
    expect(parseOptions(['--help'])).toBe('help');
    expect(() => parseOptions(['--cache'])).toThrow('needs a path');
    expect(() => parseOptions(['--token', 'x'])).toThrow('unknown argument');
  });
});

describe('servidor', () => {
  it('responde à inicialização do protocolo com o nome sek-mcp', async () => {
    raiz = mkdtempSync(join(tmpdir(), 'sek-mcp-'));
    const servidor = createServer(new Cache(raiz), { noStarHint: false });
    const [ladoCliente, ladoServidor] = InMemoryTransport.createLinkedPair();
    const cliente = new Client({ name: 'teste', version: '0.0.0' });
    await Promise.all([servidor.connect(ladoServidor), cliente.connect(ladoCliente)]);
    expect(cliente.getServerVersion()?.name).toBe('sek-mcp');
    await cliente.close();
  });
});

describe('ferramenta sync pelo protocolo', () => {
  it('aparece com descrição em inglês e responde ao check contra o GitHub falso', async () => {
    const { GithubFalso } = await import('./github-falso');
    const github = new GithubFalso([{ tag: 'v1.0.0', notas: [] }]);
    const source = await github.iniciar();
    raiz = mkdtempSync(join(tmpdir(), 'sek-mcp-'));
    const servidor = createServer(new Cache(raiz), { noStarHint: false }, source);
    const [ladoCliente, ladoServidor] = InMemoryTransport.createLinkedPair();
    const cliente = new Client({ name: 'teste', version: '0.0.0' });
    await Promise.all([servidor.connect(ladoServidor), cliente.connect(ladoCliente)]);
    try {
      const { tools } = await cliente.listTools();
      const sync = tools.find((t) => t.name === 'sync');
      expect(sync?.description).toMatch(/^Update the local copy/);
      expect(Object.keys(sync?.inputSchema.properties ?? {})).toEqual(['check', 'version', 'all']);
      const r = await cliente.callTool({ name: 'sync', arguments: { check: true } });
      expect(r.isError).toBeFalsy();
      expect((r.content as Array<{ text: string }>)[0].text).toBe('Release v1.0.0 is available (local copy: none). Call sync without check to update.');
      const ruim = await cliente.callTool({ name: 'sync', arguments: { version: '../main' } });
      expect(ruim.isError).toBe(true);
      github.trocas.set('/api/repos/o/r/releases/latest', 500);
      const falha = await cliente.callTool({ name: 'sync', arguments: {} });
      expect((falha.content as Array<{ text: string }>)[0].text).toBe('sek-mcp: GitHub answered 500');
    } finally {
      await cliente.close();
      await github.parar();
    }
  });
});
