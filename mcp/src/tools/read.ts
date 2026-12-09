// SPDX-License-Identifier: MIT
// Read tools (spec servidor-mcp, task 7): search, read_note, read_flow and get_relations. Everything comes from the local
// cache; what is missing is downloaded once from the same release and checked by its sha256.
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { Content } from '../content.js';
import { LOCALES } from '../format.js';
import { lookup, resolveLinks, search, siteUrl } from '../index-search.js';
import type { StarHint } from '../star-hint.js';
import { renderFlow } from './flow-text.js';
import { failure, success } from './result.js';

const Id = z.string().regex(/^[a-z0-9_]{1,80}$/, 'ids are lower case letters, digits and underscores');
const locale = z.enum(LOCALES).default('en').describe('Content language: pt-BR (the source) or en. Use pt-BR when the user writes in Portuguese.');

export const DESCRIPTIONS = {
  search:
    'Search the Software Engineer Kit (software engineering guide: demand flows, techniques, patterns, tools, roles, ' +
    'positions, artifacts) by name. Returns ids to use with read_note, read_flow or get_relations. Filter with type, ' +
    'e.g. demanda, tecnica, padrao, ferramenta, papel, cargo, artefato, rito, guia-pratico.',
  read_note:
    'Read one note of the kit by id: front matter and Markdown body, with every [[id]] turned into a link to the kit site. ' +
    'Use it after search, or for an id that another tool returned.',
  read_flow:
    'Read how the kit runs a demand (feature, bug, incidente, migracao, spike, projeto, seguranca and others): lanes, ' +
    'steps in order, who is responsible (RACI), key questions, techniques, artifacts and rites. Pass lane to read one ' +
    'lane in full; without it, steps come without their key questions to keep the answer short.',
  get_relations:
    'List what an item of the kit is connected to: outgoing and incoming relations with their kind (e.g. a tool and the ' +
    'technique it supports, a position and its roles). Use it to explore around an id.',
} as const;

/** Found answers count for the star hint; only a read flow is useful enough to show it. Not found and errors do not count. */
export function registerRead(server: McpServer, content: Content, star: StarHint): void {
  server.registerTool(
    'search',
    {
      title: 'Search the kit',
      description: DESCRIPTIONS.search,
      inputSchema: {
        query: z.string().min(1).max(200).describe('Words to look for in names, ids and descriptions.'),
        type: z
          .string()
          .regex(/^[a-z_-]{1,40}$/)
          .optional()
          .describe('Only items of this type.'),
        locale,
        limit: z.number().int().min(1).max(50).default(10).describe('Maximum results, 1 to 50.'),
      },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ query, type, locale, limit }) => {
      try {
        const l = lookup(await content.manifest(locale));
        const found = search(l, query, type, limit);
        if (!found.length) return success(`No item of the kit matches "${query}"${type ? ` with type ${type}` : ''}.`, { items: [] });
        const items = found.map((i) => ({ id: i.id, type: i.type, name: i.name, description: i.description, url: siteUrl(l.manifest, i.url) }));
        const text = items.map((i) => `- ${i.name} (id: ${i.id}, type: ${i.type})${i.description ? `: ${i.description}` : ''} ${i.url}`).join('\n');
        return star.after(success(text, { items }), false);
      } catch (error) {
        return failure(error);
      }
    },
  );

  server.registerTool(
    'read_note',
    {
      title: 'Read a note',
      description: DESCRIPTIONS.read_note,
      inputSchema: { id: Id.describe('Id of the note, as search returns it.'), locale },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ id, locale }) => {
      try {
        const l = lookup(await content.manifest(locale));
        const item = l.byId.get(id);
        if (!item) return success(`The kit has no item with id ${id}. Use search to find the id.`, { found: false });
        const note = await content.note(locale, id);
        if (!note) {
          const text = `${item.name} (type: ${item.type}) has no note of its own: ${item.description} ${siteUrl(l.manifest, item.url)}`;
          return star.after(success(text, { found: true, id, name: item.name, type: item.type, url: siteUrl(l.manifest, item.url) }), false);
        }
        const fallback = item.fallback ? '\n\n(This note has no English version yet; the text below is the Portuguese source.)' : '';
        const header = `# ${item.name}\n\nid: ${id} · type: ${item.type} · ${siteUrl(l.manifest, item.url)} · local copy: ${note.file.local}${fallback}`;
        return star.after(
          success(`${header}\n\n${resolveLinks(l, note.text)}`, {
            found: true,
            id,
            name: item.name,
            type: item.type,
            url: siteUrl(l.manifest, item.url),
            local: note.file.local,
          }),
          false,
        );
      } catch (error) {
        return failure(error);
      }
    },
  );

  server.registerTool(
    'read_flow',
    {
      title: 'Read a demand flow',
      description: DESCRIPTIONS.read_flow,
      inputSchema: {
        id: Id.describe('Id of the demand, e.g. incidente, bug, feature.'),
        lane: Id.optional().describe('Id of one lane to read in full, with key questions.'),
        locale,
      },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ id, lane, locale }) => {
      try {
        const manifest = await content.manifest(locale);
        const flows = await content.flows(locale);
        const flow = flows.flows[id];
        if (!flow || id === 'comum')
          return success(
            `The kit has no demand flow with id ${id}. Demands: ${Object.keys(flows.flows)
              .filter((k) => k !== 'comum')
              .join(', ')}.`,
            { found: false },
          );
        const rendered = renderFlow(flow, manifest, lane);
        if (rendered === undefined) return success(`The flow ${id} has no lane ${lane}.`, { found: false });
        return star.after(success(rendered, { found: true, id }), true);
      } catch (error) {
        return failure(error);
      }
    },
  );

  server.registerTool(
    'get_relations',
    {
      title: 'Relations of an item',
      description: DESCRIPTIONS.get_relations,
      inputSchema: {
        id: Id.describe('Id of the item.'),
        locale,
        limit: z.number().int().min(1).max(200).default(50).describe('Maximum relations shown in each direction.'),
      },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ id, locale, limit }) => {
      try {
        const l = lookup(await content.manifest(locale));
        const item = l.byId.get(id);
        if (!item) return success(`The kit has no item with id ${id}. Use search to find the id.`, { found: false });
        const describe = (otherId: string, kind: string) => {
          const other = l.byId.get(otherId);
          return { id: otherId, kind, name: other?.name ?? otherId, type: other?.type, url: other ? siteUrl(l.manifest, other.url) : undefined };
        };
        const out = (l.outgoing.get(id) ?? []).map((r) => describe(r.target, r.kind));
        const inc = (l.incoming.get(id) ?? []).map((r) => describe(r.source, r.kind));
        const lines = (list: ReturnType<typeof describe>[]) =>
          list
            .slice(0, limit)
            .map((r) => `- ${r.kind}: ${r.name} (id: ${r.id}${r.type ? `, type: ${r.type}` : ''})`)
            .join('\n') || '- none';
        const more = (list: unknown[]) => (list.length > limit ? `\n(${list.length - limit} more; raise limit to see them)` : '');
        const text = `# ${item.name} (id: ${id}, type: ${item.type})\n\n## Outgoing (${out.length})\n${lines(out)}${more(out)}\n\n## Incoming (${inc.length})\n${lines(inc)}${more(inc)}`;
        return star.after(
          success(text, { id, outgoing: out.slice(0, limit), incoming: inc.slice(0, limit), totals: { outgoing: out.length, incoming: inc.length } }),
          false,
        );
      } catch (error) {
        return failure(error);
      }
    },
  );
}
