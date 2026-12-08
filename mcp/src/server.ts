// SPDX-License-Identifier: MIT
// Builds the MCP server over a cache, apart from the entry point so tests can connect a client to it in memory.
import { readFileSync } from 'node:fs';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { Cache } from './cache.js';
import type { Options } from './options.js';

export const VERSION = (JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as { version: string }).version;

export function createServer(cache: Cache, options: Options): McpServer {
  const server = new McpServer({ name: 'sek-mcp', version: VERSION });
  // Tools come in the next tasks of the spec (sync, search, read_note, read_flow, get_relations, suggest).
  void cache;
  void options;
  return server;
}
