// SPDX-License-Identifier: MIT
// Builds the MCP server over a cache, apart from the entry point so tests can connect a client to it in memory.
import { readFileSync } from 'node:fs';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { Cache } from './cache.js';
import { Content } from './content.js';
import { SOURCE, type Source } from './network.js';
import type { Options } from './options.js';
import { registerSync } from './tools/sync.js';

export const VERSION = (JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as { version: string }).version;

/** `source` is the GitHub of the kit; tests pass a local fixture. */
export function createServer(cache: Cache, options: Options, source: Source = SOURCE): McpServer {
  const server = new McpServer({ name: 'sek-mcp', version: VERSION });
  const content = new Content(cache, source);
  registerSync(server, content);
  // Next tasks of the spec: search, read_note, read_flow, get_relations, suggest.
  void options;
  return server;
}
