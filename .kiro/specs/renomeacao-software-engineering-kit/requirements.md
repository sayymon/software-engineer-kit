# Requirements: renomeação para Software Engineering Kit

## Objetivo

Trocar o nome do produto para "Software Engineering Kit" (decisões D2 e D22 de `docs/registros/decisoes-do-dono-2026-12-05.md`) em duas etapas, sem quebrar links, testes nem a publicação. A etapa 1 muda só o nome de exibição. A etapa 2 muda repositório e URL do site juntos, depois que existir domínio próprio.

Estado: concluída em 2026-12-10 (PRs #248 a #253, releases `v2.7.0` e `v2.7.1`, `sek-mcp` no npm). Ativa desde 2026-12-09, quando o dono mandou seguir as etapas 1 e 2 e renomear o repositório no mesmo dia, para publicar o sek-mcp em seguida.

## Diagnóstico (2026-12-05, `git grep` sem distinção de caixa em arquivos de texto rastreados)

O nome atual aparece em três grafias: `software-engineer-kit` (identificador técnico e nome de exibição em minúsculas), "Software Engineer Kit" (exibição) e "Software Engineering Kit" (já adotada em `.kiro/steering/product.md` e `docs/produto/prd.md`).

### Inventário por categoria

| Categoria | Arquivos e contagem | Tipo |
|---|---|---|
| `content/` | 0 ocorrências do nome em `content/pt-BR`, `content/en`, `content/guide` e `content/ids.lock.json` | nada a mudar |
| `site/` | `site/src/common/i18n/pt-BR.json` e `en.json`: `site.title` e `eco.eyebrow` ("Software Engineer Kit", 2 por arquivo). Usados por `Header.astro` (marca e hero), `Footer.astro` e `<title>` | exibição |
| `site/` | `site/src/flows/client/perspectiva.ts`: chave de localStorage `software-engineer-kit:flow:perspectiva` (espelhada em `tests/browser/perspectiva.spec.ts`); comentário em `mermaid-loader.ts` | identificador técnico |
| `site/` | `site/astro.config.mjs` linha 9: padrão de `SITE_URL` com `sayymon.github.io/software-engineer-kit`; linha 8 lê `SITE_BASE` | identificador técnico (URL) |
| `lib/` | `lib/common/routes/index.ts`: `DEFAULT_SITE_URL` | identificador técnico (URL) |
| `schema/` | `schema/flows.schema.json` (`$id`) e `schema/api/flow.v1.json` (4 `$ref`) apontam para a URL publicada do esquema | identificador técnico (URL estável, contrato) |
| `.github/` | `workflows/pr.yml` (3 ocorrências) e `workflows/release.yml` (3): `SITE_BASE` e `SITE_URL` fixos no YAML; `ISSUE_TEMPLATE/config.yml` (URL de advisories); `CODEOWNERS` e guard do workflow usam o dono `sayymon` | identificador técnico |
| `package.json` | `name: software-engineer-kit` (e `package-lock.json`, 2 ocorrências). Não há `repository`, `homepage` nem `bugs` | identificador técnico |
| `tools/` | `tools/github/apply-settings.sh` (`REPO=`), `tools/precos/licencas.ts` (user-agent) | identificador técnico |
| `tests/` | `tests/browser/ecossistema.spec.ts` (2) e `listagens.spec.ts` (1) esperam o texto "Software Engineer Kit"; `tests/governance/required-checks.test.ts` espera `repos/sayymon/software-engineer-kit/rulesets` | exibição (browser) e técnico (governança) |
| Raiz | `README.md`, `README.pt-BR.md` (título e atribuição sugerida), `README.en.md`, `AGENTS.md` (abertura), `SECURITY.md` e `CODE_OF_CONDUCT*.md` (URL de advisories), `REUSE.toml` (`SPDX-PackageName` e download) | exibição (título, atribuição, AGENTS) e técnico (URLs, SPDX) |
| `docs/` | `arquitetura/visao-geral.md` (diagramas C4, 4), `produto/casos-de-uso.md` (1), `operacao/github-pages.md` (URL e `SITE_BASE`); `produto/prd.md` já usa o novo nome | exibição e técnico |
| `.kiro/` | `steering/product.md` já usa o novo nome; `.kiro/agents/*.json` (13 prompts "no software-engineer-kit"); specs `experiencia-fluxos-catalogo`, `experiencia-home-imersiva`, `experiencia-por-papel` (4 menções); `.claude/agents`, `.opencode/agents` e `.agents/roles` repetem o prompt (13 cada) | exibição (gerado de `.agents/roles/*.md` por `npm run agents:sync`) |

| `mcp/` e o que o servidor MCP usa (acrescentado em 2026-12-09, depois da spec `servidor-mcp`) | `mcp/src/network.ts` (`REPO`: a lista fechada de endereços do servidor), `mcp/src/suggest.ts` (`REPO_URL` do link de issue), `mcp/src/star-hint.ts` (texto do convite de estrela), `mcp/package.json` (`repository.url` e `homepage`), `tools/mcp/index.ts` e `local.ts` (`site` e `repo` dos assets), `site/src/pages/llms.txt.ts` (`site` e `repo`), `release.yml` (`SITE_URL` do passo dos assets), `docs/operacao/publicacao.md` (campo repositório do trusted publisher) e os testes `tests/mcp/seguranca`, `stdio` e `suggest` | identificador técnico |

Totais aproximados: 19 ocorrências em `.kiro`, 13 em cada espelho de agente, 11 em `docs`, 7 em `site`, 7 em `.github`, 5 em `tests`, 5 em `schema`, 2 em `tools`, 1 em `lib`, 9 arquivos na raiz.

### Riscos levantados

- `config/public-terms.txt` bloqueia caminhos pessoais, e-mails e nomes de bases pessoais; não bloqueia o nome do produto. O texto novo deve passar no check `public-terms` (sem caminho local, sem e-mail). O check `estilo` proíbe travessões e emojis em `content/`.
- `tests/guide/expected/` não contém o nome nem a URL (nenhuma ocorrência), então `npm run guide:expected` não muda por causa do nome. Deve continuar sem diff depois das duas etapas.
- A URL estável das notas é `<SITE_URL>/<locale>/<caminho>/` (`lib/common/routes/index.ts`, `urlFor`). Ela muda na etapa 2 por inteiro, junto com o `$id` do esquema.
- GitHub Pages de projeto não é redirecionado quando o repositório é renomeado (ver design, runbook).
- A chave de localStorage mudaria a preferência de perspectiva de quem já usa o site; por isso é identificador técnico, fora da etapa 1.

## Requisitos

### Etapa 1: nome de exibição

1. THE nome de exibição do produto SHALL ser "Software Engineering Kit" em `site.title` e `eco.eyebrow` (pt-BR e en), no título e na atribuição dos READMEs, na abertura de `AGENTS.md`, em `.kiro/steering/`, em `docs/` (inclusive diagramas C4 e casos de uso) e nos prompts dos agentes.
2. WHEN `git grep -I -i -E "software engineer kit"` rodar na árvore THE resultado SHALL ser vazio, exceto o registro histórico em `docs/registros/` e nesta spec.
3. THE repositório, `package.json` `name`, `REUSE.toml`, URLs de `github.com` e de `github.io`, `SITE_BASE`, `SITE_URL`, o `$id` do esquema, a chave de localStorage e o `REPO` de `tools/github/apply-settings.sh` SHALL permanecer sem mudança na etapa 1.
4. THE grafia em minúsculas com hífen `software-engineer-kit` SHALL aparecer apenas como identificador técnico (código, URL, chave) e nunca como nome em texto corrido.
5. THE agentes SHALL ser regenerados de `.agents/roles/*.md` por `npm run agents:sync`, sem edição manual de `.claude/agents`, `.opencode/agents` e `.kiro/agents`.
6. THE testes de browser que esperam o nome SHALL esperar "Software Engineering Kit", e `npm run validate`, `npm test`, `npm run build`, `npm run smoke` e `npm run test:area` das áreas afetadas SHALL passar.
7. THE `npm run guide:expected` SHALL terminar sem diff.
8. WHEN o `<title>` de qualquer página for lido THE texto SHALL conter o nome novo, nas duas línguas.

### Etapa 2: repositório e URL (liberada em 2026-12-05, D37)

9. THE etapa 2 SHALL poder começar sem o domínio próprio (decisão do dono em 2026-12-05, D37: renomear por completo, porque o kit não está em uso nem foi divulgado). A URL do site passa para o endereço do repositório renomeado, e o domínio próprio entra depois só pela troca de `SITE_BASE` e `SITE_URL`.
10. THE base e a URL do site SHALL vir de variáveis de repositório do GitHub (`vars.SITE_BASE` e `vars.SITE_URL`) lidas por `pr.yml` e `release.yml`, sem literal no YAML; `site/astro.config.mjs` e `DEFAULT_SITE_URL` SHALL ler a mesma fonte, sem a URL antiga como padrão.
11. THE `$id` e os `$ref` do esquema SHALL apontar para a URL nova, e um teste SHALL falhar se `$id` divergir de `SITE_URL`.
12. THE etapa 2 SHALL NOT criar página-ponte no endereço antigo: o kit ainda não foi divulgado e não há links externos a preservar (decisão do dono em 2026-12-05, D34). Se o kit for divulgado antes da etapa 2, esta decisão SHALL ser reaberta.
13. THE etapa 2 SHALL ser reversível pelo runbook do design, sem perda de issues, estrelas nem histórico.
14. THE repositório SHALL ser renomeado e a URL do site trocada no mesmo release, e após o release nenhum arquivo rastreado SHALL conter a URL antiga, exceto o runbook e o registro de decisões.
15. THE `package.json` `name`, `REUSE.toml`, `SECURITY.md`, `CODE_OF_CONDUCT*.md`, `ISSUE_TEMPLATE/config.yml`, `apply-settings.sh` e o teste de governança SHALL usar o nome novo do repositório.
16. **Decidido em 2026-12-05 (D46): o repositório passa a se chamar `software-engineering-kit`.** O `REPO` de `apply-settings.sh`, as URLs de `github.com` e de `github.io` e o `$id` do esquema usam esse nome.
17. **Decidido em 2026-12-05 (D46): a chave de localStorage passa a `software-engineering-kit:flow:perspectiva`, sem migrar a chave antiga.** Quem já escolheu uma perspectiva volta ao padrão uma vez (o kit não está em uso). `tests/browser/perspectiva.spec.ts` troca a chave junto.
18. **Decidido em 2026-12-05 (D46): a atribuição CC BY e o primeiro uso nos READMEs citam só o nome novo**, sem "antes software-engineer-kit".

### Servidor MCP e primeira publicação no npm (acrescentado em 2026-12-09)

19. THE identificadores do inventário `mcp/` SHALL usar o repositório `sayymon/software-engineering-kit` e a URL nova do site no mesmo PR de identificadores da etapa 2, e a lista fechada de endereços do servidor (`mcp/src/network.ts`) SHALL aceitar só o repositório novo.
20. THE primeira publicação do pacote `sek-mcp` no npm SHALL acontecer só depois do renome (decisão do dono em 2026-12-09). O motivo é técnico:
    - o trusted publisher do npm guarda o nome exato do repositório e não segue renomes do GitHub;
    - uma versão publicada antes recusaria, pela lista fechada, os downloads redirecionados para o repositório novo.
21. THE trusted publisher SHALL ser configurado com o repositório `software-engineering-kit` e o workflow `release.yml`, seguindo `docs/operacao/publicacao.md`. A primeira versão sai à mão, porque o npm configura o publisher num pacote que já existe. A versão seguinte sai pela release em até 2 dias, porque a configuração expira sem publicação.
22. WHEN a primeira publicação automática terminar THE pacote SHALL ter provenance apontando para `sayymon/software-engineering-kit`, a página do MCP SHALL estar no ar na URL nova, e `npx -y sek-mcp` num cliente SHALL responder ao `sync`.

## Fora do escopo

- Compra, registro e configuração de DNS do domínio (é do dono, que pesquisa e reserva; algo como `softwareengineeringkit.com`, não verificado).
- Mudar ids de conceitos (`content/ids.lock.json`), que são estáveis e não carregam o nome do produto.
- Mudar o dono ou a organização do GitHub, ou a licença.
- Logo, identidade visual e redação de comunicado de lançamento.
- Renomear o pacote npm: ele se chama `sek-mcp`, que não carrega o nome do repositório, e só é publicado depois do renome (requisitos 20 a 22).
