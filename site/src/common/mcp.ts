// SPDX-License-Identifier: MIT
// When the site shows sek-mcp (spec servidor-mcp, tasks 3 and 16): the install line of llms.txt, the MCP badge and the MCP
// page only exist once the package can be published, that is, mcp/package.json is no longer marked private (task 17).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.env.KIT_ROOT ?? process.cwd();

export function mcpPublicado(): boolean {
  const arquivo = join(root, 'mcp', 'package.json');
  return existsSync(arquivo) && (JSON.parse(readFileSync(arquivo, 'utf8')) as { private?: boolean }).private !== true;
}

/** Badge and page: published, or KIT_MCP_PAGINA=1 to see them in a local build before the first publication. */
export function mcpNoSite(): boolean {
  return mcpPublicado() || process.env.KIT_MCP_PAGINA === '1';
}
