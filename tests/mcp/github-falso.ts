// SPDX-License-Identifier: MIT
// GitHub falso para os testes do sek-mcp: um servidor HTTP local com releases (API, assets com .sha256 e redirecionamento
// como o do GitHub) e os arquivos crus de cada tag. Registra cada requisição para os testes conferirem o que foi baixado.
import { createHash } from 'node:crypto';
import { type Server, createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { gzipSync } from 'node:zlib';
import type { Source } from '../../mcp/src/network';

export type Nota = { id: string; source: string; local: string; texto: string; nome?: string; descricao?: string };
export type Item = { id: string; type: string; name: string; description?: string; url: string; fallback?: boolean };
export type Release = {
  tag: string;
  notas: Nota[];
  formato?: number;
  /** Itens sem nota própria, além dos das notas. */
  itens?: Item[];
  relacoes?: { source: string; target: string; kind: string }[];
  fluxos?: Record<string, Record<string, unknown>>;
  /** Campos do asset do guia que trocam os do guia mínimo. */
  guia?: Record<string, unknown>;
};

/** Guia mínimo e válido: dois papéis, um cargo com dois níveis e o porte. */
export const GUIA_MINIMO = {
  roles: [
    { id: 'dev', name: 'Dev', description: 'Implementa', responsibilities: ['Escrever código'], agent: 'execucao' },
    { id: 'qa', name: 'QA', description: 'Testa', responsibilities: ['Testar'], agent: 'execucao' },
  ],
  positions: [
    {
      id: 'engenheiro_de_software',
      name: 'Engenheiro de software',
      description: 'Constrói software',
      track: 'engenharia',
      marketNames: ['Software Engineer'],
      roles: ['dev'],
      levels: [
        {
          level: 'junior',
          scope: 'tarefa',
          description: 'Tarefas definidas',
          expected: 'fundamental',
          next: [{ position: 'engenheiro_de_software', level: 'pleno' }],
        },
        { level: 'pleno', scope: 'time', description: 'Ponta a ponta', expected: 'intermediario', next: [] },
        { level: 'senior', scope: 'area', description: 'Decide pela área', expected: 'avancado', next: [] },
      ],
      selection: ['entrevista_tecnica'],
    },
  ],
  selectionStages: [],
  rites: [],
  techniques: [],
  competencies: [],
  selfAssessment: [],
  checklist: [],
  context: [
    { id: 'porte', name: 'Porte', description: 'Tamanho', values: ['freelance', 'startup', 'pequena', 'media', 'grande'] },
    { id: 'jurisdicao', name: 'Jurisdição', description: 'Leis', values: [] },
  ],
  prices: {},
  toolSizes: {},
  decision: { criteria: ['custo_total'], weights: { reduzir_custo: { custo_total: 1 } } },
};

const sha = (d: string | Buffer) => createHash('sha256').update(d).digest('hex');

export class GithubFalso {
  readonly pedidos: string[] = [];
  /** Respostas trocadas pelo teste: caminho → corpo (string) ou status (number). */
  readonly trocas = new Map<string, string | number | Buffer>();
  latest: string;
  private readonly rotas = new Map<string, Buffer | string>();
  private servidor!: Server;
  origem = '';

  constructor(readonly releases: Release[]) {
    this.latest = releases[releases.length - 1].tag;
  }

  async iniciar(): Promise<Source> {
    for (const r of this.releases) this.publicar(r);
    this.servidor = createServer((req, res) => {
      const caminho = req.url ?? '/';
      this.pedidos.push(caminho);
      const troca = this.trocas.get(caminho);
      if (typeof troca === 'number') {
        res.writeHead(troca).end();
        return;
      }
      if (caminho === '/api/repos/o/r/releases/latest') {
        res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify({ tag_name: this.latest }));
        return;
      }
      const porTag = caminho.match(/^\/api\/repos\/o\/r\/releases\/tags\/(.+)$/);
      if (porTag) {
        const existe = this.releases.some((r) => r.tag === porTag[1]);
        res.writeHead(existe ? 200 : 404).end(existe ? JSON.stringify({ tag_name: porTag[1] }) : '');
        return;
      }
      // Como o GitHub: o download de asset redireciona para outro endereço.
      if (caminho.startsWith('/gh/o/r/releases/download/')) {
        res.writeHead(302, { location: `${this.origem}/assets${caminho.slice('/gh/o/r/releases/download'.length)}` }).end();
        return;
      }
      const corpo = troca ?? this.rotas.get(caminho);
      if (corpo === undefined) {
        res.writeHead(404).end();
        return;
      }
      res.writeHead(200).end(corpo);
    });
    await new Promise<void>((ok) => this.servidor.listen(0, '127.0.0.1', ok));
    this.origem = `http://127.0.0.1:${(this.servidor.address() as AddressInfo).port}`;
    return {
      api: `${this.origem}/api/repos/o/r`,
      downloads: `${this.origem}/gh/o/r/releases/download`,
      raw: `${this.origem}/raw/o/r`,
      allowed: [`${this.origem}/api/`, `${this.origem}/gh/`, `${this.origem}/assets/`, `${this.origem}/raw/`],
    };
  }

  parar(): Promise<void> {
    return new Promise((ok) => this.servidor.close(() => ok()));
  }

  /** Pedidos feitos desde a última chamada. */
  novosPedidos(): string[] {
    return this.pedidos.splice(0);
  }

  private publicar(r: Release): void {
    for (const locale of ['pt-BR', 'en'] as const) {
      const manifest = {
        format: r.formato ?? 1,
        version: r.tag,
        locale,
        generatedAt: '2026-12-08',
        site: 'https://exemplo.dev/kit',
        repo: 'o/r',
        items: [
          ...r.notas.map((n) => ({
            id: n.id,
            type: 'padrao',
            layer: 'fundamentals',
            name: n.nome ?? n.id,
            description: n.descricao ?? '',
            url: `/${locale}/${n.local.replace(/\.md$/, '/')}`,
            fallback: locale === 'en',
          })),
          ...(r.itens ?? []).map((i) => ({ layer: 'flows', description: '', fallback: false, ...i, url: `/${locale}${i.url}` })),
        ],
        relations: r.relacoes ?? [],
        files: r.notas.map((n) => ({ id: n.id, source: n.source, local: n.local, sha256: sha(n.texto) })),
      };
      const guia = { format: r.formato ?? 1, version: r.tag, locale, generatedAt: '2026-12-08', ...GUIA_MINIMO, ...(r.guia ?? {}) };
      const fluxos = { format: r.formato ?? 1, version: r.tag, locale, generatedAt: '2026-12-08', flows: r.fluxos ?? { bug: { id: 'bug', nome: 'Bug' } } };
      for (const [nome, dados] of [
        [`kit-manifest-${locale}-${r.tag}.json.gz`, manifest],
        [`kit-flows-${locale}-${r.tag}.json.gz`, fluxos],
        [`kit-guide-${locale}-${r.tag}.json.gz`, guia],
      ] as const) {
        const gz = gzipSync(JSON.stringify(dados));
        this.rotas.set(`/assets/${r.tag}/${nome}`, gz);
        this.rotas.set(`/assets/${r.tag}/${nome}.sha256`, `${sha(gz)}  ${nome}\n`);
      }
    }
    for (const n of r.notas) this.rotas.set(`/raw/o/r/${r.tag}/${n.source}`, n.texto);
  }
}
