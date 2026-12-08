// SPDX-License-Identifier: MIT
// Role ids and selections, used by more than one context (flows, journeys and common).
/**
 * Guide id of a role from its entity id. The entity gets the `_papel` suffix when the guide id collides (lib/flows/guide/entities.ts:
 * `seguranca` becomes `seguranca_papel`). The URL, the RACI and the preferences use the guide id. It lives here, not in entities.ts,
 * because the browser imports this module and that one reads files.
 */
export const idDoGuiaDoPapel = (idDaEntidade: string): string => idDaEntidade.replace(/_papel$/, '');

/** Selection as stored and as written in the URL (`papel=dev,qa`). */
export const lerSelecao = (texto: string | undefined | null): string[] => [
  ...new Set(
    (texto ?? '')
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean),
  ),
];
