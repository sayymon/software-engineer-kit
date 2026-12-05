# Implementation Plan

- [x] 0. Pesquisa de cargos de mercado com fontes primárias (`docs/registros/pesquisas/cargos-de-mercado.md`, 2026-12-05)
- [x] 1. Revisão da spec com o dono em 2026-12-05: D-C4 (competência esperada sem nível novo) e D-C6 (cargo como conteúdo de jornadas, no lugar de `catalogos/cargos.yaml`) aprovadas _(R2.2, R1)_
- [ ] 2. Catálogo: schema `Cargo`, check de referências e de nível agnóstico, página do cargo, overlay `en`, os 85 cargos com níveis e escopo, testes na área `journeys` _(R1, R2, R3, R7)_
- [ ] 3. Empresas: campo `cargos` na nota de empresa, notas novas (Dropbox, Etsy, Monzo, CircleCI, Spotify, Nubank, Kovi) e GitLab, cada uma com fonte e data _(R4)_
- [ ] 4. Carreira: `proximos` nos níveis, `cargo_destino` nas jornadas, página de trilha com o roteiro do estágio ao topo _(R5)_
- [ ] 5. Seleção: tipo `etapa_de_selecao`, dez etapas com exemplos originais, ligação com cargos, níveis e empresas _(R6)_
- [ ] 6. Fechamento: `npm run validate`, `npm test`, `npm run test:browser` verdes, `relatorio:nivel` sem pendência, spec concluída _(R7)_
