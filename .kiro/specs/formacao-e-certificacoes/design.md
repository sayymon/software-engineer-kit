# Design: formação e certificações

Rascunho; fecha depois das decisões do dono.

- Contexto `journeys` (`lib/journeys/schema/jornadas.ts`): `papeis` opcional em `Certificacao` e `Jornada`; tipo novo `formacao` (`nivel`, `instituicao`, `pais`, `modalidade`, `idioma`, `website`, `status`, `papeis`).
- Instituições: reusar o tipo de empresa que o catálogo já tem quando servir; avaliar um tipo próprio de instituição de ensino.
- Conteúdo agnóstico: nomes de instituição só em notas concretas (`.kiro/steering/conteudo-agnostico.md`).
- Site: listagens nas Jornadas com filtro por tipo, país, modalidade e papel; cartões em "O que estudar".
- Checks no `validate`: página oficial e data de verificação obrigatórias.
