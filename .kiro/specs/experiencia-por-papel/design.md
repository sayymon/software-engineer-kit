# Design: experiência por papel

O design assume as recomendações da seção "Decisões para o dono" do `requirements.md`. Onde a decisão do dono for outra, a seção afetada muda antes do código.

## 1. Um módulo de lente, puro, em `lib/flows`

Tudo o que é regra de papel fica num módulo sem DOM, testável no Vitest, e o site só desenha.

`lib/flows/papel.ts` (novo):

| Função | O que faz |
|---|---|
| `letrasDoPapel(raci, papel)` | `'R' \| 'A' \| 'C' \| 'I' \| undefined`, com R antes de A (a mesma ordem do `letrasDe` de `site/src/flows/client/modal-itens.ts`, que passa a importar daqui) |
| `passosDoPapel(fluxo, grafo, papel)` | Lista ordenada dos passos em que o papel é R ou A, com as decisões em que `decisao.papel === papel`. Cada item: `{ id, tipo: 'tarefa' \| 'decisao', raia, letra, quando?, entradas, saidas, subtarefas }` |
| `ordemDasRaias(grafo)` | Ordem de execução das raias: a orquestradora primeiro; depois as raias na ordem em que os nós `chamada` da orquestradora as chamam (`raiaChamada`, ordenados por `ordem`); as raias não chamadas vão ao fim, pela `ordem` da raia |
| `contagemPorRaia(fluxo, papel)` | Passos do papel por raia, para as abas |
| `papeisComPasso(fluxo)` | Papéis com ao menos um R ou A na demanda, para o seletor (decisão 5) |

Dentro da raia, os nós seguem `ordem` do Modelo_de_Grafo (`lib/flows/schema/grafo.ts`), e as subtarefas, a `ordem` delas. Ordem por raia não é ordem global de execução, porque raias se chamam. O texto da vista diz isso ("na ordem em que a orquestração chama cada raia"), e a ordem global fica para quando o caminho mínimo existir.

Conversão de id: `idDaEntidadeDoPapel(idDoGuia)` e o inverso entram em `lib/flows/guide/entities.ts`, que já define a regra do sufixo (`seguranca` vira `seguranca_papel`). Nenhum outro arquivo monta o sufixo.

## 2. Estado e memória do papel

- **Fluxo.** `EstadoDoFragmento` (`site/src/flows/client/state.ts`) ganha `papel?: string` e `vista?: 'passos'`. `lerEstado` lê `papel=` e `vista=`; `normalizarEstado` descarta um papel que não está em `fluxo.papeis` (precisa do fluxo, então a validação do papel fica na ilha, depois do `carregarFluxo`, e o módulo de estado só guarda a string). `serializarEstado` escreve `papel` depois de `persp`. `vista=passos` entra com `pushState`, como as views.
- **Memória.** `site/src/common/scripts/papel.ts` (novo, ao lado de `search.ts`, sem `node:*`): `CHAVE_PAPEL = 'software-engineering-kit:papel'`, `lerPapelGuardado`, `guardarPapel`, `papelEfetivo(daUrl, urlNomeou)`. Mesma estrutura e mesma tolerância a armazenamento bloqueado de `site/src/flows/client/perspectiva.ts`. Fica em `common` porque fluxo, catálogo, jornadas e Home leem a mesma chave.
- **Troca de demanda.** `trocarDemanda` (`site/src/flows/client/island.ts`) leva o `papel` para a nova rota no hash. As outras chaves continuam sendo descartadas, como hoje.
- **Entre áreas.** O armazenamento leva o papel de uma área para outra. Os links que o próprio kit monta com lente (página do papel para o fluxo, cartão da Home) põem `#papel=` na URL. O menu global não muda.
- **Indicador.** `site/src/common/scripts/indicador-papel.ts` desenha "Vendo como: QA" com botão "Ver tudo", que limpa URL e armazenamento. Ele só aparece quando há lente.

## 3. Página da demanda

Servidor (`site/src/flows/render/flow.ts`, `ilhaDoDiagrama`):

- A `.flow-toolbar` ganha, depois do `#flow-demanda`, o `<label for="flow-papel">` e o `<select id="flow-papel" data-flow-papel>`. As opções saem de `fluxo.papeis` na ordem de `papeis.yaml`: "Todos os papéis", um `<optgroup>` com os papéis que têm passo (com o número, por exemplo "QA (25)") e outro "Só consultado ou informado". A contagem é calculada no build com `passosDoPapel`.
- Ao lado das abas de view, um botão `aria-pressed` "Meus passos" (`data-flow-vista-passos`), desabilitado sem papel.
- Uma região viva `<p role="status" data-flow-papel-status>` fora do palco.

Cliente:

- `site/src/flows/client/lente.ts` (novo) aplica a lente depois de cada desenho, sem redesenhar o Mermaid: percorre os `[data-id][role="button"]` do palco e põe `data-papel-letra="R|A|C|I"` ou `data-papel-fora`. O CSS faz o resto. O `aria-label` do nó ganha o sufixo "você faz" ou "você aprova". Com isso, trocar o papel não paga o custo do `completo` com subtarefas (cerca de 10 s, comentário em `island.ts`).
- Esmaecer: o nó fora do papel perde saturação no preenchimento (`filter: grayscale(1)`) e ganha borda tracejada. O texto não muda de opacidade: o nó segue clicável e precisa de 4,5:1. A marca do papel é um selo com a letra, desenhado como `::after` do grupo do nó quando o SVG permitir e, se não, como camada HTML posicionada pelo `getBBox`, a ser decidido no spike da tarefa 3.
- Abas: `site/src/flows/client/raias.ts` acrescenta o número de passos do papel ao rótulo de cada aba de raia (`<span class="flow-tab__conta">3</span>` com texto acessível "3 passos seus"). O resumo da raia marca o papel escolhido com `<mark>`.
- Perspectiva Texto: `site/src/flows/client/perspectives/texto.ts` recebe o papel no `EstadoDiagrama` (campo novo `papel?`) e prefixa cada linha do papel com a letra em texto.
- Modal: `papeisComLetra` (`site/src/flows/client/modal-conteudo.ts`) põe `aria-current="true"` e a classe de marca na linha do papel escolhido.
- Sem passo na demanda: a região viva e um aviso acima do palco listam as demandas em que o papel tem passos (números calculados no build e entregues num `data-` da ilha, para não buscar outras 11 APIs).

### Vista "Meus passos"

- `site/src/flows/client/passos.ts` (novo) desenha `<ol class="flow-passos">` a partir de `passosDoPapel`. Grupo por raia (`<li>` com `<h3>` da raia e `<ol>` interno). Item: rótulo do passo, letra por extenso ("Faz", "Aprova"), `quando` ("só quando ..."), "Recebe" e "Entrega" com os nomes dos dados, e dois botões: "Abrir" (põe `no=` no estado, o mesmo evento do diagrama) e "Ver no diagrama" (usa `planejarDestaque` de `site/src/flows/client/destaque.ts` e sai da vista).
- As decisões do papel entram na posição do nó de decisão, com o rótulo "Você decide" e a pergunta (`rotulo` da decisão).
- A vista toma o lugar do palco (`#flow-panel`), não abre por cima. O foco vai para o `<h2>` da vista. Voltar do navegador sai dela.
- Impressão: `@media print` esconde barra, palco e legenda e deixa a lista.
- Em tela de até 48rem com papel escolhido, a ilha abre em `vista=passos` quando a URL não nomeia `view` nem `vista`.

## 4. Caminho mínimo (pela decisão 3, opção a)

- Guia: cada demanda ganha `desfecho_principal: <id de um fim da orquestradora>` em `content/guide/demandas/<id>.yaml`, com entrada no `schema/flows.schema.json`. A API do fluxo acompanha sozinha (`paraOGuia`, `docs/arquitetura/api.md`, "Partes do guia no fluxo").
- Derivação em `lib/flows/caminho.ts`: o caminho mais curto no grafo de cada raia, do início até o fim que retorna para o desfecho (pelos `retorno` dos fins e pelas `arestas`), entrando nas raias chamadas pelos nós `chamada` do trajeto. Subtarefa com `quando` sai.
- Check novo `caminho` no `validate`: o `desfecho_principal` existe, é um `fim` da orquestradora e é alcançável a partir do início.
- No site: um botão `aria-pressed` "Caminho mínimo" ao lado de "Meus passos", com estado `min=1` na URL. Ele aplica a mesma marca de esmaecer da lente e, junto com o papel, corta a lista para a interseção.
- O preenchimento das 12 demandas é editorial (tarefa 9), com revisão do dono, porque escolher o desfecho principal é decisão de processo.

## 5. Página do papel

O tipo `papel` hoje usa o renderizador genérico (`site/src/flows/render/notas.ts`, `papel: { facts: ['atuacao_de_agente', 'exemplo', 'responsabilidades'], rels: ['relacoes'] }`). Ele ganha um renderizador próprio, `site/src/flows/render/papel.ts`, que monta as seções do requisito 2 a partir do `SiteIndex` e dos fluxos (a mesma fonte de `site/src/flows/render/api.ts`, para os números baterem):

| Seção | Fonte |
|---|---|
| Meus passos por demanda | `passosDoPapel` por demanda, em `<details>` abertos para as três demandas com mais passos |
| Decisões que são minhas | `decisoes[].papel` |
| Recebo e entrego | `entradas` e `saidas` dos passos do papel, sem repetição |
| Ferramentas que uso | correlação derivada (seção 6), agrupada pela categoria de fluxo (`cf_*`), com o link "ver no Catálogo" já filtrado |
| Técnicas | `tecnicas` dos passos do papel |
| Skills | `papeis` declarado nas skills (o que já existe) |
| O que estudar | jornadas, competências e certificações com o papel (seção 7) |
| Ritos | ritos cujos nós incluem passos do papel |
| Referenciado por | o bloco atual, recolhido |

`atuacao_de_agente` passa por i18n (`f.atuacao_de_agente.execucao` e demais) em vez de sair cru. O índice `/flows/papeis/` mostra a matriz papel por demanda com o número de passos, com cada célula ligada ao fluxo com lente.

## 6. Correlação ferramenta, caso de uso e papel

`lib/catalog/papeis-derivados.ts` (novo), chamado por `site/src/catalog/render/catalog-api.ts` no mesmo ponto onde entra o `faixaPreco`:

1. Percorre os nós e subtarefas de cada fluxo (a mesma estrutura do `api/flows/<id>.json`).
2. Para cada categoria de fluxo citada, junta os papéis R e A do passo em dois mapas: categoria do Catálogo (`categoria.catalogo.id`) para papéis e ferramenta direta (`categoria.ferramentas[].id`) para papéis. Para técnicas, o mapa sai de `tecnicas` do passo.
3. Papéis de uma ferramenta: os diretos mais os das categorias da nota. De um caso de uso: os das categorias da nota. De uma categoria: os dela.
4. Cada ligação guarda `{ demanda, passo, categoria }`, e só o resumo vai para o catálogo (`facetas.papeis` com ids de entidade). O motivo completo vai para o detalhe, numa chave opcional `motivosPapel` do item, que é acréscimo ao contrato.

Números de hoje (build de 2026-12-04): 34 categorias de fluxo, todas com `catalogo`; 163 de 605 ferramentas com papel; 55 de 131 casos de uso; 141 de 175 categorias de ferramenta sem nenhum passo.

Limite conhecido: a derivação pela categoria herda a imprecisão que o QA achou (a técnica de mutação sugere Jest porque a categoria é "testes"). Por isso o site mostra o motivo e escreve "usada por" e nunca "recomendada para". A ordem do grupo "Usadas nos seus passos" conta primeiro as ligações diretas.

Catálogo, cliente (`site/src/catalog/client/`):

- `island.ts` põe o seletor de papel na barra, ligado à faceta `papeis` (`facetas.ativar('papeis')`, como já faz com `categorias`). O hash continua no formato do catálogo (`#papeis=dev`). Na montagem, o papel guardado vira esse filtro quando a URL não traz filtro de papel.
- `lista.ts` abre o grupo "Usadas nos seus passos" quando há papel.
- `modal.ts` mostra "Usada por" e "Para".

Relatório: `tools/relatorio-fluxos/index.ts` (o do `npm run relatorio:fluxos`) ganha a seção "Correlação com papéis", também na saída `--json`.

## 7. Jornadas

- `lib/journeys/schema/jornadas.ts`: `papeis: wikilinks.optional()` em `Jornada` e `Certificacao`. O `perfil` fica opcional até a migração e sai na tarefa 10.
- `site/src/journeys/render/jornadas.ts` põe `data-papeis` em cada cartão, e `site/src/journeys/client/island.ts` ganha o seletor de papel, com o estado no fragmento como os filtros `emissor` e `area` (`site/src/journeys/client/state.ts`).
- Com papel escolhido, a ilha mostra dois grupos: "Para QA" e "Para todos".

## 8. Home, popup, preferências e porta do iniciante

- Decisão do dono em 2026-12-07 (requisitos 12 e 13): a primeira cena da Home não muda. O papel é perguntado por um popup e editado numa engrenagem de preferências. O texto anterior, com a grade de cartões na cena 1, fica superado.
- `site/src/common/scripts/preferencias.ts` (novo): lê e guarda as preferências, com a versão das perguntas já respondidas ou ignoradas, para que uma pergunta nova possa reabrir o popup. Usa a chave do papel da seção 2.
- Popup: `<dialog>` não modal, aberto por temporizador de cerca de 10 s só na Home e só sem resposta guardada. Não move o foco ao abrir.
- Engrenagem: botão com nome acessível "Preferências", ao lado do idioma (na Home, junto de PT e EN; nas páginas internas, junto do ícone de idioma), que abre o mesmo formulário.
- "Comece por aqui": item na lista `MAPAS` de `site/src/common/render/layers.ts`, primeiro da seção "Mapas do kit", apontando para `/comece/`.
- Página nova `/[locale]/comece/` (`site/src/pages/[locale]/comece.astro`), com os quatro blocos do requisito 8. A demanda sugerida é a menor com Dev: documentação (26 nós, 11 passos de Dev) ou bug, a escolher na tarefa 11 com o dono. O link entra como `/flows/<demanda>/#papel=dev&min=1`.
- Decidido em 2026-12-05 (D21): a trilha é a jornada `jornada_primeiros_passos`, que aponta para `competencia_fundamentos` no nível `fundamental`. A interface lê o campo `niveis` da competência e monta o checklist por nível, do iniciante ao topo da carreira técnica, sem fixar a quantidade de níveis (a spec de cargos define os nomes acima de avançado).
- Os itens da trilha de fundamentos saem de `competencia_fundamentos` e ganham links para notas existentes (`configurar_git_github`, `fazer_code_review`, `depuracao_e_correcao_de_bugs` e as de testes em `content/pt-BR/fundamentals/testing/`). O que não tem nota aparece como "ainda sem nota no kit", com link para abrir a issue `lacuna`.

### Contexto e catálogo (D14, D20, D32)

- O filtro lê as variáveis `porte`, `ponto_de_partida`, `jurisdicao` e `estrutura_do_time` dos dados do guia (campo `por_contexto` do gateway, relatado pelo PR #152 da sessão novas-demandas, não verificado por esta sessão). O texto do kit não ganha "se for freelance"; a condição vive nos dados (D4).
- O seletor de papéis lê os papéis de `papeis.yaml` e a condição por `porte`: o DPO só entra quando `porte` é média ou grande (D32). Nenhum número de papéis fica em constante.
- No catálogo, o design fica mais limpo, com menus laterais ("referenciado por") e o como fazer em categoria e ferramenta. A chave `software-engineering-kit:papel` e as preferências decidem o que aparece primeiro (D20). Selos de recomendação ficam fora da tela (D18) e o selo de curadoria entra (D16).
- Histórico: o texto original desta seção mencionava 16 papéis e 12 cartões na Home.

## 9. Acessibilidade

| Critério WCAG 2.2 | Como a spec cumpre |
|---|---|
| 1.4.1 Uso de cor | Letra R ou A no nó, borda tracejada no esmaecido, sufixo no nome acessível |
| 1.4.3 e 1.4.11 Contraste | Texto do nó sem perda de opacidade; o teste mede o contraste do esmaecido no tema claro e no escuro |
| 2.4.3 Ordem de foco | "Meus passos" é `<ol>` no fluxo do documento; o foco vai ao título da vista ao abrir |
| 2.4.7 Foco visível | Os botões novos usam o anel de foco que o painel da tarefa já tem |
| 4.1.2 Nome, função, valor | `<select>` nativos com `<label>`; "Meus passos" e "Caminho mínimo" com `aria-pressed` |
| 4.1.3 Mensagens de status | Região viva anuncia papel e número de passos |
| 2.3.3 e `prefers-reduced-motion` | Trocar papel não anima |

Paleta: a marca do papel usa uma cor e um padrão (selo com letra). A cor é conferida com simulação de protanopia, deuteranopia e tritanopia no Playwright (emulação de `vision deficiency` do Chromium), e a letra garante a leitura mesmo sem a cor.

## 10. Medição

`tests/browser/medicao-papel.spec.ts`, na lista `MEDICAO` de `tests/areas.ts`. Para cada caso (Dev no bug, QA na feature, SRE no incidente, PM na feature):

- Interações da Home até a lista ordenada dos passos do papel naquela demanda. Antes: o script segue o caminho atual (Home, Fluxos, índice de papéis, página do papel) e registra que a lista é alfabética e mistura demandas, ou seja, que o alvo não existe. Depois: Home, cartão do papel, item da demanda.
- Nós no palco visíveis sem esmaecer na primeira tela da demanda.
- Tempo até a lista visível, só como registro, sem meta.

Saída em `docs/registros/spikes/papel/baseline.json` (antes) e `docs/registros/spikes/papel/depois.json`, com data e commit.

## 11. Testes

- Vitest, área `flows`: `passosDoPapel`, `ordemDasRaias`, `papeisComPasso`, a conversão de id, o estado com `papel`, `vista` e `min`, e a derivação do caminho mínimo.
- Vitest, área `catalog`: `papeis-derivados` com um fluxo de fixture, incluindo o motivo e o caso da ferramenta sem passo.
- Vitest, área `journeys`: schema com `papeis` e filtro da ilha.
- Playwright, áreas `flows`, `catalog`, `journeys` e `home`: escolher papel, trocar de demanda e manter o papel, Voltar sai de "Meus passos", URL copiada reproduz a visão, sem JS a página do papel mostra os passos, contraste do esmaecido, região viva.

## Verificação

Para cada PR: `npm run validate`, `npm test`, `npm run build`, `npm run smoke` e a área de navegador afetada. O contrato da API só cresce (valores e campos opcionais), então o `schema:gen` muda o `catalog.v1.json` sem versão nova.
