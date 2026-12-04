# Implementation Plan

## Tasks

- [x] 1. Marcador único `NAO_VERIFICADO` em `lib/common/verificacao.ts`, com as cinco constantes e os literais trocados. Build idêntico. _Requirement 1_
  - Evidência: 2026-12-04. `git grep "'não verificado'" -- lib site/src tools` só acha a constante (e o texto de i18n). Build igual ao da `main`, exceto o bundle da ilha dos fluxos: o literal virou variável na minificação (+6 bytes), e as 24 páginas de fluxo apontam para o hash novo. Testes de navegador dos fluxos passam.
- [x] 2. Tabela de atributos em `lib/catalog/atributos.ts` (`git mv`), check `atributos` importando de lá, script de migração e o teste dele removidos, contrato de conteúdo atualizado. Check plantado com `precoMedio`. _Requirement 2_
  - Evidência: 2026-12-04. `git mv` da tabela; `tools/migrate-attrs/` não existe mais; o teste do check ficou. Com `precoMedio: 10` plantado numa ferramenta, o `validate` falha com `o campo 'precoMedio' foi removido`. Nada em `site/src` importa `@lib/catalog`, então o build não muda.
- [x] 3. Remover o endpoint `api/home/jornadas.json`, as funções mortas da Home antiga e a `matrizTable`, com os testes delas. `api.md` com a exceção registrada, DT-10 paga. Build: só os dois `home/jornadas.json` a menos. _Requirements 3, 5.2_
  - Evidência: 2026-12-04. Além do previsto, saíram `carregarFluxo` (o arquivo `site/src/experience/home/dados.ts` inteiro não tinha importador) e os desenhos privados da cena antiga de jornadas em `lib/common/palco/layouts-cena.ts` (cérebro, livros, bots e `COR_AREA`), que só o `layoutJornadas` usava; o arquivo foi de ~300 para 54 linhas. `tsc`, `validate` e as áreas afetadas passam.
- [x] 4. Endpoints do Ecossistema em `site/src/experience/render/api.ts`, mapa de componentes atualizado. Build idêntico. _Requirement 4_
  - Evidência: 2026-12-04. As três rotas de `api/ecossistema/` importam de `experience/render/api.ts`; `common/render/api.ts` ficou com `index`, `graph` e o endpoint da Home (que sai no grupo 3). Build idêntico ao da `main` (`diff -rq`: 0). Teste do mapa e `validate` passam.
- [x] 5. DT-20 aberta renumerada para DT-27, referência em `lacunas-do-catalogo-e-fundamentos` atualizada. _Requirement 5.1_
  - Evidência: 2026-12-04. Nenhum número de dívida aparece duas vezes (`grep -o "^### DT-[0-9]*" | sort | uniq -d` vazio). A DT-20 paga (ciclos), citada no ADR 0008, manteve o número.
- [x] 6. No fim: `Estado: concluída` e `npm run specs`. _Requirement 6_
  - Evidência: 2026-12-04. Grupos 1 a 5 nos PRs #138, #139, #140, #141 e #142, cada um com `validate`, suíte e build comparado com a `main`. A única diferença de build da spec inteira é a ausência de `api/home/jornadas.json`, além do hash do bundle dos fluxos no grupo 1.

Os grupos 1, 2, 4 e 5 são independentes. O 3 vem depois do 1, porque mexe em `lib/journeys/jornadas.ts`, que também perde a constante.
