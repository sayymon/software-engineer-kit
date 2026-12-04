# Requirements: arquitetura e organização do projeto

## Objetivo

Deixar a organização do repositório clara para quem chega (pessoa ou agente): pastas por domínio, componentes reutilizáveis visíveis, documentação atual e classificada, specs e backlog refletindo o que já foi entregue, e regras de arquitetura checadas pela máquina em vez da disciplina.

Estado: concluída em 2026-12-04 (fases 1 a 5, PRs #92 a #131). Aprovada em 2026-12-01 com as quatro decisões do dono.

## Diagnóstico (2026-12-01, `main` em `423cf9c`, v2.2.0)

Estrutura e dependências:
- A direção das dependências está certa hoje: `lib/` não importa `site/` nem `tools/`, e `tools/` não importa `site/`. Nada garante isso: não há linter nem regra de dependências, e o CI não roda `tsc` (DT-04, com erros de tipo reais).
- `lib/` mistura o domínio do conteúdo com lógica só do site. Uso medido por camada:

  | Módulo de `lib/` | site | tools | outros de lib |
  |---|---|---|---|
  | `content`, `schema`, `guide`, `wikilinks` | sim | sim | sim |
  | `ids`, `terms` | não | sim | não |
  | `flow-graph`, `flow-mermaid` | sim | não | sim |
  | `decisor` | sim | sim | não |
  | `home`, `ecossistema`, `facets`, `flows` | sim | **não** | **não** |

- `site/src/` é dividido em parte por tipo técnico (`components/`, `styles/`, `render/`, `scripts/`) e em parte por área (`flow-app/`, `catalog-app/`, `home/`, `som/`, `nota/`). A lógica de uma área fica espalhada: o Catálogo vive em `catalog-app/`, `render/catalog-api.ts`, `lib/facets/`, `components/CatalogIsland.astro` e `styles/catalog.css`.
- Os imports de `lib` usam dois estilos: `@lib/...` e `../../lib/...` (todo o `flow-app/`).
- Os nomes de pasta misturam idiomas (`flow-app`, `catalog-app`, `render` ao lado de `fluxos`, `som`, `nota`, `palco`) sem regra escrita.
- Arquivos grandes: `catalog-app/island.ts` (928 linhas), `lib/flow-mermaid/index.ts` (766), `render/entity.ts` (687), `ecossistema/main.ts` (637).

Segurança do HTML:
- `site/src/render/*.ts` monta HTML concatenando strings e chamando `esc()` valor a valor. O alerta CodeQL `js/incomplete-multi-character-sanitization` do PR #25 saiu desse padrão: um valor entrou no HTML sem escape.

Documentação:
- `docs/arquitetura/visao-geral.md` está desatualizado: fala em "15 arquivos YAML do guia" (hoje `comum.yaml` + `catalogos/`), em 7 checks (são 14), omite `lib/home`, `ecossistema`, `facets`, `flows`, `decisor` e `routes`, trata a "Wave B" como futura e não cita Playwright, áreas de teste nem o release por tag.
- Há um único ADR (0001). Decisões estruturais sem registro: Astro com ilhas, pipeline de Markdown próprio, Mermaid vendorizado, Ecossistema 3D, API estática como contrato, testes por área, release por tag, rádio sem cookies.
- `docs/` é plana e mistura produto (`prd`, `use-cases`, `site-map`), referência (`content-contract`, `i18n`, `domain-model`), operação (`publishing`, `governance`, `guide-browser-tests`) e registros (`reviews/`, `spike-fluxos/`, `backlog/`, `dividas-tecnicas`). Quatro documentos estão em inglês (`architecture`, `i18n`, `publishing`, `pages`), os demais em português.

Specs e backlog (tarefas abertas que já existem no código):

| Spec | Tarefas marcadas | Evidência de entrega na `main` |
|---|---|---|
| `rbac` | 0/9 | `fundamentals/patterns/rbac.md`, `tec_rbac` no catálogo e em `seguranca.yaml` |
| `expandir-catalogo-ferramentas` | 0/28 | `maven`, `pino`, categoria `logs_estruturados` |
| `security-context-catalog` | 0/25 | notas OWASP Top 10 (web, API, mobile, LLM) |
| `seguranca-ofensiva-e-confiavel` | 8/27 | `nmap`, `metasploit`, `sqlmap`, `ghidra`, categorias `seguranca_ofensiva` e `osint_recon` |
| `experiencia-fluxos-catalogo` | 67/100 | `api/catalog.json`, `api/facets.json`, ilha do Catálogo, golden `feature.geral.mmd` |
| `experiencia-ecossistema-3d` | 17/25 | shards `api/ecossistema/detalhe` |
| `experiencia-home-imersiva` | 11/17 | Palco da home |
| `certificacoes-jornadas-competencias` | 0/13 | nada: sem `competencia_seguranca`, sem `jornadasRelacionadas` |
| `revisao-editorial-agnostica` | 5/12 | ativa (PRs #21 a #23) |

| Item de `docs/backlog/` | Estado |
|---|---|
| `3-12-decisor-pesos-e-criterios-no-html` | parte feita (`matriz.json` saiu, o Decisor lê o guia); falta a revisão dos pesos e a decisão sobre o HTML |
| `fase-4-conteudo-celulas-e-playbooks` | não medido; trabalho de conteúdo |
| `fase-7-readme-do-guia` | não feito (`docs/guia-de-engenharia.md` não existe) |
| `fases-6-4-a-6-6-rascunho-post-linkedin` | conteúdo pessoal do autor, fora do repositório de engenharia |

## Requisitos

### 1. Specs e backlog refletem o estado real
- THE cada spec SHALL declarar um estado na linha `Estado:` do `requirements.md`: `ativa`, `rascunho`, `pausada`, `concluída`, `superada` (aponta para a que a substitui) ou `abandonada` (com o motivo).
- THE tarefas já entregues SHALL ficar marcadas `[x]` com a evidência (commit, PR ou arquivo). Tarefas que não fazem mais sentido SHALL ficar riscadas com o motivo, sem apagar o histórico.
- THE repositório SHALL ter um índice das specs (`.kiro/specs/README.md`) gerado a partir das specs, com estado e progresso, e o `validate` SHALL falhar quando o índice estiver desatualizado.
- THE `docs/backlog/` SHALL deixar de existir: cada item vira tarefa de uma spec, spec nova em rascunho, documento de `docs/` ou sai do repositório, com a decisão registrada no índice.

### 2. Regras de arquitetura checadas
- THE `npm run validate` (e o CI) SHALL rodar `tsc --noEmit` no site, em `lib/` e em `tools/` sem erros (paga a DT-04).
- THE repositório SHALL ter um linter com formatação e regras de import, rodando no CI.
- THE regras de dependência SHALL ser checadas por ferramenta e falhar o CI quando violadas:
  - `lib/` não importa `site/` nem `tools/`;
  - código que roda no navegador não importa `node:*`;
  - uma área do site só importa de outra área pela API pública dela (`index.ts`);
  - imports de `lib` usam `@lib/`, nunca caminho relativo.
- THE check `ids-lock` SHALL falhar quando uma entidade (nota do kit ou entidade derivada do guia) não estiver em `content/ids.lock.json`, e um comando SHALL acrescentar os ids que faltam. Apelidos (`guia_ids`) não entram. Hoje o lock só impede remoção (decisão do dono em 2026-12-01).
- THE `npm run preview` e o `npm run smoke` SHALL funcionar em sequência na mesma worktree sem processo sobrando (paga a DT-02 e a DT-03).

### 3. HTML seguro por padrão
- THE renderizadores SHALL montar HTML com um template que escapa todo valor por padrão. Conteúdo já confiável (saída do renderizador de Markdown, SVG do Mermaid com `securityLevel: strict`) SHALL passar só por uma marcação explícita (`raw`), com comentário dizendo a origem.
- THE nenhum arquivo de `site/src/render/` SHALL concatenar HTML com valor sem escape; um teste SHALL falhar se encontrar `esc(` fora do módulo do template depois da migração.
- THE HTML gerado SHALL continuar igual: o build antes e depois da migração produz as mesmas páginas, salvo diferenças de escape revisadas uma a uma.

### 4. Pastas por domínio e componentes reutilizáveis visíveis
- THE `lib/` SHALL guardar só o domínio usado por mais de uma camada (conteúdo, schema, guia, ids, termos, wikilinks, decisor, modelo e geradores do fluxo).
- THE `site/src/` SHALL organizar o código por área (home, fluxos, catálogo, ecossistema, jornadas, nota, som, busca), cada área com seus componentes, ilha, renderizadores, estilos e lógica pura, e uma API pública em `index.ts`.
- THE peças usadas por mais de uma área (cabeçalho, rodapé, palco de fundo, diagrama, lista com busca, template de HTML, i18n, tokens e estilos de base) SHALL ficar em uma pasta de compartilhados.
- THE repositório SHALL ter um mapa de componentes (`docs/arquitetura/componentes.md`) com cada módulo de `lib/`, cada área e cada componente compartilhado: responsabilidade, API pública, quem usa e onde estão os testes. Um teste SHALL falhar quando uma área ou módulo novo não estiver no mapa.
- THE nomes de pasta SHALL seguir uma regra escrita em `docs/arquitetura/modelo-de-dominio.md`: termo do domínio em português (como `fluxos`, `catalogo`, `palco`), termo técnico genérico em inglês (como `render`, `i18n`, `styles`, `components`, `client`, `shared`).
- A regra vale para o código. As pastas de `docs/` seguem o idioma da documentação.
- THE arquivos acima de 500 linhas SHALL ser divididos por responsabilidade; o renderizador de entidade SHALL ter um módulo por grupo de tipo (estratégia por tipo) no lugar do `SPEC` único.
- THE mudança de pastas SHALL preservar o histórico (`git mv`), as rotas e o HTML publicado.

### 5. Documentação atual e classificada
- THE `docs/` SHALL ser organizada por finalidade: `produto/`, `arquitetura/` (visão geral C4, `adr/`, contratos, mapa de componentes), `operacao/` (publicação, governança, testes, guia de engenharia) e `registros/` (reviews, spikes, dívidas técnicas).
- THE documentos SHALL manter o idioma atual (decisão do dono 3). Documento novo nasce em português.
- THE visão geral de arquitetura SHALL descrever o estado atual: camadas, áreas, checks, testes por área, release por tag e diagramas C4.
- THE decisões estruturais já tomadas SHALL ter ADR curto (contexto, decisão, consequências): Astro com ilhas, pipeline de Markdown próprio, Mermaid vendorizado, API estática como contrato, testes por área, release por tag, pastas por domínio (esta spec) e estratégia de i18n.
- THE guia de engenharia SHALL ter o documento de uso e edição previsto em `fase-7-readme-do-guia`.
- THE links internos de `AGENTS.md`, dos READMEs, das specs e dos steering SHALL continuar resolvendo depois da mudança, checados por teste.

### 6. Contrato da API estática
- THE cada endpoint de `/{locale}/api/*.json` SHALL ter um JSON Schema versionado, e o smoke SHALL validar a saída do build contra ele. Mudança que quebra o contrato SHALL exigir nova versão do schema.

### 7. Regras comuns
- THE cada fase SHALL entrar em um PR próprio, com a suíte completa e o smoke verdes, sem mudar o que a pessoa vê no site (salvo o que a fase diz).
- THE mudança de pastas (Requisito 4) SHALL acontecer quando não houver branch de feature aberta, ou depois de avisar, para não criar conflitos de movimentação.
- THE testes novos SHALL entrar numa área `arquitetura` em `tests/areas.ts`.

## Fora do escopo
- Traduzir o conteúdo para `en`. A estratégia de i18n vira ADR (Requisito 5); a tradução, se houver, é outra spec.
- Executar o conteúdo das specs reclassificadas como ativas (por exemplo, `certificacoes-jornadas-competencias`).
- Mudar o visual do site.

## Decisões do dono
1. (2026-12-01) Termo técnico genérico em inglês, termo do domínio em português. As pastas de domínio com nome em inglês mudam (`flow-app` vira `fluxos`, `catalog-app` vira `catalogo`, `jornadas-app` vira `jornadas`). A migração de pastas e nomes para inglês fica para a spec de internacionalização, feita com o dono participando da escolha dos termos (registrado no ADR 0009).
2. (2026-12-01) O rascunho do post sai do backlog e vai para uma spec em rascunho, `monetizacao-e-divulgacao`, pausada, junto com links patrocinados, SEO e anúncios. A divulgação só começa depois do sistema de links e patrocínio.
3. (2026-12-01) Os documentos em inglês (`architecture`, `content-contract`, `i18n`, `publishing`, `pages` e a parte inglesa de `governance`) continuam em inglês por enquanto. A tradução entra na spec de internacionalização. `docs/` aceita os dois idiomas até lá.
4. (2026-12-01) Linter: Biome. O `tsc` no `validate` cobre os tipos e o `dependency-cruiser` cobre as fronteiras; se faltar uma regra que usa tipo, entra só o `typescript-eslint` para ela. O conceito foi registrado em `fundamentals/code-quality/analise_estatica_e_formatacao.md`.
