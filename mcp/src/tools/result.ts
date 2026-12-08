// SPDX-License-Identifier: MIT
// Tool results: text for the model plus the same data as structured content, and errors reduced to a short message.
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { SekError } from '../network.js';

export function success(text: string, data?: Record<string, unknown>): CallToolResult {
  return { content: [{ type: 'text', text }], ...(data ? { structuredContent: data } : {}) };
}

/** Our own errors keep their short message; anything else becomes a generic one, never a stack or a local path. */
export function failure(error: unknown): CallToolResult {
  const message = error instanceof SekError ? error.message : 'internal error';
  return { isError: true, content: [{ type: 'text', text: `sek-mcp: ${message}` }] };
}
