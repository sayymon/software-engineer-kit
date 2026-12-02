// SPDX-License-Identifier: MIT
// Motor de Facetas do Catalogo (Requirement 11.3, 11.10, 11.13). Módulo puro: sem `fs`, sem `node:*`, sem DOM.
// Roda no build (Node) e no cliente. A leitura de `schema/json/*.json` fica em `lib/facets/load.ts` (só build).
//
// Nenhum nome de campo é fixo aqui. As Facetas saem da FORMA do schema de cada tipo de Entidade:
//
// Um schema entra se for de Entidade (`properties.tipo.const` é uma string; é o nome do tipo). Para cada propriedade:
//   1. Excluída: listada em `x-translatable` do schema (texto livre traduzível), objeto, número, inteiro, data
//      (pattern `\d{4}-\d{2}`), URL (pattern `https:`), lista de objetos, propriedade sem `type` e a chave de
//      identidade da Entidade (`opcoes.camposDeIdentidade`, padrão `id`, que é único por definição).
//   2. `enum`                                   -> 'enum'
//   3. `const` string                           -> 'enum' (o valor vem do próprio schema, por tipo)
//   4. `boolean`                                -> 'booleano'
//   5. string com pattern de wikilink (`[[..]]`) ou de id (`^[a-z][a-z0-9]*(_...)*$`) -> 'id' (referência a outra Entidade)
//   6. string sem pattern restritivo            -> 'string' (vocabulário aberto)
//   7. `array` cujo item cai em 2, 5 ou 6       -> 'lista-de-enum', 'lista-de-ids', 'lista-de-strings'
//   8. `anyOf`/`oneOf`: une as variantes aplicáveis (número é ignorado, `const` de texto como "não verificado" vira valor)
// Os atributos de vocabulário aberto (6 e 7 de strings) só viram controle quando os DADOS mostram que são
// enumeráveis: `construirIndice` descarta a Faceta de valores únicos por Entidade, com cardinalidade acima de
// `maxDistintos` (200; 1000 para referências) e valores acima de `maxTamanhoValor` (48). Cada descarte é registrado em `descartadas`.
// Um tipo só participa de uma Faceta se o schema dele tem o atributo (`aplicavelA`, Property 6).

export type JSONSchema = {
  type?: string | string[];
  enum?: unknown[];
  const?: unknown;
  pattern?: string;
  items?: JSONSchema;
  properties?: Record<string, JSONSchema>;
  anyOf?: JSONSchema[];
  oneOf?: JSONSchema[];
  'x-translatable'?: string[];
  [chave: string]: unknown;
};

export type TipoValor = 'enum' | 'booleano' | 'id' | 'string' | 'lista-de-enum' | 'lista-de-ids' | 'lista-de-strings';

export interface DefinicaoDeFaceta {
  /** Nome do campo no schema (ex.: "categorias", "linguagens"). */
  campo: string;
  tipoValor: TipoValor;
  /** Tipos de Entidade cujo schema tem o campo. Ordenado. */
  aplicavelA: string[];
  /** "facet.<campo>" */
  rotuloChaveI18n: string;
  /** União dos valores declarados em `enum`/`const` nos schemas (vazia para vocabulário aberto). */
  valoresDeclarados: string[];
  /** Para campos `const`: valor fixo por tipo (o schema é a fonte, não o dado). */
  constantes?: Record<string, string>;
}

export interface EntidadeFacetavel {
  id: string;
  tipo: string;
  data: Record<string, unknown>;
}

export interface OpcoesDeFacetas {
  /** Chaves que identificam a Entidade e nunca são Faceta. Padrão: ['id']. */
  camposDeIdentidade?: string[];
}

export interface OpcoesDoIndice {
  /** Faceta de vocabulário aberto com mais valores distintos que isto é descartada. Padrão 200. */
  maxDistintos?: number;
  /** Idem para Facetas de referência (ids de outras Entidades). Padrão 1000. */
  maxDistintosDeIds?: number;
  /** Valor textual mais longo que isto é ignorado (é frase, não rótulo). Padrão 48. */
  maxTamanhoValor?: number;
}

export interface IndiceDeFacetas {
  /** campo -> valor -> ids de Entidade. Só contém Facetas ativas. */
  valores: Map<string, Map<string, Set<string>>>;
  /** campo -> ids das Entidades dos tipos aplicáveis (com ou sem valor). É o universo filtrável da Faceta. */
  universo: Map<string, Set<string>>;
  /** campo -> motivo do descarte (Facetas derivadas que os dados não sustentam). */
  descartadas: Map<string, string>;
}

const PADRAO_ID = /^\^\[a-z\]\[a-z0-9\]\*\(_\[a-z0-9\]\+\)\*\$$/;
const ehWikilink = (p?: string) => typeof p === 'string' && p.includes('\\[\\[');
const ehData = (p?: string) => typeof p === 'string' && p.includes('\\d{4}-\\d{2}');
const ehUrl = (p?: string) => typeof p === 'string' && p.includes('https:');
const ehPatternDeId = (p?: string) => typeof p === 'string' && PADRAO_ID.test(p);

type Classe = { tipoValor: TipoValor; valores: string[]; constante?: string };

const tipoDe = (s: JSONSchema): string | undefined => (Array.isArray(s.type) ? undefined : s.type);

/** Classifica um schema escalar. `undefined` = não é Faceta. */
function classificarEscalar(s: JSONSchema): Classe | undefined {
  if (Array.isArray(s.enum)) {
    const v = s.enum.filter((x): x is string | boolean => typeof x === 'string' || typeof x === 'boolean').map(String);
    return v.length ? { tipoValor: 'enum', valores: v } : undefined;
  }
  if ('const' in s) return typeof s.const === 'string' && s.const !== '' ? { tipoValor: 'enum', valores: [s.const], constante: s.const } : undefined;
  const t = tipoDe(s);
  if (t === 'boolean') return { tipoValor: 'booleano', valores: ['true', 'false'] };
  if (t === 'string') {
    if (ehData(s.pattern) || ehUrl(s.pattern)) return undefined;
    if (ehWikilink(s.pattern) || ehPatternDeId(s.pattern)) return { tipoValor: 'id', valores: [] };
    if (s.pattern) return undefined; // formato próprio (sigla, slug, complexidade): não é vocabulário
    return { tipoValor: 'string', valores: [] };
  }
  const variantes = s.anyOf ?? s.oneOf;
  if (variantes) {
    const classes = variantes.map(classificarEscalar).filter((c): c is Classe => c !== undefined);
    if (!classes.length) return undefined;
    const naoConst = classes.filter((c) => c.constante === undefined);
    const base = naoConst[0] ?? classes[0];
    const extras = classes.filter((c) => c.constante !== undefined).flatMap((c) => c.valores);
    const unico = new Set(naoConst.map((c) => c.tipoValor)).size <= 1;
    const tipos = new Set(naoConst.map((c) => c.tipoValor));
    // referência com variante de texto simples (ex.: `[[empresa]]` ou nome literal) continua sendo referência
    const refComTexto = tipos.size === 2 && tipos.has('id') && tipos.has('string');
    const tv: TipoValor = naoConst.length === 0 ? 'enum' : unico ? base.tipoValor : refComTexto ? 'id' : 'string';
    return { tipoValor: tv, valores: [...new Set([...naoConst.flatMap((c) => c.valores), ...extras])] };
  }
  return undefined;
}

function classificarPropriedade(s: JSONSchema): Classe | undefined {
  if (tipoDe(s) === 'array') {
    if (!s.items) return undefined;
    const c = classificarEscalar(s.items);
    if (!c || c.constante !== undefined) return undefined;
    const lista = { enum: 'lista-de-enum', booleano: 'lista-de-enum', id: 'lista-de-ids', string: 'lista-de-strings' } as const;
    const tv = (lista as Record<string, TipoValor>)[c.tipoValor];
    return tv ? { tipoValor: tv, valores: c.valores } : undefined;
  }
  return classificarEscalar(s);
}

const ehLista = (t: TipoValor) => t.startsWith('lista-');
const base = (t: TipoValor): 'enum' | 'id' | 'string' =>
  t === 'enum' || t === 'lista-de-enum' || t === 'booleano' ? 'enum' : t === 'id' || t === 'lista-de-ids' ? 'id' : 'string';

function mesclar(a: TipoValor, b: TipoValor): TipoValor {
  if (a === b) return a;
  const lista = ehLista(a) || ehLista(b);
  const ba = base(a);
  const bb = base(b);
  const comum = ba === bb ? ba : 'string';
  if (lista) return comum === 'enum' ? 'lista-de-enum' : comum === 'id' ? 'lista-de-ids' : 'lista-de-strings';
  return comum === 'enum' ? 'enum' : comum === 'id' ? 'id' : 'string';
}

/** Deriva as Facetas dos schemas dos tipos de Entidade. A ordem do resultado é por nome de campo. */
export function derivarFacetas(schemas: Record<string, JSONSchema>, opcoes: OpcoesDeFacetas = {}): DefinicaoDeFaceta[] {
  const identidade = new Set(opcoes.camposDeIdentidade ?? ['id']);
  const porCampo = new Map<string, DefinicaoDeFaceta>();
  for (const nome of Object.keys(schemas).sort()) {
    const schema = schemas[nome];
    const marca = schema.properties?.tipo;
    if (!marca || typeof marca.const !== 'string') continue; // não é schema de Entidade
    const tipo = marca.const;
    const traduzivel = new Set(schema['x-translatable'] ?? []);
    for (const [campo, prop] of Object.entries(schema.properties ?? {})) {
      if (identidade.has(campo) || traduzivel.has(campo)) continue;
      const c = classificarPropriedade(prop);
      if (!c) continue;
      const atual = porCampo.get(campo);
      if (!atual) {
        porCampo.set(campo, {
          campo,
          tipoValor: c.tipoValor,
          aplicavelA: [tipo],
          rotuloChaveI18n: `facet.${campo}`,
          valoresDeclarados: [...c.valores],
          ...(c.constante !== undefined ? { constantes: { [tipo]: c.constante } } : {}),
        });
        continue;
      }
      atual.tipoValor = mesclar(atual.tipoValor, c.tipoValor);
      if (!atual.aplicavelA.includes(tipo)) atual.aplicavelA.push(tipo);
      atual.valoresDeclarados = [...new Set([...atual.valoresDeclarados, ...c.valores])];
      if (c.constante !== undefined) atual.constantes = { ...atual.constantes, [tipo]: c.constante };
    }
  }
  return [...porCampo.values()]
    .map((f) => ({ ...f, aplicavelA: [...f.aplicavelA].sort(), valoresDeclarados: f.valoresDeclarados.sort() }))
    .sort((a, b) => (a.campo < b.campo ? -1 : a.campo > b.campo ? 1 : 0));
}

/** `[[id]]`, `[[id|texto]]` e `[[id#ancora]]` viram `id`. Outros textos ficam como estão. */
export function normalizarValor(valor: unknown): string | undefined {
  if (typeof valor === 'boolean') return String(valor);
  if (typeof valor !== 'string') return undefined;
  const t = valor.trim();
  if (!t) return undefined;
  const m = /^\[\[([^\]]+)\]\]$/.exec(t);
  return m ? m[1].split('|')[0].split('#')[0].trim() || undefined : t;
}

function valoresDaEntidade(f: DefinicaoDeFaceta, e: EntidadeFacetavel, maxTamanho: number): string[] {
  const constante = f.constantes?.[e.tipo];
  const bruto = constante !== undefined ? [constante] : Array.isArray(e.data[f.campo]) ? (e.data[f.campo] as unknown[]) : [e.data[f.campo]];
  const out = new Set<string>();
  for (const v of bruto) {
    const n = normalizarValor(v);
    if (n !== undefined && n.length <= maxTamanho) out.add(n);
  }
  return [...out];
}

/** Constrói o índice valor -> ids. Entidade de tipo fora de `aplicavelA` nunca entra (Property 6). */
export function construirIndice(facetas: DefinicaoDeFaceta[], entidades: EntidadeFacetavel[], opcoes: OpcoesDoIndice = {}): IndiceDeFacetas {
  const maxDistintos = opcoes.maxDistintos ?? 200;
  const maxIds = opcoes.maxDistintosDeIds ?? 1000;
  const maxTamanho = opcoes.maxTamanhoValor ?? 48;
  const valores = new Map<string, Map<string, Set<string>>>();
  const universo = new Map<string, Set<string>>();
  const descartadas = new Map<string, string>();
  for (const f of facetas) {
    const aplicaveis = new Set(f.aplicavelA);
    const uni = new Set<string>();
    const mapa = new Map<string, Set<string>>();
    let comValor = 0;
    for (const e of entidades) {
      if (!aplicaveis.has(e.tipo)) continue;
      uni.add(e.id);
      const vs = valoresDaEntidade(f, e, maxTamanho);
      if (vs.length) comValor++;
      for (const v of vs) {
        if (!mapa.has(v)) mapa.set(v, new Set());
        mapa.get(v)!.add(e.id);
      }
    }
    universo.set(f.campo, uni);
    const fechado = base(f.tipoValor) === 'enum';
    if (mapa.size === 0) descartadas.set(f.campo, 'sem valores nos dados');
    else if (!fechado && mapa.size > (base(f.tipoValor) === 'id' ? maxIds : maxDistintos))
      descartadas.set(f.campo, `mais de ${base(f.tipoValor) === 'id' ? maxIds : maxDistintos} valores distintos`);
    else if (!fechado && comValor > 1 && mapa.size === comValor && [...mapa.values()].every((s) => s.size === 1))
      descartadas.set(f.campo, 'cada valor aparece em uma só Entidade');
    else valores.set(f.campo, mapa);
  }
  return { valores, universo, descartadas };
}
