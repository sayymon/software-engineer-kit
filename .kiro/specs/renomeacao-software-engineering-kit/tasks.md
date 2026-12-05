# Implementation Plan

## Tasks

### Fase 1: etapa 1, nome de exibição (pronta para executar)
- [ ] 1.1 Trocar `site.title` e `eco.eyebrow` em `site/src/common/i18n/pt-BR.json` e `en.json`. _Requirements 1, 8_
- [ ] 1.2 Atualizar os textos esperados em `tests/browser/ecossistema.spec.ts` e `listagens.spec.ts`. _Requirement 6_
- [ ] 1.3 Atualizar título e atribuição de `README.md`, `README.pt-BR.md` e `README.en.md`, e a abertura de `AGENTS.md`, citando o repositório `software-engineer-kit` no primeiro uso. _Requirements 1, 4_
- [ ] 1.4 Atualizar `docs/arquitetura/visao-geral.md`, `docs/produto/casos-de-uso.md`, `docs/operacao/github-pages.md` (só o texto) e as menções em `.kiro/steering/` e nas três specs listadas no diagnóstico. _Requirement 1_
- [ ] 1.5 Atualizar `.agents/roles/*.md` e rodar `npm run agents:sync`. _Requirement 5_
- [ ] 1.6 Conferir que os identificadores do requisito 3 não mudaram (`git diff` limitado a eles). _Requirement 3_
- [ ] 1.7 Verificação: `git grep -I -i -E "software engineer kit"`, `npm run validate`, `npm test`, `npm run build`, `npm run smoke`, `npm run test:area` das áreas afetadas, `npm run test:browser` nos três testes tocados e `npm run guide:expected` sem diff. _Requirements 2, 6, 7_
- [ ] 1.8 Abrir PR (Conventional Commits, por exemplo `docs: nome de exibição Software Engineering Kit`) e marcar a spec com a etapa 1 concluída.

### Fase 2: preparação da etapa 2 (pode andar antes do domínio)
- [ ] 2.1 Verificar na documentação oficial do GitHub o comportamento de Pages com domínio personalizado e de rulesets, Dependabot, CodeQL e badges após renome, e atualizar o runbook com URL e data. _Requirement 13_
- [ ] 2.2 Parametrizar `pr.yml` e `release.yml` com `vars.SITE_BASE` e `vars.SITE_URL` (valores atuais nas variáveis, sem mudar o site publicado), e remover os padrões com host de `astro.config.mjs` e `lib/common/routes/index.ts`. _Requirement 10_
- [ ] 2.3 Teste de consistência entre `SITE_URL`, `$id` do esquema e `DEFAULT_SITE_URL`, e teste da lista de lugares permitidos para a URL antiga. _Requirements 11, 14_
- [x] 2.4 Gerador de páginas-ponte: descartado (D34), o kit ainda não foi divulgado. _Requirement 12_
- [ ] 2.5 Smoke com base `/` e com base prefixada. _Requirement 10_

### Fase 3: etapa 2, renome do repositório e da URL (liberada, D37: não espera o domínio)
- [ ] 3.1 Condição de entrada: etapa 1 e a Fase 2 (parametrização) concluídas; o domínio próprio não é mais condição (D37). _Requirement 9_
- [x] 3.2 Release com a ponte: descartado (D34).
- [ ] 3.3 Executar o runbook do design (renome, `git remote set-url`, variáveis, ambiente `github-pages`). _Requirement 13_
- [ ] 3.4 PR com os identificadores: `package.json`, `package-lock.json`, `REUSE.toml`, `SECURITY.md`, `CODE_OF_CONDUCT*.md`, `ISSUE_TEMPLATE/config.yml`, `apply-settings.sh`, teste de governança, `$id` e `$ref`. _Requirement 15_
- [ ] 3.5 Release, validação pós-renome do runbook e `git grep` da URL antiga. _Requirements 13, 14_
- [x] 3.6 Retirada da ponte: não se aplica (D34).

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
