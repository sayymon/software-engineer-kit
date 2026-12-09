// SPDX-License-Identifier: MIT
// Lógica do protótipo sem modelo: perfil, intenção por regras, busca e conferência da resposta.
export const SITE = 'https://sayymon.github.io/software-engineer-kit';
export const TIPOS_DA_INTENCAO = {
  buscar_ferramenta: ['ferramenta', 'skill'],
  buscar_tecnica: ['tecnica', 'padrao', 'guia-pratico', 'demanda'],
  buscar_estudo: ['jornada', 'competencia', 'certificacao', 'guia-pratico'],
  buscar_fluxo: ['demanda', 'guia-pratico'],
  buscar_fundamento: ['abordagem', 'estrutura-de-dados', 'algoritmo', 'padrao'],
};

export const normalizar = (s) => String(s).toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
const VAZIAS = new Set('que qual quais como para com uma uns umas dos das nos nas por mais meu minha voce recomenda recomendar estudar usar dia ferramenta ferramentas tecnica tecnicas desenvolvimento software quero preciso devo sobre isso esta estou sou tem alguma algum usar indica valem pena servem entre ajuda onde comeco vejo faco fazer reduzir conduzir tratar producao aprender'.split(' '));
const raiz = (p) => (p.length > 4 ? p.replace(/(coes|cao)$/, 'ca').replace(/(oes|ao)$/, '').replace(/s$/, '') : p);
export const palavras = (s) => (normalizar(s).match(/[a-z0-9+#]{2,}/g) ?? []).filter((p) => p.length > 2 || ['ia', 'qa', 'ci', 'cd'].includes(p)).filter((p) => !VAZIAS.has(p)).map(raiz);
// Jeitos comuns de pedir que não aparecem com essas palavras no kit.
const SINONIMOS = { nuvem: ['cloud', 'aws', 'azure'], monitorar: ['observabilidade', 'monitoramento'], monitoramento: ['observabilidade'], logs: ['observabilidade'], log: ['observabilidade'], teste: ['testes', 'testing'], testes: ['testing'], resiliencia: ['resilience', 'falha'], arquitetura: ['architect', 'architecture'] };
const expandir = (texto) => {
  const base = palavras(texto);
  const extras = (normalizar(texto).match(/[a-z]+/g) ?? []).flatMap((p) => SINONIMOS[p] ?? []).flatMap((p) => palavras(p));
  return new Map([...extras.map((t) => [t, 0.6]), ...base.map((t) => [t, 1])]);
};
const TIPO_PEDIDO = [[/certifica/, 'certificacao'], [/jornada/, 'jornada'], [/\bguia/, 'guia-pratico'], [/\bpadr[ao]/, 'padrao']];

const PAPEIS = [
  ['arquiteto', /arquitet/], ['tech_lead', /tech ?lead|lider tecnic|staff|principal/], ['sre', /\bsre\b|confiabilidade/], ['devops', /devops|plataforma|infra/],
  ['qa', /\bqa\b|teste|qualidade/], ['pm', /product|produto|\bpm\b|\bpo\b/], ['seguranca', /seguranca|appsec/], ['dados', /dados|data/],
  ['designer', /design|\bux\b/], ['suporte', /suporte|atendimento/], ['dev', /dev|program|engineer|engenheir|back|front|full/],
];
export function lerPerfil(texto, anterior = {}) {
  const t = normalizar(texto);
  const papel = PAPEIS.find(([, r]) => r.test(t))?.[0];
  const nivel = /staff|principal|senior|especialista|tech ?lead|lider|arquitet/.test(t) ? 'experiente' : /junior|estagi|comecando|iniciante|primeiro emprego/.test(t) ? 'comecando' : /pleno/.test(t) ? 'pleno' : undefined;
  return { ...anterior, ...(papel && !anterior.papel ? { papel } : {}), ...(nivel && !anterior.nivel ? { nivel } : {}) };
}

export function intencaoPorRegras(texto) {
  const t = normalizar(texto);
  if (/\bmcp\b|\b3d\b|ecossistema|esse site|este site|o site|o kit|o que voce (faz|oferece)/.test(t)) return 'sobre_o_site';
  const pede = /\?|o que usar|me conta|recomend|indica|sugere|sugest|quais|qual|como (faco|fazer|conduz)|quero (aprender|estudar|conhecer)|me (mostra|ensina)|tem (algum|alguma)/.test(t);
  if (!pede) return 'responder';
  if (/o que usar|ferrament|stack|biblioteca|framework|plataforma|produto para/.test(t)) return 'buscar_ferramenta';
  if (/certifica|curso|jornada|estudar|aprender|carreira|competencia|evoluir/.test(t)) return 'buscar_estudo';
  if (/fluxo|passo a passo|processo|incidente|\bbug\b|demanda|como conduz/.test(t)) return 'buscar_fluxo';
  if (/tecnica|padr[ao]|pratica|como (faco|fazer)/.test(t)) return 'buscar_tecnica';
  return 'fora_do_escopo';
}

/** Ordena por palavras raras; nome vale mais. Papel soma; certificação de entrada cai para quem é experiente. */
export function buscar(indice, consulta, tipos, perfil = {}, limite = 4) {
  const pedido = TIPO_PEDIDO.find(([r, t]) => tipos.includes(t) && r.test(normalizar(consulta)))?.[1];
  const termos = expandir(pedido ? normalizar(consulta).replace(/certifica\w*|jornada\w*|\bguias?\b|padr[ao]\w*/g, ' ') : consulta);
  const docs = indice
    .filter((i) => (pedido ? i.tipo === pedido : tipos.includes(i.tipo)))
    .map((i) => ({ i, campos: [[new Set(palavras(i.nome)), 3], [new Set(palavras(i.categorias)), 4], [new Set(palavras(i.usos)), 1], [new Set(palavras(i.resumo)), 1]] }));
  const peso = (d, t) => d.campos.reduce((n, [set, p]) => (set.has(t) ? Math.max(n, p) : n), 0);
  const idf = new Map([...termos.keys()].map((t) => [t, Math.log(1 + docs.length / (1 + docs.filter((d) => peso(d, t)).length))]));
  return docs
    .map((d) => {
      const { i } = d;
      let pontos = [...termos].reduce((n, [t, v]) => n + peso(d, t) * v * idf.get(t), 0);
      if (pontos > 0 && perfil.papel && i.papeis.includes(perfil.papel)) pontos += 3;
      if (perfil.nivel === 'experiente' && i.tipo === 'certificacao' && /fundament|entrada|iniciante|basico|practitioner/.test(normalizar(`${i.nivel} ${i.nome}`))) pontos = 0;
      return { i, pontos };
    })
    .filter((r) => r.pontos > 0)
    .sort((a, b) => b.pontos - a.pontos || a.i.nome.localeCompare(b.i.nome))
    .slice(0, limite)
    .map((r) => r.i);
}

/** Corta em duas frases e recusa a resposta que cita um nome do kit fora dos cartões. */
export function conferir(resposta, cartoes, indice) {
  const curta = (resposta.replace(/<think>[\s\S]*?<\/think>/g, '').trim().match(/[^.!?]+[.!?]+/g) ?? []).slice(0, 2).join('').trim();
  const permitidos = normalizar(cartoes.map((c) => `${c.nome} ${c.resumo}`).join(' | '));
  const texto = ` ${normalizar(curta)} `;
  const intruso = indice.find((i) => i.nome.length >= 5 && ['ferramenta', 'certificacao', 'skill'].includes(i.tipo) && texto.includes(` ${normalizar(i.nome)} `) && !permitidos.includes(normalizar(i.nome)));
  const eco = /diga por qual item|contexto:|pedido:/.test(texto);
  return curta && !intruso && !eco ? curta : '';
}

export const SOBRE = [
  { nome: 'Fluxos de demandas', resumo: 'O passo a passo de cada tipo de demanda, por papel.', url: '/pt-BR/flows/' },
  { nome: 'Jornadas e competências', resumo: 'Jornadas de estudo, competências, cargos e certificações.', url: '/pt-BR/journeys/' },
  { nome: 'Catálogo', resumo: 'Ferramentas, técnicas, padrões e guias, com filtros.', url: '/pt-BR/catalog/' },
  { nome: 'Visão 3D do ecossistema', resumo: 'O grafo 3D que mostra como os itens do kit se ligam.', url: '/pt-BR/ecossistema/' },
  { nome: 'Busca', resumo: 'Busca por nome em todo o kit.', url: '/pt-BR/search/' },
];
export const AVISO_MCP = 'O servidor MCP do kit ainda está em desenvolvimento e não foi publicado.';

/** Pistas que não deixam dúvida. Devolve a intenção ou nada. */
export function pistaCerta(texto) {
  const t = normalizar(texto).trim();
  if (/\bmcp\b|\b3d\b/.test(t)) return 'sobre_o_site';
  if (/^(o )?catalogo\??$|no catalogo|catalogo o que/.test(t)) return 'catalogo';
  return undefined;
}

const produto = (a, b) => a.reduce((n, v, i) => n + v * b[i], 0);
/**
 * Compara a fala com os exemplos de cada intenção (média dos 3 mais parecidos; vetores já normalizados).
 * Devolve as intenções em ordem e a folga entre a primeira e a segunda.
 */
export function ordenarIntencoes(vetor, exemplos) {
  const notas = Object.entries(exemplos)
    .map(([intencao, vetores]) => {
      const melhores = vetores.map((v) => produto(vetor, v)).sort((a, b) => b - a).slice(0, 3);
      return { intencao, nota: melhores.reduce((a, b) => a + b, 0) / melhores.length };
    })
    .sort((a, b) => b.nota - a.nota);
  return { ordem: notas.map((n) => n.intencao), folga: notas[0].nota - notas[1].nota };
}
