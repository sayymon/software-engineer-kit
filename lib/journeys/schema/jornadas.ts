// SPDX-License-Identifier: MIT
// Types of the journeys context: journey, competency and certification.
import { z } from 'zod';
import { BASE_TRANSLATABLE, baseShape, httpsUrl, id, numberOrUnverified, text, wikilinks } from '../../common/schema/common';

export const Certificacao = z.strictObject({
  ...baseShape,
  tipo: z.literal('certificacao'),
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

const etapa = z.strictObject({
  id,
  titulo: text,
  descricao: z.string().optional(),
  itens: wikilinks.optional(),
});

export const Jornada = z.strictObject({
  ...baseShape,
  tipo: z.literal('jornada'),
  perfil: z.string().optional(),
  etapas: z.array(etapa).min(1),
  certificacoes: wikilinks.optional(),
  competencias: wikilinks.optional(),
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
