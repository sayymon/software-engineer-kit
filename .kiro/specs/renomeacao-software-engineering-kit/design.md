# Design: renomeação para Software Engineering Kit

## Princípio

Separar nome de exibição (o que a pessoa lê) de identificador técnico (o que máquinas e links usam). A etapa 1 toca só o primeiro grupo e não altera nenhum endereço. A etapa 2 toca o segundo grupo de uma vez, com parametrização para que um novo renome seja uma troca de variáveis.

## Classificação

| Muda na etapa 1 (exibição) | Muda só na etapa 2 (identificador) |
|---|---|
| `site.title`, `eco.eyebrow` em `site/src/common/i18n/{pt-BR,en}.json` | `package.json` `name`, `package-lock.json` |
| Título e atribuição de `README*.md`, abertura de `AGENTS.md` | `REUSE.toml` (`SPDX-PackageName`, download) |
| `.kiro/steering/*`, `docs/**` (diagramas C4, casos de uso, github-pages em texto) | URLs `github.com/sayymon/...` em `SECURITY.md`, `CODE_OF_CONDUCT*.md`, `ISSUE_TEMPLATE/config.yml` |
| Fontes de agentes em `.agents/roles/*.md` e saída gerada por `agents:sync` | `SITE_BASE` e `SITE_URL` em `pr.yml` e `release.yml`; padrão em `astro.config.mjs`; `DEFAULT_SITE_URL` |
| Especs com menção ao nome (texto) | `$id` e `$ref` do esquema; `REPO` de `apply-settings.sh`; teste `required-checks` |
| Testes de browser que leem o texto de exibição | chave `software-engineer-kit:flow:perspectiva` (decidido em D46: troca na etapa 2, sem migrar) |

## Etapa 1

1. Alterar as fontes, não os gerados: i18n, READMEs, AGENTS.md, docs, steering e `.agents/roles/*.md`, e rodar `npm run agents:sync`.
2. Nos READMEs e em `AGENTS.md`, o primeiro uso diz "Software Engineering Kit (repositório `software-engineering-kit`)". Decidido em D46: sem citar o nome antigo, que nunca foi divulgado. A atribuição sugerida vira "Software Engineering Kit, de <autor>, CC BY 4.0".
3. Texto corrido em minúsculas ("o kit") continua como substantivo comum e não é alterado.
4. Atualizar `tests/browser/ecossistema.spec.ts` e `listagens.spec.ts`.
5. Diagramas Mermaid em `docs/arquitetura/visao-geral.md` e `docs/produto/casos-de-uso.md` trocam só o rótulo.
6. Verificação: o `git grep` do requisito 2, `npm run validate` (inclui `public-terms` e `estilo`), `npm test`, `npm run build`, `npm run smoke`, `npm run guide:expected` sem diff.

## Etapa 2: parametrização

Hoje `astro.config.mjs` já lê `SITE_BASE` e `SITE_URL` do ambiente, mas `pr.yml` e `release.yml` os repetem como literais e há dois padrões embutidos (`astro.config.mjs` e `lib/common/routes/index.ts`). Mudança proposta:

- Variáveis de repositório `SITE_BASE` e `SITE_URL` (Settings, Secrets and variables, Actions, Variables), lidas como `${{ vars.SITE_BASE }}` nos passos build e smoke dos dois workflows. Com domínio próprio na raiz, `SITE_BASE` fica `/`.
- `astro.config.mjs` e `DEFAULT_SITE_URL` sem padrão com host: se `SITE_URL` faltar, o build falha com mensagem clara (o `lib` aceita injeção para os testes).
- Esquema: gerar `$id` e `$ref` a partir de `SITE_URL` no build, ou manter literal e ter um teste que compara com `SITE_URL`. Recomendação: teste de consistência (menos magia, o arquivo continua legível).
- Compatibilidade de base: sem o prefixo `/software-engineer-kit`, links absolutos internos precisam vir de `import.meta.env.BASE_URL` (`site/src/common/kit.ts`) e o smoke deve cobrir base `/` e base com prefixo.

### Página-ponte (descartada, D34)

Decisão do dono em 2026-12-05: não haverá página-ponte, porque o kit ainda não foi divulgado e não há links externos a preservar. O texto abaixo fica como histórico e só volta a valer se o kit for divulgado antes da etapa 2.

GitHub Pages de projeto continua servindo em `sayymon.github.io/software-engineer-kit` enquanto o repositório tiver esse nome. Se o repositório for renomeado, esse endereço deixa de responder (ver runbook). Duas formas de manter a ponte:

- A: criar um repositório novo chamado `software-engineer-kit` com um site mínimo que redireciona. Atenção: criar um repositório com o nome antigo desliga o redirecionamento de web e git do repositório renomeado (aviso oficial). Não recomendado.
- B (recomendada): fazer o domínio próprio servir o site novo e deixar o endereço antigo publicar a ponte antes do renome, por um último release com `SITE_BASE` antigo contendo apenas páginas de redirecionamento (meta refresh, link, `canonical`) para o domínio novo, mapeando `/<locale>/<caminho>/` um para um a partir da lista de rotas gerada. Depois do renome, o endereço antigo some do GitHub Pages; por isso a ponte só cobre o período de transição e o domínio próprio é a proteção definitiva.

Observação: o redirecionamento do GitHub Pages para o domínio personalizado é um comportamento do serviço; nesta spec está marcado como não verificado até a tarefa de verificação.

## Runbook: renomear o repositório no GitHub (reversível)

Fonte oficial: https://docs.github.com/en/repositories/creating-and-managing-repositories/renaming-a-repository, consultada em 2026-12-05.

Pré-condições: permissão de admin no repositório; domínio próprio não é mais pré-condição (D37); nenhum PR aberto crítico (os PRs abertos continuam, mas avise).

Passos:

1. Registrar o estado antes: URL atual, `git remote -v`, lista de workflows, variáveis e ambientes `github-pages`.
2. Em Settings, General, Repository name: digitar o nome novo e confirmar "Rename".
3. Efeito esperado, segundo a documentação oficial: informações do repositório (issues, wiki, estrelas, seguidores) são redirecionadas para o nome novo, e operações de clone, fetch e push no endereço antigo continuam funcionando como se fossem no novo.
4. Em cada clone local e worktree: `git remote set-url origin <URL nova>` e conferir com `git remote -v`. A documentação recomenda atualizar mesmo com o redirecionamento.
5. Atualizar o que NÃO redireciona sozinho:
   - URL do site publicado: a documentação oficial exclui as URLs de site de projeto do redirecionamento. O novo caminho do Pages muda para o nome novo (ou fica no domínio próprio).
   - Chamadas a uma Action hospedada no repositório renomeado não são redirecionadas (aqui o repositório não publica Action, portanto sem impacto; confirmar).
   - Textos e links em README, `SECURITY.md`, `CODE_OF_CONDUCT*.md`, `ISSUE_TEMPLATE/config.yml`, `REUSE.toml`, `package.json`, `apply-settings.sh`, `$id` do esquema: o redirecionamento web existe, mas não é garantia de longo prazo; trocar tudo.
   - Badges e links externos de terceiros (não verificado se o redirecionamento cobre imagens de badge; tratar como não coberto).
   - Rulesets e checks obrigatórios por nome de repositório (`tools/github/apply-settings.sh`), integrações externas, webhooks, Dependabot e CodeQL (não verificado como cada um reage ao renome; conferir após o passo 2).
   - Variáveis `SITE_BASE` e `SITE_URL` e o ambiente `github-pages` (restrição de tags `v*`).
6. Abrir PR com as trocas de identificador e publicar um release (`vX.Y.Z`), que roda o `release.yml` e faz o deploy.
7. Validar: abrir a URL nova, `git ls-remote` pelo endereço antigo e pelo novo, a execução do `pr.yml` e do `release.yml`, e o link de advisories.

Reversão: repetir o passo 2 com o nome antigo (o redirecionamento se ajusta ao novo estado), repor `git remote set-url`, reverter o PR de identificadores e republicar o release anterior ou uma tag nova. Não criar nenhum repositório com o nome antigo ou com o novo enquanto a reversão for possível, porque a documentação oficial avisa que isso derruba os redirecionamentos. Se o domínio próprio já estiver no ar, a reversão não precisa mexer no endereço do site.

## Testes e URLs estáveis

- Etapa 1 não muda URL nenhuma, então `tests/guide/expected/`, ids e links de notas ficam iguais.
- Etapa 2 muda a raiz de todas as URLs de notas e o `$id`; os ids de conceito e o caminho relativo `/<locale>/<caminho>/` permanecem, e, sem ponte (D34), nenhum redirecionamento os preserva.
- Testes novos entram numa área de `tests/areas.ts` (sugestão: a de governança): consistência entre `SITE_URL`, `$id` e `DEFAULT_SITE_URL`; ausência da URL antiga fora da lista permitida.
