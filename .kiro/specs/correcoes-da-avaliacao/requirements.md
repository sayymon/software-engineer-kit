# Requirements: correções da avaliação

Estado: concluída em 2026-12-08. 23 defeitos corrigidos (#187 a #215) e o D11 fechado sem PR; o lote catálogo não foi feito: D19, D20, D25 e D26 na dívida DT-30, D27 e D28 na `precos-revisao-dos-mecanismos`. Antes: ativa desde 2026-12-07, revisada com o dono (tarefa 1): ordem dos lotes com fluxos primeiro, ritos de programa na demanda `programa` (D29), lote 0 da `sessao-editorial` feito aqui (D01, D02), D11 fechado e D27 reduzido. Reconferência no `defeitos.md`.

Aberta em 2026-12-04 a partir da avaliação holística por papel (`docs/registros/reviews/avaliacao-holistica-por-papel.md`, seções "Defeitos concretos" e item 2 da direção do dono: "listar todos os bugs e inconsistências para correção").

## Objetivo

Corrigir os defeitos de interface e de dado que os 13 papéis acharam, cada um com um teste que falha antes da correção e passa depois. A lista conferida, com passos, esperado, obtido, severidade e origem, está em `defeitos.md` (D01 a D30). Esta spec agrupa as correções em lotes por área de código, para que cada PR rode uma área de teste de `tests/areas.ts`.

## Situação medida (2026-12-04)

- 30 defeitos conferidos: 0 críticos, 5 altos (D01, D03, D06, D08, D09), 19 médios, 6 baixos. 24 reproduzidos no navegador ou no HTML, 3 confirmados na fonte (D05, D29, D30), 3 parciais (D18, D21, D28). Nenhum ficou sem reprodução, mas em D21 só falta `aria-controls`: os botões sem nome do relato não apareceram no build atual.
- D01 e D02 (Dataview e slugs crus) são corrigidos pela spec `sessao-editorial`, lote 0. Aqui entram só o teste de regressão e a conferência no build.
- Não há teste de navegador para a página de busca nem para o `/en`. As áreas de teste não têm `busca` nem `i18n`: a busca é do contexto `common` e o i18n de unidade está em `conteudo` (`tests/i18n/`).

## Requisitos

### 1. Regras comuns a todos os lotes
- THE cada defeito SHALL ganhar um teste de regressão escrito antes da correção, que falha no build atual e passa depois. O teste SHALL citar o id do defeito (`D08`) no título.
- THE teste novo SHALL entrar numa área de `tests/areas.ts` (o `tests/areas.test.ts` falha sem isso). Spec de navegador nova SHALL entrar na lista `browser` da área.
- THE cada lote SHALL entrar com `npm run validate`, a suíte completa, `npm run smoke` e `npm run test:area -- <área>` verdes.
- THE `defeitos.md` SHALL ganhar, na linha de cada defeito corrigido, o PR e a data. Defeito que não for corrigido SHALL ir para `docs/registros/dividas-tecnicas.md` com o motivo.
- WHEN a correção mudar texto mostrado ao usuário THE chave nova de i18n SHALL existir em `pt-BR.json` e `en.json`.

### 2. Lote interface comum (área `common`)
- THE menu global SHALL oferecer um controle para parar o movimento, alcançável por teclado (WCAG 2.2.2), além de continuar respeitando `prefers-reduced-motion`. Decidido pelo dono em 2026-12-07: a órbita continua como padrão, e o controle é o "Modo acessibilidade" das preferências, que deixa o menu estático e para as demais animações do kit. (D06)
- THE item da área atual SHALL ficar visível no menu, marcado com `aria-current="page"` e com estilo próprio. (D07)
- THE botões flutuantes ("Som" e "Filtros") SHALL não cobrir texto do conteúdo em 1400 px e em 390 px: o conteúdo reserva o espaço deles, ou eles se recolhem ao rolar. (D17)
- THE camada de termos animados da Home SHALL ficar abaixo do seletor de idioma no empilhamento e fora da faixa do cabeçalho no celular. (D18)
- THE botão Filtros SHALL ter `aria-controls` apontando para o painel que abre. Todo botão visível do Catálogo SHALL ter nome acessível. (D21)

### 3. Lote fluxos (área `flows`)
- THE rótulo de aresta do diagrama SHALL mostrar o nome legível da condição ou do retorno, nunca o id. O id SHALL continuar em `data-id` para o teste `diagrama-ids`. (D03)
- THE diagrama de guia SHALL mostrar só o rótulo do passo no nó e o rótulo legível na aresta. (D04)
- THE zoom inicial do diagrama SHALL ter um piso legível. WHEN o ajuste à largura der menos que o piso THE diagrama SHALL abrir no piso, alinhado ao início do fluxo, com "Ajustar" ainda disponível. (D08)
- THE ferramenta sugerida numa subtarefa SHALL vir primeiro das ferramentas ligadas à técnica, e só depois da categoria. WHEN nenhuma ferramenta do catálogo estiver ligada à técnica THE painel SHALL dizer isso, em vez de repetir as da categoria. (D22)
- THE valor de enum mostrado em página de papel, de artefato e no painel SHALL sair pelo rótulo de i18n (`execucao` como "Execução", `analise` como "Análise"). (D23)

### 4. Lote catálogo (área `catalog`)
- THE página do Catálogo SHALL mostrar um total só, ou os dois com rótulos que digam o que cada um conta. (D19)
- THE faceta de categoria e a barra lateral SHALL usar a mesma taxonomia e a mesma contagem. (D20)
- THE pertença de uma ferramenta a uma categoria SHALL vir do campo `categorias` da nota ou da linha de tabela, nunca de um link no corpo. "Referenciado por" pode continuar mostrando o link, separado da lista de ferramentas da categoria. (D25, D26)
- THE linguagem de programação SHALL não aparecer como "Ferramenta" em "Referenciado por". (D26)
- THE regra de repetição entre faixas SHALL ficar escrita na página: a faixa de preço e os selos são listas diferentes, com títulos que deixem isso claro. A regra final de faixas vem da spec `precos-revisao-dos-mecanismos`. (D27)
- THE preço zero SHALL ter um termo só na interface. (D28)

### 5. Lote busca (área `common`)
- THE busca SHALL ter limiar de relevância: termo sem ocorrência no índice SHALL mostrar "Nenhum resultado" e sugestões de caminho. (D09)
- THE resultado com o termo inteiro SHALL vir antes do resultado que só casa o prefixo. (D10)
- THE páginas de área SHALL não aparecer no topo por casarem com o próprio cabeçalho ou menu. (D11)
- THE trecho do resultado SHALL vir do corpo da nota, sem rótulos de campos colados, aliases em slug ou tipo cru. (D12)
- THE página de busca SHALL usar o mesmo cabeçalho e tema das páginas internas, e o formulário SHALL usar o estilo do kit. (D13)

### 6. Lote i18n (áreas `common` e `conteudo`)
- WHEN a página em `/en` mostra texto em português por fallback THE elemento que contém esse texto SHALL ter `lang="pt-BR"`. (D14)
- THE nome de raia, rótulo de nó e descrição de cartão sem overlay em inglês SHALL sair com `lang="pt-BR"`, e a contagem de rótulos sem tradução SHALL entrar num relatório. Traduzir os rótulos fica fora desta spec. (D15)
- THE troca de idioma SHALL levar o hash da página (raia, tarefa, busca do Catálogo) para a página do outro idioma. (D16)

### 7. Lote conteúdo (área `conteudo`)
- THE texto do guia SHALL citar retorno e condição pelo rótulo, nunca no formato `«id_cru»`. O `validate` SHALL recusar id de nó, retorno ou condição entre aspas angulares no texto. (D05)
- THE ritos de programa (`rito_pi_planning`, `rito_inspect_adapt`) SHALL ter `acontece_em` só em nós da demanda `programa` (decidido em 2026-12-07: PI Planning em `prg_pla_t1` e `prg_pla_t2`, Inspect & Adapt em `prg_aco_t2`; ampliado pelo dono em 2026-12-08 a todos os ritos de nível programa: Pre-PI em `prg_pla_t1`, Iterações do time e ART Sync em `prg_aco_t1`, Solution Demo e PI Retrospective em `prg_aco_t2`), não em nó de uma feature ou de um bug. O check `flows` SHALL recusar rito de `nivel: programa` ligado a nó de demanda. (D29)
- THE aviso de correção SHALL ser dividido em duas subtarefas: o dev passa ao suporte a nota `aviso_de_correcao` e o suporte avisa quem reportou, incluindo duplicados (D9, decidido em 2026-12-05; antes: trocar só o responsável da subtarefa). Nenhuma subtarefa SHALL ter como responsável o papel que ela mesma avisa. O check `flows` SHALL recusar subtarefa cujo rótulo avisa um papel que é o próprio responsável. (D30)
- THE linhas de tabela com o mesmo produto SHALL virar uma só, com um arquivo de preço; a empresa SHALL apontar para a nota de empresa que existe. O check `duplicates` SHALL comparar também `url` normalizada das linhas de tabela. (D24)
- THE check `estilo` SHALL recusar `` `= this. `` em `content/` e o smoke SHALL procurar `= this.` no HTML gerado. A correção do conteúdo é da `sessao-editorial` (lote 0). (D01)
- THE smoke SHALL procurar valor de `familia` e id de variação crus nas páginas de padrão, depois do lote 0 da `sessao-editorial`. (D02)

## Dependências

- `sessao-editorial`: o lote 0 dela (D01 e D02) é feito nesta spec desde 2026-12-07, por decisão do dono. Ela segue dona do conteúdo em rascunho publicado sem aviso e dos erros factuais.
- `precos-revisao-dos-mecanismos`: regra das faixas de preço e de freemium. D27 e D28 seguem a regra que sair de lá.
- Spec de selos: critério de "Essenciais", "Melhor custo-benefício" e "Qualidade máxima" (D27).
- Spec de jargão: nota de RACI e dos demais termos (afeta a ordem de D10).

## Fora do escopo

- Erros factuais de conteúdo e migração de estado editorial (`sessao-editorial`).
- Preço, unidade e plano (`precos-revisao-dos-mecanismos`).
- Traduzir os rótulos do guia para inglês.
- Visão por papel, caminho mínimo e modo plantão (spec de experiência por papel).
- Lacunas de conteúdo por papel (`lacunas-por-papel`).
