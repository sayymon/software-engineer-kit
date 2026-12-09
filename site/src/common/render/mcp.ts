// SPDX-License-Identifier: MIT
// MCP page of the site (spec servidor-mcp, task 16): what sek-mcp gives, who does what, install per client with a block to
// copy, each tool with a request and what comes back, prompts, use cases, strengths and limits, privacy. Tool and prompt
// names and descriptions come from the package (mcp/src/catalog.ts), so the page follows the code.
import { PROMPTS, TOOLS } from '../../../../mcp/src/catalog';
import { html, type Html } from './html';
import type { Ctx } from './util';

export const MCP_SLUG = 'mcp';

const SERVIDOR = { command: 'npx', args: ['-y', 'sek-mcp'] };
const json = (valor: unknown) => JSON.stringify(valor, null, 2);

/** One block per client, in the format each client documents (the same this repository uses in .mcp.json, .kiro and opencode.json). */
export const CLIENTES: ReadonlyArray<{ id: string; nome: string; codigo: string }> = [
  { id: 'claude-code', nome: 'Claude Code', codigo: 'claude mcp add sek-mcp -- npx -y sek-mcp' },
  { id: 'claude-desktop', nome: 'Claude Desktop', codigo: json({ mcpServers: { 'sek-mcp': SERVIDOR } }) },
  { id: 'cursor', nome: 'Cursor', codigo: json({ mcpServers: { 'sek-mcp': SERVIDOR } }) },
  { id: 'kiro', nome: 'Kiro', codigo: json({ mcpServers: { 'sek-mcp': SERVIDOR } }) },
  {
    id: 'opencode',
    nome: 'OpenCode',
    codigo: json({ $schema: 'https://opencode.ai/config.json', mcp: { 'sek-mcp': { type: 'local', command: ['npx', '-y', 'sek-mcp'], enabled: true } } }),
  },
];

const CASOS = ['demanda', 'rito', 'entrevista', 'afericao', 'sugestao'];
const VANTAGENS = ['vantagem.local', 'vantagem.demanda', 'vantagem.integridade', 'vantagem.modelo', 'limite.conteudo', 'limite.idioma'];
const PRIVACIDADE = ['local', 'telemetria', 'estrela'];

export function renderMcp(ctx: Ctx): Html {
  const t = ctx.t;
  const secao = (id: string, corpo: Html) =>
    html`<section id="${id}" aria-labelledby="mcp-${id}"><h2 id="mcp-${id}">${t(`mcp.${id}.titulo`)}</h2>${corpo}</section>`;
  const copiavel = (id: string, codigo: string) =>
    html`<div class="mcp-copiavel"><pre><code id="mcp-codigo-${id}">${codigo}</code></pre><button type="button" class="glass-btn" data-copiar="mcp-codigo-${id}" data-copiado="${t('mcp.copiado')}">${t('mcp.copiar')}</button></div>`;
  const clientes = CLIENTES.map((c) => html`<li data-cliente="${c.id}"><h3>${c.nome}</h3><p>${t(`mcp.instalar.${c.id}`)}</p>${copiavel(c.id, c.codigo)}</li>`);
  const ferramentas = TOOLS.map(
    (f) =>
      html`<li data-ferramenta="${f.name}"><h3><code>${f.name}</code></h3><p>${t(`mcp.ferramenta.${f.name}.faz`)}</p><dl><dt>${t('mcp.ferramentas.pedido')}</dt><dd>“${t(`mcp.ferramenta.${f.name}.pedido`)}”</dd><dt>${t('mcp.ferramentas.volta')}</dt><dd>${t(`mcp.ferramenta.${f.name}.volta`)}</dd></dl><details><summary>${t('mcp.ferramentas.modelo')}</summary><p lang="en">${f.description}</p></details></li>`,
  );
  const prompts = PROMPTS.map((p) => html`<li data-prompt="${p.name}"><code>${p.name}</code> <span lang="en">${p.description}</span></li>`);
  const lista = (chaves: string[]) => html`<ul>${chaves.map((k) => html`<li>${t(k)}</li>`)}</ul>`;
  return html`<header class="entity-head"><p class="eyebrow">${t('mcp.eyebrow')}</p><h1>${t('mcp.titulo')}</h1><p class="lede">${t('mcp.lede')}</p></header>${secao(
    'oque',
    html`<p>${t('mcp.oque.texto')}</p>`,
  )}<aside class="mcp-destaque" aria-labelledby="mcp-papeis"><h2 id="mcp-papeis">${t('mcp.papeis.titulo')}</h2><p>${t('mcp.papeis.texto')}</p></aside>${secao(
    'instalar',
    html`<p>${t('mcp.instalar.texto')}</p><ul class="mcp-clientes">${clientes}</ul><p>${t('mcp.instalar.conferir')}</p>`,
  )}${secao('ferramentas', html`<p>${t('mcp.ferramentas.texto')}</p><ul class="mcp-ferramentas">${ferramentas}</ul>`)}${secao(
    'prompts',
    html`<p>${t('mcp.prompts.texto')}</p><ul>${prompts}</ul>`,
  )}${secao('casos', lista(CASOS.map((c) => `mcp.caso.${c}`)))}${secao('vantagens', lista(VANTAGENS.map((v) => `mcp.${v}`)))}${secao(
    'privacidade',
    lista(PRIVACIDADE.map((p) => `mcp.privacidade.${p}`)),
  )}`;
}
