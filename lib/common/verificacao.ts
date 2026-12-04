// SPDX-License-Identifier: MIT
// The marker of a value nobody confirmed at its source (AGENTS.md: "Dados com fonte e data"). A price, a cost or a fact
// without source and date is shown with this marker, never guessed. The one definition of it in lib/, site/src/ and tools/
// (spec arrumacao-pos-arquitetura, Requirement 1). No Zod and no node:* here, so browser code may import it too.

export const NAO_VERIFICADO = 'não verificado' as const;
export type NaoVerificado = typeof NAO_VERIFICADO;
