// SPDX-License-Identifier: MIT
// Types of the journeys context: journey, competency and certification.
import { z } from 'zod';
import { BASE_TRANSLATABLE, baseShape, httpsUrl, id, numberOrUnverified, text, wikilink, wikilinks } from '../../common/schema/common';

export const Certificacao = z.strictObject({
  ...baseShape,
  tipo: z.literal('certificacao'),
  /** Roles the note is for (spec formacao-e-certificacoes); absent means it is for everyone. */
  papeis: wikilinks.optional(),
  emissor: z.string(),
  emissorEmpresa: z.string().optional(),
  area: z.enum(['tecnica', 'soft-skill', 'ia']),
  nivel: z.enum(['fundamental', 'associado', 'profissional', 'especialista']),
  formato: z.string().optional(),
  custoUSD: numberOrUnverified.optional(),
  validade: z.string().optional(),
  renovacao: z.string().optional(),
  preRequisitos: z.string().optional(),
  oQueComprova: z.string().optional(),
  paraQuem: z.string().optional(),
  website: httpsUrl,
  status: z.enum(['ativa', 'descontinuada', 'em transição']),
  observacoes: z.string().optional(),
  ferramentas: wikilinks.optional(),
  categorias: wikilinks.optional(),
  habilidadesRelacionadas: wikilinks.optional(),
});
export const CERTIFICACAO_TRANSLATABLE = [
  ...BASE_TRANSLATABLE,
  'formato',
  'validade',
  'renovacao',
  'preRequisitos',
  'oQueComprova',
  'paraQuem',
  'observacoes',
] as const;

/** Level of a cargo: a rung on the kit's own scale, with the scope of impact it expects (spec cargos-e-carreira, R2). */
export const NIVEIS_DE_CARGO = [
  'estagio',
  'junior',
  'pleno',
  'senior',
  'staff',
  'senior_staff',
  'principal',
  'distinguished',
  'fellow',
  'coordenacao',
  'gerencia',
  'gerencia_senior',
  'head',
  'diretoria',
  'vp',
  'c_level',
] as const;
export const ESCOPOS_DE_CARGO = ['tarefa', 'time', 'varios_times', 'area', 'organizacao', 'empresa', 'setor'] as const;
export const TRILHAS_DE_CARGO = [
  'engenharia',
  'gestao_de_engenharia',
  'qualidade',
  'dados',
  'infraestrutura',
  'seguranca',
  'produto',
  'design',
  'ia',
  'suporte',
  'agilidade',
] as const;

/** A step of a career: a cargo, optionally at one of its levels (spec cargos-e-carreira, R5). */
export const passoDeCarreira = z.strictObject({ cargo: wikilink, nivel: z.enum(NIVEIS_DE_CARGO).optional() });

const etapa = z.strictObject({
  id,
  titulo: text,
  descricao: z.string().optional(),
  itens: wikilinks.optional(),
});

export const Jornada = z.strictObject({
  ...baseShape,
  tipo: z.literal('jornada'),
  papeis: wikilinks.optional(),
  perfil: z.string().optional(),
  etapas: z.array(etapa).min(1),
  certificacoes: wikilinks.optional(),
  competencias: wikilinks.optional(),
  /** The cargo (and level) this journey prepares for; the cargo page lists the journeys that lead to it (R5.2). */
  cargoDestino: passoDeCarreira.optional(),
});
export const JORNADA_TRANSLATABLE = [...BASE_TRANSLATABLE, 'perfil', 'etapas'] as const;

export const Competencia = z.strictObject({
  ...baseShape,
  tipo: z.literal('competencia'),
  area: z.string(),
  niveis: z
    .array(z.strictObject({ nivel: z.enum(['fundamental', 'intermediario', 'avancado']), descricao: text, evidencias: z.array(text).optional() }))
    .min(1)
    .optional(),
  /** Half-life layer of the competency map (fundamentos, distribuida, ia, soft skills). */
  meiaVida: z.string().optional(),
  estudo: z.string().optional(),
  itens: z.array(z.strictObject({ nome: text, detalhe: z.string().optional() })).optional(),
  habilidades: wikilinks.optional(),
  certificacoes: wikilinks.optional(),
});
export const COMPETENCIA_TRANSLATABLE = [...BASE_TRANSLATABLE, 'area', 'niveis', 'meiaVida', 'estudo', 'itens'] as const;

const referencia = z.strictObject({ titulo: text, url: httpsUrl, acesso: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) });

const nivelDoCargo = z.strictObject({
  nivel: z.enum(NIVEIS_DE_CARGO),
  escopo: z.enum(ESCOPOS_DE_CARGO),
  descricao: text,
  /** Roles this level adds to the roles of the cargo (for example, a senior engineer also acts as tech lead). */
  papeis: wikilinks.optional(),
  /** Competency level of the kit this rung asks for; above `avancado` the scope makes the difference (D-C4). */
  competenciaEsperada: z.enum(['fundamental', 'intermediario', 'avancado']).optional(),
  /** Career steps out of this level into another cargo (the next level of the same cargo is implicit), R5.1. */
  proximos: z.array(passoDeCarreira).min(1).optional(),
  /** Hiring steps this level adds to the usual steps of the cargo (for example, system design from senior on), R6.2. */
  selecao: wikilinks.min(1).optional(),
});

/** A market job title with its levels and the roles it plays; never part of a RACI (spec cargos-e-carreira). */
export const Cargo = z.strictObject({
  ...baseShape,
  tipo: z.literal('cargo'),
  trilha: z.enum(TRILHAS_DE_CARGO),
  /** Names used in job ads: the English term and the synonyms of the official occupation code. */
  nomesDeMercado: z.array(text).min(1),
  /** Codes of the Brazilian occupation classification (CBO), when there is one. */
  cbo: z.array(z.string().regex(/^\d{4}-\d{2}$/, 'CBO code like 2124-05')).optional(),
  papeis: wikilinks.min(1),
  niveis: z.array(nivelDoCargo).min(1),
  /** Usual hiring steps of the cargo (R6.2). */
  selecao: wikilinks.min(1).optional(),
  verificacao: z.enum(['verificado', 'nao_verificado']),
  /** Primary sources of the title and its levels (a public career ladder, a framework, the CBO files). */
  referencias: z.array(referencia).optional(),
});
export const CARGO_TRANSLATABLE = [...BASE_TRANSLATABLE, 'niveis'] as const;

export const MODALIDADES_DE_SELECAO = ['conversa', 'exercicio_ao_vivo', 'exercicio_assincrono', 'apresentacao'] as const;

/**
 * A hiring step format (spec cargos-e-carreira, R6): what it assesses, how to prepare and original, tool-agnostic examples.
 * Abstract: companies that use it point here from their own note (`processoSeletivo`), with the source and the date.
 */
export const EtapaDeSelecao = z.strictObject({
  ...baseShape,
  tipo: z.literal('etapa_de_selecao'),
  modalidade: z.enum(MODALIDADES_DE_SELECAO),
  formato: text,
  /** Usual length as the sources describe it; "não verificado" when no primary source gives it. */
  duracaoUsual: text,
  oQueAvalia: z.array(text).min(1),
  comoSePreparar: z.array(text).min(1),
  exemplos: z.array(z.strictObject({ tipo: z.enum(['pergunta', 'exercicio']), enunciado: text, oQueObservar: text.optional() })).min(1),
  armadilhas: z.array(text).optional(),
  verificacao: z.enum(['verificado', 'nao_verificado']),
  referencias: z.array(referencia).optional(),
});
export const ETAPA_DE_SELECAO_TRANSLATABLE = [
  ...BASE_TRANSLATABLE,
  'formato',
  'duracaoUsual',
  'oQueAvalia',
  'comoSePreparar',
  'exemplos',
  'armadilhas',
] as const;
