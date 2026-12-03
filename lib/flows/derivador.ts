// SPDX-License-Identifier: MIT
// Derivador of the flows context: turns the guide YAML (content/guide) into kit entities.
// The content loader in lib/common does not know the guide; lib/kit passes this derivador to it.
import type { Derivador } from '../common/content';
import { ANCHOR_TIPOS, deriveGuideEntities, guideDir, hasGuide, loadGuideFiles } from '../guide';

export const derivadorDoGuia: Derivador = {
  derivar(contentRoot, existentes) {
    const dir = guideDir(contentRoot);
    if (!hasGuide(dir)) return { entities: [], problems: [] };
    try {
      const derived = deriveGuideEntities(loadGuideFiles(dir), existentes, contentRoot);
      return {
        problems: derived.problems.map((message) => ({ file: dir, message })),
        entities: derived.entities.map((d) => ({
          id: d.id,
          tipo: d.tipo,
          relPath: d.relPath,
          file: d.file,
          data: d.data,
          ...((ANCHOR_TIPOS as readonly string[]).includes(d.tipo) ? { anchor: true } : {}),
        })),
      };
    } catch (error) {
      return { entities: [], problems: [{ file: dir, message: `cannot load the guide: ${(error as Error).message}` }] };
    }
  },
};
