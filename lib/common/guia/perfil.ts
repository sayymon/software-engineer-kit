// SPDX-License-Identifier: MIT
// Profile read from free text, with the vocabulary of the kit (the same of mcp/src/profile.ts): role ids of the guide and
// level ids of the positions. The server only accepts a level together with a position; the position is chosen, never guessed.
import { normalizar } from './texto';

export interface Perfil {
  role?: string;
  position?: string;
  level?: string;
}

const PAPEIS: ReadonlyArray<readonly [string, RegExp]> = [
  ['arquiteto', /arquitet/],
  ['tech_lead', /tech ?lead|lider tecnic/],
  ['sre', /\bsre\b|confiabilidade/],
  ['devops', /devops|plataforma|infraestrutura/],
  ['qa', /\bqa\b|\bteste|qualidade/],
  ['pm', /product manager|\bpm\b|\bpo\b/],
  ['seguranca', /seguranca|appsec/],
  ['engenheiro_de_dados', /engenhei\w+ de dados|data engineer/],
  ['engenheiro_de_ia', /engenhei\w+ de ia|ai engineer/],
  ['designer', /designer|\bux\b/],
  ['suporte', /suporte|atendimento/],
  ['dev', /\bdev|programad|developer|engineer|engenheir|back.?end|front.?end|full.?stack/],
];
const NIVEIS: ReadonlyArray<readonly [string, RegExp]> = [
  ['senior_staff', /senior staff/],
  ['staff', /\bstaff\b/],
  ['principal', /\bprincipal engineer|engenhei\w+ principal/],
  ['senior', /\bsenior\b|\bsr\b/],
  ['pleno', /\bpleno\b/],
  ['junior', /\bjunior\b|\bjr\b|comecando|iniciante|primeiro emprego/],
  ['estagio', /estagi/],
];

/** Only a sentence in which people describe themselves changes the profile; what was already known stays. */
export function lerPerfil(texto: string, anterior: Perfil = {}): Perfil {
  const t = normalizar(texto);
  if (!/\b(sou|atuo como|trabalho como|estou como)\b/.test(t)) return anterior;
  const role = anterior.role ?? PAPEIS.find(([, r]) => r.test(t))?.[0];
  const level = anterior.level ?? NIVEIS.find(([, r]) => r.test(t))?.[0];
  return { ...anterior, ...(role ? { role } : {}), ...(level ? { level } : {}) };
}

export const experiente = (p: Perfil): boolean => ['senior', 'staff', 'senior_staff', 'principal', 'distinguished', 'fellow'].includes(p.level ?? '');
