// SPDX-License-Identifier: MIT
// Approach: conceptual note of fundamentals, also derived from the guide YAML.
import { z } from 'zod';
import { conceitual } from '../../common/schema/conceitual';

export const Abordagem = z.strictObject({ ...conceitual, tipo: z.literal('abordagem') });
