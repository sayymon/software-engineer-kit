# Requirements: arrumação pós-arquitetura

Estado: concluída em 2026-12-04 (PRs #137 a #142). Planejada e aprovada em 2026-12-04 a partir da análise final da spec `arquitetura-e-organizacao`, com duas decisões do dono.

## Objetivo

Fechar as pontas que a reorganização por contexto deixou: uma regra de produto definida em cinco lugares, uma regra permanente guardada numa pasta de migração, código e um endpoint sem uso, e código da experiência morando em `common`. Nada muda no que a pessoa vê no site.

## Decisões do dono (2026-12-04)

1. **Endpoint `api/home/jornadas.json`: remover já.** Ele não tem leitor no site desde que a cena de jornadas da Home passou a desenhar ícones (DT-10). É uma exceção à política do ADR 0005, que manteria a versão antiga até a próxima versão maior: o contrato da API foi publicado hoje mesmo e nenhum leitor externo foi anunciado.
2. **`tools/migrate-attrs/`: mover a tabela, apagar o script.** A tabela de nomes antigos de atributos é uma regra permanente do conteúdo e vai para `lib/catalog`. O script de migração rodou uma vez (PR #14, 2026-11-28) e sai com o teste dele. O histórico do git o guarda.

## Requisitos

### 1. Um marcador "não verificado" só
- THE kit SHALL definir o marcador de dado não verificado (`'não verificado'`) em uma constante única de `lib/common`, e todo código de `lib/`, `site/src/` e `tools/` SHALL usá-la, inclusive o `numberOrUnverified` dos schemas.
- THE constantes repetidas (`UNVERIFIED` em `lib/catalog/schema/licenca.ts` e `site/src/common/render/util.ts`, `NAO_VERIFICADO` em `lib/journeys/jornadas.ts` e `lib/experience/ecosystem/fatos.ts`, `CRITERIO_NAO_VERIFICADO` em `lib/catalog/schema/destaques.ts`) SHALL sair ou passar a reexportar a constante única.
- WHEN um enum de schema lista o valor (por exemplo `saturacao` e `origem` em `lib/catalog/schema/tools.ts`) THE valor SHALL vir da constante.

### 2. Regra de atributos no domínio
- THE tabela de nomes antigos de atributos (`REGRAS` e `regrasDoTipo`) SHALL morar em `lib/catalog/`, e o check `atributos` do `validate` SHALL importá-la de lá.
- THE script de migração (`tools/migrate-attrs/index.ts` e `migrar.ts`) e o teste dele (`tests/governance/atributos.test.ts`, na parte que testa a migração) SHALL sair. A parte do teste que confere a regra SHALL ficar.
- THE `docs/arquitetura/contrato-de-conteudo.md` SHALL apontar para o novo lugar da tabela.

### 3. Sem código morto da Home antiga (DT-10)
- THE endpoint `api/home/jornadas.json` SHALL sair: a rota, o construtor (`jornadasHomeJson` e `construirJornadas`), o `JornadasHomeSchema`, o `schema/api/home-jornadas.v1.json`, a entrada em `tools/schema/api.ts` e os testes dele.
- THE funções sem uso da Home antiga SHALL sair com os testes que só existem para elas: `carregarCatalogo` e `carregarJornadas` (`site/src/experience/home/dados.ts`), `layoutCatalogo` (`lib/common/palco/layouts.ts`) e `layoutJornadas` (`lib/common/palco/layouts-cena.ts`).
- THE `matrizTable` (`site/src/flows/render/flow.ts`), sem chamador, SHALL sair.
- THE `docs/arquitetura/api.md` SHALL registrar a remoção na linha do endpoint e na política, com a data e o motivo da exceção.

### 4. Endpoints da experiência na experiência
- THE construtores dos endpoints do Ecossistema (`ecossistemaJson`, `ecossistemaShards`, `ecossistemaFatos`) SHALL sair de `site/src/common/render/api.ts` para o contexto `experience` do site. O `common/render/api.ts` SHALL ficar só com `index` e `graph`.
- THE `docs/arquitetura/componentes.md` SHALL registrar o novo lugar (o teste do mapa falha sem isso).

### 5. Registro de dívidas sem número repetido
- THE `docs/registros/dividas-tecnicas.md` SHALL ter cada número de dívida uma vez só. As duas DT-20 SHALL ser separadas: a aberta ("Referências `tabela:` em stacks sem nota") recebe um número novo, e a referência a ela em `.kiro/specs/lacunas-do-catalogo-e-fundamentos/tasks.md` é atualizada. A paga ("Ciclos de `import type`") fica com o número 20, que o ADR 0008 cita.
- THE DT-10 SHALL ir para "Pagas" quando o requisito 3 entrar.

### 6. Regras comuns
- THE cada grupo de requisitos SHALL entrar com `npm run validate`, a suíte completa e o smoke verdes.
- THE build SHALL sair igual ao da `main`, exceto pela ausência de `api/home/jornadas.json` nos dois idiomas, conferido com `diff -rq`.

## Fora do escopo

- Mover os construtores da API (`site/src/flows/render/api.ts` e `site/src/catalog/render/catalog-api.ts`) para `lib/`. Fica para a spec `servidor-mcp`, que é quem precisa deles fora do site.
- Renomear as pastas de `tests/` para os nomes dos contextos.
- Dividir `site/src/flows/client/island.ts`.
- Tirar o `export` de símbolos usados só dentro do próprio arquivo.
