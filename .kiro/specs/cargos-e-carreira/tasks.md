# Implementation Plan

- [x] 0. Pesquisa de cargos de mercado com fontes primárias (`docs/registros/pesquisas/cargos-de-mercado.md`, 2026-12-05)
- [x] 1. Revisão da spec com o dono em 2026-12-05: D-C4 (competência esperada sem nível novo) e D-C6 (cargo como conteúdo de jornadas, no lugar de `catalogos/cargos.yaml`) aprovadas _(R2.2, R1)_
- [x] 2. Catálogo: schema `Cargo`, nível abstrato no check `nivel`, página do cargo, seção "Cargos por trilha" na área de Jornadas, os 85 cargos com níveis e escopo, testes em `tests/site/jornadas.test.ts` e `tests/schema` (o kit ainda não tem overlay `en` de conteúdo; os rótulos da página têm as duas línguas) _(R1, R2, R3, R7)_
- [x] 3. Empresas: campo `cargos` na nota de empresa, notas novas (Dropbox, Etsy, Monzo, Nubank, Kovi), mais GitLab e CircleCI que já existiam, cada uma com fonte e data. A Spotify ficou de fora porque nenhum cargo do catálogo cita a escada dela como fonte _(R4)_
- [x] 4. Carreira: `proximos` nos níveis (89 níveis com bifurcação, 154 passos; o nível seguinte no mesmo cargo fica implícito), `cargoDestino` nas seis jornadas, página de trilha em `journeys/carreira/<trilha>` (onze trilhas) com o roteiro do estágio ao topo, os papéis, as jornadas e os cargos de outras trilhas que levam a ela. A `jornada_primeiros_passos` da D21 ainda não existe; a página aponta para ela quando ela entrar _(R5)_
- [ ] 5. Seleção: tipo `etapa_de_selecao`, dez etapas com exemplos originais, ligação com cargos, níveis e empresas _(R6)_
- [ ] 6. Fechamento: `npm run validate`, `npm test`, `npm run test:browser` verdes, `relatorio:nivel` sem pendência, spec concluída _(R7)_
