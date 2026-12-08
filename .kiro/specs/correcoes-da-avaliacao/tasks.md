# Implementation Plan

## Tasks

- [x] 1. Revisar `defeitos.md` com o dono: severidade, D18, D21 e D28 (parciais) mantidos ou fechados, e a ordem dos lotes. _Requirement 1_: reconferido e decidido em 2026-12-07 (seção "Reconferência" do `defeitos.md`). Ordem: 3 (fluxos), 2 (interface comum), 5 (busca), 7 (conteúdo), 8 (com o lote 0 da `sessao-editorial` feito aqui), 6 (i18n) e 4 (catálogo, que espera os preços). Os parciais D18, D21 e D28 seguem abertos; D11 fechado; D27 reduzido à repetição entre faixas de preço.
- [x] 2. Lote interface comum (área `common`, mais `experience` para a Home).
  - [x] 2.1 Testes vermelhos de D06, D07, D17, D18 e D21 em `areas-menu.spec.ts`, `telas-largas.spec.ts`, `home.spec.ts` e `catalogo-area.spec.ts`. _Requirements 1, 2_: D06 em `preferencias.spec.ts`, D07 em `areas-menu.spec.ts`, D17 e D21 em `catalogo-area.spec.ts`, D18 em `home.spec.ts` (390 px), todos vermelhos antes da correção.
  - [x] 2.2 Menu com movimento que para ou com botão de pausa; item atual visível. _Requirement 2_ Movimento feito em 2026-12-07: "Modo acessibilidade" nas preferências (`data-movimento="reduzido"` no `<html>`, também ligado por `prefers-reduced-motion`), testado em `preferencias.spec.ts`. Item atual visível, marcado e parado (D07), decidido pelo dono e feito em #195, testado em `areas-menu.spec.ts`.
  - [x] 2.3 Espaço reservado para "Som" e "Filtros"; termos da Home abaixo do seletor de idioma; `aria-controls` no Filtros. _Requirement 2_: feito em 2026-12-08. D17 e D21 em #200: Categorias, Som e Filtros numa faixa opaca no rodapé do Catálogo, com a altura reservada no fim da página, e `aria-controls` no Filtros. D18 em #201: faixas de termos da Home empacotadas em linhas (um termo só entra onde cabe), abaixo da base do seletor de idioma.
- [x] 3. Lote fluxos (área `flows`).
  - [x] 3.1 Testes vermelhos de D03, D04, D08, D22 e D23. _Requirements 1, 3_
  - [x] 3.2 Rótulos legíveis nas arestas e nos nós dos diagramas de fluxo e de guia, com `data-id` preservado. _Requirement 3_: `comRotulosLegiveis` em `lib/flows/graph/rotulos.ts`, aplicada na ilha, na API e nos guias (`visoesDoGuia(fm, false, true)`); o grafo publicado mantém os ids e a paridade com o gerador antigo. Medido em 2026-12-07: 0 ids nas arestas de feature, bug, incidente e programa (eram 52 no feature).
  - [x] 3.3 Piso de zoom medido nos três fluxos maiores e aplicado. _Requirement 3_: a View abre ajustada à largura com piso de 62,5% (rótulo de 16 px fica em 10 px); antes, 25% a 41% em 1400 px e 25% em 390 px. "Ajustar" segue mostrando o desenho inteiro.
  - [x] 3.4 Campo de ligação técnica e ferramenta decidido com o Arquiteto; painel mostra a ferramenta da técnica antes da categoria. _Requirement 3_ Feito: o painel mostra "Técnica: ferramentas" antes das categorias; oito ferramentas ligadas (Stryker, JMeter, Gatling, k6, Locust, ZAP, Semgrep e Pact).
  - [x] 3.5 Rótulo de i18n para os enums mostrados em papel, artefato e painel. _Requirement 3_: chaves `v.<campo>.<valor>` nos dois idiomas, lidas pelo renderizador de fatos; o painel recebe `rotuloTipoArtefato` e `rotuloSubtipo` da API; título do tipo de artefato pelo rótulo. Medido em 2026-12-07: 0 valores crus nas páginas de papel, artefato e tipo de artefato (eram 66).
- [ ] 4. Lote catálogo (área `catalog`).
  - [ ] 4.1 Testes vermelhos de D19, D20, D25, D26, D27 e D28. _Requirements 1, 4_
  - [ ] 4.2 Um total no Catálogo e uma taxonomia entre barra lateral e faceta. _Requirement 4_
  - [ ] 4.3 Pertença à categoria só pelo campo `categorias`; linguagens fora da lista de ferramentas. _Requirement 4_
  - [ ] 4.4 Títulos das listas e termo de preço zero, depois da regra de `precos-revisao-dos-mecanismos`. _Requirement 4_
- [x] 5. Lote busca (área `common`).
  - [x] 5.1 `tests/browser/busca.spec.ts` registrado em `tests/areas.ts`, com as 20 consultas de referência e os casos de D09 a D13. _Requirements 1, 5_: feito em 2026-12-08 (#204 e o PR de D12 e D13).
  - [x] 5.2 Limiar e bônus do termo inteiro, menu e cabeçalho fora do índice, trecho do corpo. _Requirement 5_: classificação por palavras no lugar do limiar (decisão no `design.md`), título igual à consulta primeiro (#204 e PR de D12). Ficha de campos, caminho, etiquetas e filtro das listagens com `data-pagefind-ignore`; apelido que só repete o título sai da nota.
  - [x] 5.3 Página de busca com o cabeçalho e o tema do kit. _Requirement 5_: a busca usa o palco de listagem e os campos do kit.
- [ ] 6. Lote i18n (áreas `common` e `conteudo`).
  - [ ] 6.1 `tests/browser/idioma.spec.ts` registrado em `tests/areas.ts`, com os casos de D14 a D16. _Requirements 1, 6_
  - [ ] 6.2 `lang="pt-BR"` no conteúdo em fallback e nos rótulos sem overlay; relatório de rótulos sem tradução. _Requirement 6_
  - [ ] 6.3 Troca de idioma levando o hash. _Requirement 6_
- [x] 7. Lote conteúdo (área `conteudo`, com casos do check `flows` na área `flows`).
  - [x] 7.1 Testes vermelhos de D05, D24, D29 e D30 nos checks `flows` e `duplicates`. _Requirements 1, 7_: D24 no selftest do `duplicates`, D29 e D30 em `tests/guide/correcoes-conteudo.test.ts` (2026-12-08); D05 em `tests/guide/citacoes-de-id.test.ts`.
  - [x] 7.2 Troca das 320 citações `«id»` pelo rótulo e check que as recusa. _Requirement 7_: feito em 2026-12-08. Eram 524; 494 trocadas por script (rótulo do nó de fim com o mesmo retorno, na raia chamada ou na própria raia), 6 à mão, 24 resumos que só repetiam o rótulo encurtados. O check `flows` recusa entre «» id de nó, valor de retorno e palavra com sublinhado (`citacoesDeId`, testado em `tests/guide/citacoes-de-id.test.ts`).
  - [x] 7.3 Ritos de programa fora dos nós de feature e de bug, nos nós da demanda `programa` (PI Planning em `prg_pla_t1` e `prg_pla_t2`, Inspect & Adapt em `prg_aco_t2`). _Requirement 7_
  - [x] 7.4 Dividir em duas subtarefas, conforme D9 (decidido em 2026-12-05): o dev passa ao suporte a nota `aviso_de_correcao` e o suporte avisa quem reportou, incluindo duplicados. O agente de suporte já foi consultado pela área suporte. Antes: só trocar o responsável da subtarefa. _Requirement 7_
  - [x] 7.5 Drone numa linha só, empresa ligada, preço único; `duplicates` comparando `url`. _Requirement 7_: feito em 2026-12-08. O check novo achou mais dois pares duplicados, também unidos (Encore e OpenAI Agents SDK), e dois pares de produtos distintos com a mesma página, registrados como exceção no check (Qodo e Qodo Merge; AgentCore e AgentCore Gateway).
- [x] 8. Lote 0 da `sessao-editorial` feito aqui (decisão de 2026-12-07) e regressão de D01 e D02 no `estilo` e no smoke. _Requirement 7_: feito em 2026-12-08. 1.929 expressões em 249 notas (eram 1.748 em 244): 1.818 linhas e 729 títulos que ficaram vazios saíram por script de uso único, fora do repositório. Antes, cada campo foi conferido no build: só a `dataVerificacao` da certificação não aparecia e entrou na ficha. `familia` com rótulo nos dois idiomas; variações de padrão, guia e stack com nome e link para a variação no caso de uso (âncora `#variacao-<id>`). O `estilo` recusa Dataview e o `links` recusa id de variação que nenhum caso de uso define. Build comparado com a `main`: 812 páginas mudam, nenhuma entra ou sai; em `tools` e `ai` só muda a âncora.
- [ ] 9. No fim: `defeitos.md` com PR e data em cada linha, pendências em `docs/registros/dividas-tecnicas.md`, `Estado: concluída` e `npm run specs`. _Requirement 1_

Os lotes 2 a 7 são independentes entre si. O 4.4 espera `precos-revisao-dos-mecanismos`. O 8 espera o lote 0 da `sessao-editorial`. O 3.4 mexe no contrato de conteúdo e passa pelo Arquiteto antes do código.
