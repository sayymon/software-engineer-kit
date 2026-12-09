// SPDX-License-Identifier: MIT
// Entende a fala dentro da conversa: assunto, tipo pedido, preocupação de carreira e o que veio antes.
import { normalizar, palavras } from './guia.mjs';

/** Tipos que a pessoa pode pedir pelo nome. */
const TIPOS = [
  [/ferramenta/, ['ferramenta'], 'Ferramentas'],
  [/\bguias?\b|como (posso )?(trabalhar|usar|aplicar|comecar)/, ['guia-pratico'], 'Guias práticos'],
  [/design ?patt?erns?|\bgof\b|padr(ao|oes)/, ['padrao'], 'Padrões'],
  [/certifica/, ['certificacao'], 'Certificações'],
  [/jornada|trilha/, ['jornada'], 'Jornadas'],
  [/tecnica|boas praticas/, ['tecnica'], 'Técnicas'],
  [/algoritmo/, ['algoritmo'], 'Algoritmos'],
  [/estruturas? de dados/, ['estrutura-de-dados'], 'Estruturas de dados'],
  [/fundamento|\bbase\b|basico/, ['abordagem', 'padrao', 'estrutura-de-dados', 'algoritmo'], 'Fundamentos'],
  [/\bskills?\b/, ['skill'], 'Skills'],
];

/** Assuntos: como a pessoa fala, e as categorias ou palavras do kit que correspondem. */
const ASSUNTOS = [
  { id: 'gof', nome: 'padrões GoF', fala: /\bgof\b|gang of four|design ?patt?erns?|padr(ao|oes) de projeto/, grupo: 'gof' },
  { id: 'ia', nome: 'IA', fala: /\bia\b|inteligencia artificial|\bllm|\bagentes?\b|\bai\b|copilot/, categorias: ['agente codigo', 'ide ia', 'framework agentes', 'orquestracao llm', 'rag categoria', 'evals observabilidade', 'modelo fundacional'], termos: /\bia\b|\bllm|agente|prompt|modelo de ia/ },
  { id: 'observabilidade', nome: 'observabilidade', fala: /observabilidade|monitor|\blogs?\b/, categorias: ['observabilidade apm', 'logs estruturados'], termos: /observabilidade|monitora/ },
  { id: 'testes', nome: 'testes', fala: /\btestes?\b|\bqa\b/, categorias: ['frameworks testes', 'testes qa'], termos: /\bteste/ },
  { id: 'seguranca', nome: 'segurança', fala: /seguranca|vulnerab|appsec/, categorias: ['seguranca codigo', 'seguranca nuvem'], termos: /seguranca|vulnerab/ },
  { id: 'nuvem', nome: 'nuvem', fala: /\bnuvem\b|\bcloud\b|\baws\b|azure|\bgcp\b/, categorias: ['containers orquestracao', 'infraestrutura como codigo'], termos: /nuvem|cloud|\baws\b|azure/ },
  { id: 'arquitetura', nome: 'arquitetura', fala: /arquitetura|system design/, categorias: ['system design arquitetura'], termos: /arquitet|architect/ },
  { id: 'distribuidos', nome: 'sistemas distribuídos', fala: /distribuid|resiliencia|microsservic|microservic/, categorias: ['mensageria streaming', 'malha de servicos'], termos: /distribuid|resilien|falha/ },
  { id: 'dados', nome: 'bancos de dados', fala: /banco de dados|\bsql\b/, categorias: ['warehouse lakehouse', 'chave valor cache', 'vector store', 'orm acesso dados'], termos: /banco de dados/ },
  { id: 'cicd', nome: 'CI e CD', fala: /\bci\b|\bcd\b|pipeline|deploy|entrega continua/, categorias: ['ci cd deploy'], termos: /deploy|pipeline|entrega continua/ },
];

export const assuntoPorId = (id) => ASSUNTOS.find((a) => a.id === id);

export function interpretar(texto, contexto = {}) {
  const t = normalizar(texto);
  const tipos = TIPOS.filter(([r]) => r.test(t));
  const assunto = ASSUNTOS.find((a) => a.fala.test(t))?.id;
  const carreira = /demit|relevante|perder (o |meu )?emprego|substitu|mercado de trabalho|ficar para tras/.test(t);
  const novidade = /de novo|novidade|recente|ultimas/.test(t);
  // "Tem de IA?" continua o tipo anterior; "e ferramentas?" continua o assunto anterior.
  const curta = t.split(/\s+/).length <= 5;
  const pedido = tipos.length ? tipos.flatMap(([, ids]) => ids) : assunto && curta ? (contexto.tipos ?? []) : [];
  const tema = assunto ?? (tipos.length && curta ? contexto.assunto : undefined);
  return { tipos: [...new Set(pedido)], rotulos: tipos.map(([, , nome]) => nome), assunto: tema, carreira, novidade };
}

/** Itens do kit para os tipos e o assunto, os mais referenciados primeiro. */
export function listar(indice, { tipos, assunto }, perfil = {}) {
  const a = assuntoPorId(assunto);
  const pontos = (i) => {
    if (!a) return 1;
    if (a.grupo) return i.grupos.includes(a.grupo) ? 1 : 0;
    const categorias = new Set(palavras(i.categorias));
    const naCategoria = a.categorias.some((c) => palavras(c).every((p) => categorias.has(p)));
    if (a.termos.test(normalizar(i.nome))) return naCategoria ? 4 : 3;
    if (naCategoria) return 2;
    return a.termos.test(normalizar(i.resumo)) ? 1 : 0;
  };
  return indice
    .filter((i) => tipos.includes(i.tipo))
    .filter((i) => !(perfil.nivel === 'experiente' && i.tipo === 'certificacao' && /practitioner|fundamental/.test(normalizar(`${i.nivel} ${i.nome}`))))
    .map((i) => ({ i, n: pontos(i) }))
    .filter((r) => r.n > 0)
    .sort((x, y) => y.n - x.n || y.i.ref - x.i.ref || x.i.nome.localeCompare(y.i.nome))
    .map((r) => r.i);
}
