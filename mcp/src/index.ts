#!/usr/bin/env node
// SPDX-License-Identifier: MIT
// sek-mcp: local MCP server of the Software Engineer Kit (spec servidor-mcp). Talks MCP over stdio; messages for people go
// to stderr only, because stdout carries the protocol.
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { Cache, pastaDoCache } from './cache.js';
import { AJUDA, type Opcoes, lerOpcoes } from './opcoes.js';
import { criarServidor } from './servidor.js';

async function main(): Promise<void> {
  let opcoes: Opcoes | 'ajuda';
  let cache: Cache;
  try {
    opcoes = lerOpcoes(process.argv.slice(2));
    if (opcoes === 'ajuda') {
      process.stdout.write(AJUDA);
      return;
    }
    cache = new Cache(pastaDoCache(opcoes.cache));
  } catch (erro) {
    // Our own messages about the arguments, never a stack.
    process.stderr.write(`sek-mcp: ${(erro as Error).message}\n\n${AJUDA}`);
    process.exit(2);
  }
  await criarServidor(cache, opcoes).connect(new StdioServerTransport());
}

main().catch(() => {
  // Short message only: no stack, no local path (design "Segurança").
  process.stderr.write('sek-mcp: could not start\n');
  process.exit(1);
});
