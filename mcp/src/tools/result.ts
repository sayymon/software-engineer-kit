// SPDX-License-Identifier: MIT
// Tool results: the text is the whole answer for the model, and errors are reduced to a short message.
//
// No `structuredContent`: Claude Code showed the model only the structured part when both came, so the questions of assess
// and every other text were lost (reported on 2026-12-08). The same data goes in `_meta`, which clients keep out of the
// model; tests and integrations read it from there.
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { SekError } from '../network.js';

export const DATA_KEY = 'sek-mcp/data';

export function success(text: string, data?: Record<string, unknown>): CallToolResult {
  return { content: [{ type: 'text', text }], ...(data ? { _meta: { [DATA_KEY]: data } } : {}) };
}

/** Data of a result, as `success` put it in `_meta`. */
export function dataOf(result: { _meta?: Record<string, unknown> }): Record<string, unknown> {
  return (result._meta?.[DATA_KEY] as Record<string, unknown> | undefined) ?? {};
}

/** Our own errors keep their short message; anything else becomes a generic one, never a stack or a local path. */
export function failure(error: unknown): CallToolResult {
  const message = error instanceof SekError ? error.message : 'internal error';
  return { isError: true, content: [{ type: 'text', text: `sek-mcp: ${message}` }] };
}
