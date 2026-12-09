// SPDX-License-Identifier: MIT
// Command line of sek-mcp. The client starts the server with these arguments; nothing is read from environment variables to
// change behavior or to authenticate (spec servidor-mcp, design "Segurança").
export type Options = {
  /** Absolute cache folder; undefined uses the default of the platform. */
  cache?: string;
  /** Turns the star hint off. */
  noStarHint: boolean;
};

export const HELP = `sek-mcp: local MCP server (stdio) for the Software Engineering Kit.

Usage: sek-mcp [--cache <absolute path>] [--no-star-hint]

  --cache <path>    cache folder (default: ~/.cache/sek-mcp, or %LOCALAPPDATA%\\sek-mcp on Windows)
  --no-star-hint    never suggest starring the repository
  --help            show this help
`;

export function parseOptions(argv: readonly string[]): Options | 'help' {
  const options: Options = { noStarHint: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') return 'help';
    if (arg === '--no-star-hint') options.noStarHint = true;
    else if (arg === '--cache') {
      const value = argv[++i];
      if (!value || value.startsWith('--')) throw new Error('--cache needs a path');
      options.cache = value;
    } else throw new Error(`unknown argument: ${arg}`);
  }
  return options;
}
