// SPDX-License-Identifier: MIT
// Command line of sek-mcp. The client starts the server with these arguments; nothing is read from environment variables to
// change behavior or to authenticate (spec servidor-mcp, design "Segurança").
export type Opcoes = {
  /** Absolute cache folder; undefined uses the default of the platform. */
  cache?: string;
  /** Turns the star hint off. */
  semConviteDeEstrela: boolean;
};

export const AJUDA = `sek-mcp: local MCP server (stdio) for the Software Engineer Kit.

Usage: sek-mcp [--cache <absolute path>] [--no-star-hint]

  --cache <path>    cache folder (default: ~/.cache/sek-mcp, or %LOCALAPPDATA%\\sek-mcp on Windows)
  --no-star-hint    never suggest starring the repository
  --help            show this help
`;

export function lerOpcoes(argv: readonly string[]): Opcoes | 'ajuda' {
  const opcoes: Opcoes = { semConviteDeEstrela: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') return 'ajuda';
    if (a === '--no-star-hint') opcoes.semConviteDeEstrela = true;
    else if (a === '--cache') {
      const valor = argv[++i];
      if (!valor || valor.startsWith('--')) throw new Error('--cache needs a path');
      opcoes.cache = valor;
    } else throw new Error(`unknown argument: ${a}`);
  }
  return opcoes;
}
