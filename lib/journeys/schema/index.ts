// SPDX-License-Identifier: MIT
// Entity types owned by the journeys context.
import type { Registro } from '../../common/schema';
import {
  CARGO_TRANSLATABLE,
  CERTIFICACAO_TRANSLATABLE,
  COMPETENCIA_TRANSLATABLE,
  Cargo,
  Certificacao,
  Competencia,
  JORNADA_TRANSLATABLE,
  Jornada,
} from './jornadas';

export * from './jornadas';

export const TIPOS_JOURNEYS = {
  certificacao: { schema: Certificacao, translatable: CERTIFICACAO_TRANSLATABLE },
  jornada: { schema: Jornada, translatable: JORNADA_TRANSLATABLE },
  competencia: { schema: Competencia, translatable: COMPETENCIA_TRANSLATABLE },
  cargo: { schema: Cargo, translatable: CARGO_TRANSLATABLE },
} as const satisfies Registro;
