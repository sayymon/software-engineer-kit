// SPDX-License-Identifier: MIT
// Builds the MCP server over a cache, apart from the entry point so tests can connect a client to it in memory.
import { readFileSync } from 'node:fs';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { Cache } from './cache.js';
import { Content } from './content.js';
import { SOURCE, type Source } from './network.js';
import type { Options } from './options.js';
import { ProfileStore } from './profile.js';
import { StarHint } from './star-hint.js';
import { registerProfile } from './tools/profile.js';
import { registerRead } from './tools/read.js';
import { registerSuggest } from './tools/suggest.js';
import { registerSync } from './tools/sync.js';

export const VERSION = (JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as { version: string }).version;

/** `source` is the GitHub of the kit; tests pass a local fixture. */
export function createServer(cache: Cache, options: Options, source: Source = SOURCE): McpServer {
  const server = new McpServer({ name: 'sek-mcp', version: VERSION });
  const content = new Content(cache, source);
  const star = new StarHint(cache, options.noStarHint);
  registerRead(server, content, star);
  registerSync(server, content, star);
  registerSuggest(server, content, star, () => new Date().toISOString().slice(0, 10));
  registerProfile(server, content, new ProfileStore(cache), star);
  // Next tasks of the spec: guide_demand, roleplay, assess.
  return server;
}
