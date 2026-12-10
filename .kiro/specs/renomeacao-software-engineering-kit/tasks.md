# Implementation Plan

## Tasks

### Fase 1: etapa 1, nome de exibição (feita em 2026-12-09)

Feita em 2026-12-09: o inventário encolheu desde 2026-12-05, porque parte do texto já usava o nome novo. Entraram também as descrições das ferramentas do `sek-mcp`, o `llms.txt` e um exemplo do SEK AI Bot. `guide:expected` sem diff.
- [x] 1.1 Trocar `site.title` e `eco.eyebrow` em `site/src/common/i18n/pt-BR.json` e `en.json`. _Requirements 1, 8_
- [x] 1.2 Atualizar os textos esperados em `tests/browser/ecossistema.spec.ts` e `listagens.spec.ts`. _Requirement 6_
- [x] 1.3 Atualizar título e atribuição de `README.md`, `README.pt-BR.md` e `README.en.md`, e a abertura de `AGENTS.md`, citando o repositório `software-engineer-kit` no primeiro uso. _Requirements 1, 4_
- [x] 1.4 Atualizar `docs/arquitetura/visao-geral.md`, `docs/produto/casos-de-uso.md`, `docs/operacao/github-pages.md` (só o texto) e as menções em `.kiro/steering/` e nas três specs listadas no diagnóstico. _Requirement 1_
- [x] 1.5 Atualizar `.agents/roles/*.md` e rodar `npm run agents:sync`. _Requirement 5_
- [x] 1.6 Conferir que os identificadores do requisito 3 não mudaram (`git diff` limitado a eles). _Requirement 3_
- [x] 1.7 Verificação: `git grep -I -i -E "software engineer kit"`, `npm run validate`, `npm test`, `npm run build`, `npm run smoke`, `npm run test:area` das áreas afetadas, `npm run test:browser` nos três testes tocados e `npm run guide:expected` sem diff. _Requirements 2, 6, 7_
- [x] 1.8 Abrir PR (Conventional Commits, por exemplo `docs: nome de exibição Software Engineering Kit`) e marcar a spec com a etapa 1 concluída.

### Fase 2: preparação da etapa 2 (feita em 2026-12-09)

Feita em 2026-12-09:
- **2.1:** a documentação oficial, lida em 2026-12-09, confirma o runbook: tudo é redirecionado menos a URL do site de projeto e as Actions publicadas no repositório, e criar um repositório com o nome antigo derruba os redirecionamentos.
- **2.2:** as variáveis `SITE_BASE` e `SITE_URL` foram criadas com os valores atuais. O `release.yml` para no primeiro passo sem elas. `DEFAULT_SITE_URL` não tinha leitor e saiu. O build local sem `SITE_URL` usa `http://localhost:4321`, em vez de falhar, para não quebrar o `npm run build` de quem clona.
- **2.3:** `tests/governance/url-do-site.test.ts`. O teste da URL antiga fora da lista permitida entra com a Fase 3, quando ela deixa de existir.
- **2.5:** o smoke roda com a base publicada no `build-test` e com a base `/` no job de navegador.
- [x] 2.1 Verificar na documentação oficial do GitHub o comportamento de Pages com domínio personalizado e de rulesets, Dependabot, CodeQL e badges após renome, e atualizar o runbook com URL e data. _Requirement 13_
- [x] 2.2 Parametrizar `pr.yml` e `release.yml` com `vars.SITE_BASE` e `vars.SITE_URL` (valores atuais nas variáveis, sem mudar o site publicado), e remover os padrões com host de `astro.config.mjs` e `lib/common/routes/index.ts`. _Requirement 10_
- [x] 2.3 Teste de consistência entre `SITE_URL`, `$id` do esquema e `DEFAULT_SITE_URL`, e teste da lista de lugares permitidos para a URL antiga. _Requirements 11, 14_
- [x] 2.4 Gerador de páginas-ponte: descartado (D34), o kit ainda não foi divulgado. _Requirement 12_
- [x] 2.5 Smoke com base `/` e com base prefixada. _Requirement 10_

### Fase 3: etapa 2, renome do repositório e da URL (liberada, D37: não espera o domínio)

Em 2026-12-09: estado antes registrado (URL, remote, variáveis, Pages por workflow, ambiente `github-pages` com `main` e `v*`). Repositório renomeado com `gh repo rename`; `git ls-remote` responde pelo nome antigo e pelo novo, e o Pages passou a `https://sayymon.github.io/software-engineering-kit/`. Variáveis `SITE_BASE` e `SITE_URL` com os valores novos. O PR de identificadores troca também as chaves de localStorage criadas depois do inventário (papel, preferências, bot e acessibilidade), pela mesma regra da D46.
- [x] 3.1 Condição de entrada: etapa 1 e a Fase 2 (parametrização) concluídas; o domínio próprio não é mais condição (D37). _Requirement 9_
- [x] 3.2 Release com a ponte: descartado (D34).
- [x] 3.3 Executar o runbook do design (renome, `git remote set-url`, variáveis, ambiente `github-pages`). _Requirement 13_
- [x] 3.4 PR com os identificadores: `package.json`, `package-lock.json`, `REUSE.toml`, `SECURITY.md`, `CODE_OF_CONDUCT*.md`, `ISSUE_TEMPLATE/config.yml`, `apply-settings.sh`, teste de governança, `$id` e `$ref`, e o inventário `mcp/` (lista fechada do servidor, link de issue, convite de estrela, `mcp/package.json`, `tools/mcp`, `llms.txt`, campo do trusted publisher em `docs/operacao/publicacao.md` e testes de `tests/mcp`). _Requirements 15, 19_
- [x] 3.5 Release, validação pós-renome do runbook e `git grep` da URL antiga. _Requirements 13, 14_
  Em 2026-12-09: release `v2.7.0` publicada, site de volta em `https://sayymon.github.io/software-engineering-kit/pt-BR/` com os assets na base nova; o teste de governança garante que o nome antigo só aparece no runbook desta spec e em `docs/registros/`.
- [x] 3.6 Retirada da ponte: não se aplica (D34).

### Fase 4: primeira publicação do sek-mcp no npm (depois do renome, decisão do dono em 2026-12-09)
- [x] 4.1 Condição de entrada:
  - a Fase 3 concluída, com o repositório já chamado `software-engineering-kit`;
  - a tarefa 18 da spec `servidor-mcp` concluída (README do pacote);
  - uma release com os assets `kit-manifest-*`, `kit-flows-*` e `kit-guide-*`. _Requirement 20_
- [x] 4.2 Dono: primeira versão publicada à mão a partir da tag dessa release, pelos passos 1 a 3 de `docs/operacao/publicacao.md` (conta com 2FA, `npm publish --access public`). _Requirement 21_
  Em 2026-12-09: `sek-mcp@2.7.0` publicado da tag `v2.7.0` (shasum `78b3562b`). Três achados para o runbook: o 2FA com chave de segurança não tem código de 6 dígitos, então `npm publish` só confirma num terminal interativo (o `!` do Claude Code falha com `EOTP`); a primeira versão de um pacote novo entra na fila de staged publishing, com o marcador público `0.0.0-stage`, até o dono aprovar em Staged Packages; e o servidor publicado, testado contra a release real, mostrou os links dos fluxos com a base do site duas vezes (corrigido nos assets da release seguinte).
- [x] 4.3 Dono: trusted publisher no npmjs.com, com o usuário `sayymon`, o repositório `software-engineering-kit`, o workflow `release.yml` e environment vazio. _Requirement 21_
  Em 2026-12-10: trusted publisher salvo com as permissões `npm publish` e `npm stage publish`, sem gerenciar dist-tags; ficou "Pending validation" até a primeira publicação.
- [x] 4.4 Em até 2 dias da tarefa 4.3:
  - PR que tira `"private": true` de `mcp/package.json`;
  - release seguinte, em que o `publish-mcp` publica por OIDC e o `deploy-pages` põe a página do MCP no ar. _Requirements 21, 22_
  Em 2026-12-10: PR #252 (sem `private` e links dos fluxos sem a base dupla) e #253 (versão 2.7.1). A CI do #253 achou três testes de navegador que supunham a home e o menu sem o botão MCP e a busca sem "RACI" inteira; o #252 passou porque o PR roda só as áreas afetadas. Release `v2.7.1`: `publish-mcp` publicou `sek-mcp@2.7.1` por OIDC, direto como `latest`, sem fila de aprovação; `deploy-pages` pôs `/pt-BR/mcp/` e `/en/mcp/` no ar.
- [x] 4.5 Validação, e depois o bloqueio de tokens:
  - provenance da versão apontando para o repositório novo;
  - página do MCP e `llms.txt` na URL nova;
  - `npx -y sek-mcp` num cliente com `sync`, `read_flow`, `guide_demand`, `roleplay`, `assess` e `suggest` (tarefa 19 da spec `servidor-mcp`);
  - depois disso, o dono escolhe "Require two-factor authentication and disallow tokens" em Publishing access. _Requirement 22_
  Em 2026-12-10: provenance SLSA v1 da 2.7.1 com `repository.url` `git+https://github.com/sayymon/software-engineering-kit.git`; página do MCP e `llms.txt` respondem na URL nova; `npx -y sek-mcp@2.7.1` com `sync`, `read_flow` (links sem a base dupla), `guide_demand`, `roleplay`, `assess` e `suggest`; o dono ligou "Require two-factor authentication and disallow tokens".

## Decisões para o dono

| # | Pergunta | Opções | Recomendação |
|---|---|---|---|
| 1 | Chave de localStorage `software-engineer-kit:flow:perspectiva` | A: manter para sempre (identificador interno); B: trocar na etapa 2 com leitura da chave antiga por um período; C: trocar sem migração | A. Não é visível e trocar zera a preferência das pessoas sem ganho |
| 2 | Grafia do nome | "Software Engineering Kit" em todo lugar; ou abreviar "SE Kit" em espaços curtos | Só o nome completo, já decidido |
| 3 | Nome do repositório na etapa 2 | `software-engineering-kit` ou outro | `software-engineering-kit`, igual ao domínio sugerido |
| 4 | Ponte | A: repositório novo com o nome antigo; B: release de ponte antes do renome | Decidido em 2026-12-05 (D34): sem ponte, o kit ainda não foi divulgado |
| 5 | Prazo da ponte | 6 meses, 12 meses, indefinida | Não se aplica (D34) |
| 6 | Etapa 2 e domínio | Esperar o domínio, ou renomear só o repositório antes | Decidido em 2026-12-05 (D37): renomear por completo agora, sem esperar o domínio, porque o kit não está em uso nem foi divulgado |
| 7 | Atribuição CC BY 4.0 dos READMEs | Trocar para o nome novo já na etapa 1 | Sim, é texto de exibição |
| 8 | Registro histórico em `docs/registros/` com o nome antigo | Manter como está | Manter, é histórico |
