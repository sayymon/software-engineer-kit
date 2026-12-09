// SPDX-License-Identifier: MIT
// Página do MCP no site (spec servidor-mcp, tarefa 16): a página lê nomes e descrições do pacote, cada ferramenta tem texto
// nos dois idiomas, cada cliente tem um bloco válido, e a página só existe quando o pacote pode ser publicado.
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { describe, expect, it } from 'vitest';
import { Cache } from '../../mcp/src/cache';
import { PROMPTS, TOOLS } from '../../mcp/src/catalog';
import { createServer } from '../../mcp/src/server';
import { messages } from '../../site/src/common/i18n';
import { mcpNoSite, mcpPublicado } from '../../site/src/common/mcp';
import { CLIENTES, renderMcp } from '../../site/src/common/render/mcp';
import type { Ctx } from '../../site/src/common/render/util';

const LOCALES = ['pt-BR', 'en'] as const;
const ctx = (locale: (typeof LOCALES)[number]) => {
  const m = messages[locale] as Record<string, string>;
  return {
    t: (k: string) => {
      if (!(k in m)) throw new Error(`chave sem texto: ${k}`);
      return m[k];
    },
  } as unknown as Ctx;
};

describe('catálogo do pacote', () => {
  it('é o que o servidor lista pelo protocolo: mesmos nomes e descrições, ferramentas e prompts', async () => {
    const raiz = mkdtempSync(join(tmpdir(), 'sek-mcp-'));
    const servidor = createServer(new Cache(raiz), { noStarHint: true });
    const [a, b] = InMemoryTransport.createLinkedPair();
    const cliente = new Client({ name: 'teste', version: '0.0.0' });
    await Promise.all([servidor.connect(b), cliente.connect(a)]);
    try {
      const { tools } = await cliente.listTools();
      const { prompts } = await cliente.listPrompts();
      const par = (l: readonly { name: string; description?: string }[]) => l.map((x) => [x.name, x.description]).sort();
      expect(par(TOOLS)).toEqual(par(tools));
      expect(par(PROMPTS)).toEqual(par(prompts));
    } finally {
      await cliente.close();
      rmSync(raiz, { recursive: true, force: true });
    }
  });
});

describe('textos da página', () => {
  it('as chaves mcp.* existem nos dois idiomas e cada ferramenta tem o que faz, o pedido e o que volta', () => {
    const chaves = (l: (typeof LOCALES)[number]) => Object.keys(messages[l]).filter((k) => k.startsWith('mcp.') || k === 'nav.mcp');
    expect(chaves('en').sort()).toEqual(chaves('pt-BR').sort());
    for (const l of LOCALES)
      for (const f of TOOLS)
        for (const parte of ['faz', 'pedido', 'volta']) expect(messages[l], `${l} ${f.name}.${parte}`).toHaveProperty([`mcp.ferramenta.${f.name}.${parte}`]);
  });

  it.each(LOCALES)('em %s, a página traz cada ferramenta, cada prompt, cada cliente e quem faz o quê', (locale) => {
    const pagina = String(renderMcp(ctx(locale)));
    for (const f of TOOLS) expect(pagina).toContain(`data-ferramenta="${f.name}"`);
    for (const p of PROMPTS) expect(pagina).toContain(`data-prompt="${p.name}"`);
    for (const c of CLIENTES) expect(pagina).toContain(`data-cliente="${c.id}"`);
    expect(pagina).toContain('id="mcp-papeis"');
    expect(pagina).toContain(messages[locale]['mcp.papeis.texto'].slice(0, 40));
    expect(pagina.match(/data-copiar=/g)).toHaveLength(CLIENTES.length);
  });

  it('cada bloco de configuração é JSON válido que roda npx -y sek-mcp', () => {
    for (const c of CLIENTES) {
      if (c.id === 'claude-code') {
        expect(c.codigo).toBe('claude mcp add sek-mcp -- npx -y sek-mcp');
        continue;
      }
      const config = JSON.parse(c.codigo);
      const servidor = config.mcpServers?.['sek-mcp'] ?? config.mcp?.['sek-mcp'];
      const comando = servidor.command instanceof Array ? servidor.command : [servidor.command, ...servidor.args];
      expect(comando, c.id).toEqual(['npx', '-y', 'sek-mcp']);
    }
  });
});

describe('quando a página existe', () => {
  it('só com o pacote publicável, ou com KIT_MCP_PAGINA=1 num build local', () => {
    const privado = (JSON.parse(readFileSync('mcp/package.json', 'utf8')) as { private?: boolean }).private === true;
    expect(mcpPublicado()).toBe(!privado);
    if (!privado) return;
    const antes = process.env.KIT_MCP_PAGINA;
    try {
      delete process.env.KIT_MCP_PAGINA;
      expect(mcpNoSite()).toBe(false);
      process.env.KIT_MCP_PAGINA = '1';
      expect(mcpNoSite()).toBe(true);
    } finally {
      if (antes === undefined) delete process.env.KIT_MCP_PAGINA;
      else process.env.KIT_MCP_PAGINA = antes;
    }
  });
});
