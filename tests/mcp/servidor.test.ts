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
import { lerOpcoes } from '../../mcp/src/opcoes';
import { criarServidor } from '../../mcp/src/servidor';

let raiz: string | undefined;
afterEach(() => {
  if (raiz) rmSync(raiz, { recursive: true, force: true });
  raiz = undefined;
});

describe('lerOpcoes', () => {
  it('aceita --cache e --no-star-hint e recusa argumento desconhecido', () => {
    expect(lerOpcoes([])).toEqual({ semConviteDeEstrela: false });
    expect(lerOpcoes(['--cache', '/c', '--no-star-hint'])).toEqual({ cache: '/c', semConviteDeEstrela: true });
    expect(lerOpcoes(['--help'])).toBe('ajuda');
    expect(() => lerOpcoes(['--cache'])).toThrow('needs a path');
    expect(() => lerOpcoes(['--token', 'x'])).toThrow('unknown argument');
  });
});

describe('servidor', () => {
  it('responde à inicialização do protocolo com o nome sek-mcp', async () => {
    raiz = mkdtempSync(join(tmpdir(), 'sek-mcp-'));
    const servidor = criarServidor(new Cache(raiz), { semConviteDeEstrela: false });
    const [ladoCliente, ladoServidor] = InMemoryTransport.createLinkedPair();
    const cliente = new Client({ name: 'teste', version: '0.0.0' });
    await Promise.all([servidor.connect(ladoServidor), cliente.connect(ladoCliente)]);
    expect(cliente.getServerVersion()?.name).toBe('sek-mcp');
    await cliente.close();
  });
});
