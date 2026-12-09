#!/usr/bin/env node
// SPDX-License-Identifier: MIT
// sek-mcp: local MCP server of the Software Engineering Kit (spec servidor-mcp). Talks MCP over stdio; messages for people go
// to stderr only, because stdout carries the protocol.
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { Cache, cacheFolder } from './cache.js';
import { HELP, type Options, parseOptions } from './options.js';
import { createServer } from './server.js';

async function main(): Promise<void> {
  let options: Options | 'help';
  let cache: Cache;
  try {
    options = parseOptions(process.argv.slice(2));
    if (options === 'help') {
      process.stdout.write(HELP);
      return;
    }
    cache = new Cache(cacheFolder(options.cache));
  } catch (error) {
    // Our own messages about the arguments, never a stack.
    process.stderr.write(`sek-mcp: ${(error as Error).message}\n\n${HELP}`);
    process.exit(2);
  }
  await createServer(cache, options).connect(new StdioServerTransport());
}

main().catch(() => {
  // Short message only: no stack, no local path (design "Segurança").
  process.stderr.write('sek-mcp: could not start\n');
  process.exit(1);
});
