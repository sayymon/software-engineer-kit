// SPDX-License-Identifier: MIT
// Entity types owned by the journeys context.
import type { Registro } from '../../common/schema';
import { CERTIFICACAO_TRANSLATABLE, COMPETENCIA_TRANSLATABLE, Certificacao, Competencia, JORNADA_TRANSLATABLE, Jornada } from './jornadas';

export * from './jornadas';

export const TIPOS_JOURNEYS = {
  certificacao: { schema: Certificacao, translatable: CERTIFICACAO_TRANSLATABLE },
  jornada: { schema: Jornada, translatable: JORNADA_TRANSLATABLE },
  competencia: { schema: Competencia, translatable: COMPETENCIA_TRANSLATABLE },
} as const satisfies Registro;
