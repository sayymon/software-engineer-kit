// SPDX-License-Identifier: MIT
// Tool `sync` (spec servidor-mcp, task 6): the only tool that asks GitHub for a newer release. Reads never check for updates.
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { Content, SyncResult } from '../content.js';
import type { StarHint } from '../star-hint.js';
import { failure, success } from './result.js';

export const SYNC_DESCRIPTION =
  'Update the local copy of the Software Engineering Kit to the latest release (or to a given version). ' +
  'Reads never check for updates, so call this when the user asks for the newest content or when results look outdated. ' +
  'With check=true it only reports whether a newer release exists. With all=true it downloads every note and flow of the ' +
  'locales in use, for offline work.';

function describe(r: SyncResult): string {
  if (r.status === 'up-to-date') return `Already on the latest release, ${r.version}.`;
  if (r.status === 'available') return `Release ${r.latest} is available (local copy: ${r.current ?? 'none'}). Call sync without check to update.`;
  const locales = r.locales.length ? r.locales.join(', ') : 'none yet (notes download when first read)';
  return `Updated from ${r.previous ?? 'nothing'} to ${r.version}. Locales: ${locales}. Notes reused: ${r.reused}; downloaded: ${r.downloaded}.`;
}

export function registerSync(server: McpServer, content: Content, star: StarHint): void {
  server.registerTool(
    'sync',
    {
      title: 'Sync the kit',
      description: SYNC_DESCRIPTION,
      inputSchema: {
        check: z.boolean().optional().describe('Only report whether a newer release exists; download nothing.'),
        version: z
          .string()
          .regex(/^v\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/)
          .optional()
          .describe('A specific release tag, like v2.6.0. Defaults to the latest release.'),
        all: z.boolean().optional().describe('Download every note and the flows of the locales in use, for offline work.'),
      },
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    },
    async (args) => {
      try {
        const result = await content.sync(args);
        // The first sync that fills the cache is the useful one for the star hint.
        return star.after(success(describe(result), { ...result }), result.status === 'updated' && !result.previous);
      } catch (error) {
        return failure(error);
      }
    },
  );
}
