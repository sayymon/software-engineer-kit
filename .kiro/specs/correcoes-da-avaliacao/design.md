# Design: correções da avaliação

Cada lote é um PR, roda uma área de teste e segue a ordem: teste de regressão vermelho, correção, teste verde, linha do `defeitos.md` atualizada. Os caminhos abaixo foram achados com `grep` em 2026-12-04 e são o ponto de partida, não uma promessa: quem executa confere antes de mudar.

## Testes de regressão

| Defeito | Teste | Área |
|---|---|---|
| D01 | Caso no `tests/validate.test.ts` com nota plantada contendo `` `= this.descricao` ``; smoke procura `= this.` no HTML | conteudo |
| D02 | Smoke procura `>distribuido-arquitetura<` e `>arq-` nas páginas de padrão | conteudo |
| D03, D04 | `tests/browser/diagrama-ids.spec.ts` ganha a asserção: nenhum texto de aresta ou nó casa `^[a-z]+(_[a-z0-9]+)+$`; o `data-id` continua | flows |
| D05 | Caso no check novo de ids no texto, com `«nao_reproduzido»` plantado | conteudo |
| D06, D07 | `tests/browser/areas-menu.spec.ts`: animações do cabeçalho param em 5 s ou há botão de pausa; o item atual tem largura maior que zero | common |
| D08 | `tests/browser/diagrama-interacao.spec.ts`: zoom inicial maior ou igual ao piso em 1400 px e 390 px, para feature, bug e incidente | flows |
| D09 a D13 | Spec nova `tests/browser/busca.spec.ts`, registrada em `common.browser` | common |
| D14, D15 | Spec nova `tests/browser/idioma.spec.ts` (em `common.browser`) e caso em `tests/site/html.test.ts` | common |
| D16 | `idioma.spec.ts`: o link do outro idioma leva o hash depois de mudar a raia | common |
| D17, D18 | `tests/browser/telas-largas.spec.ts` e `home.spec.ts`: `elementFromPoint` no centro dos botões flutuantes não acha texto de cartão por baixo; o seletor de idioma fica no topo | common, experience |
| D19 a D21, D27, D28 | `tests/browser/catalogo-area.spec.ts` e `tests/facets/` | catalog |
| D22, D23 | `tests/browser/subtarefas.spec.ts` (mutação sugere ferramenta da técnica) e `tests/flows/` (nenhum enum cru no HTML de papel e artefato) | flows |
| D24 a D26 | `tests/site/catalog-api.test.ts`: Kiro IDE fora de IaC, linguagens fora da lista de ferramentas; `validate` com linha duplicada plantada | catalog, conteudo |
| D29, D30 | Casos no check `flows` (`tests/flows/`) com rito de programa e subtarefa plantados | flows |

## Lote interface comum

- **D06, D07**: a animação `orbitar` está em `site/src/common/styles/stage.css` e se aplica aos `li[data-satelite]` do `Header.astro` (variante palco). Proposta: a órbita roda uma volta e para, ou para ao receber foco ou hover, com um botão "Pausar movimento" no cabeçalho que grava a escolha em `localStorage` (preferência de interface, sem dado pessoal). O satélite da área atual não é escondido; recebe estilo de atual.
- **D17**: "Som" e "Filtros" são fixos no canto inferior. Proposta: padding inferior no conteúdo igual à altura dos botões, e "Som" recolhido a um ícone com nome acessível quando houver "Filtros" na mesma tela.
- **D18**: `z-index` da camada de termos abaixo do `nav.home-lang` e faixa superior sem termos no celular.
- **D21**: `aria-controls` no `[data-catalog-filter-toggle]`. O `visual-switch` sai vazio no HTML e recebe o rótulo por script: o teste confere o nome depois da hidratação.

## Lote fluxos

- **D03, D04**: o rótulo de aresta sai da `condicao` do `proximo` (id do retorno) em `site/src/flows/render/flow.ts`. Proposta: resolver a condição para o rótulo do nó `fim` com o mesmo `retorno` ou da variável, com o id em `data-id`. No guia, o nó leva `<small><b>id</b></small>` no rótulo Mermaid; o id sai do texto.
- **D08**: o zoom inicial vem do ajuste à largura em `site/src/flows/client/interaction.ts`. Piso proposto: 60% no desktop e 50% no celular, a medir com a captura dos três fluxos maiores antes de fixar.
- **D22**: hoje a coluna "Ferramentas" do mapa da tarefa lista as ferramentas da `categorias_ferramenta` da subtarefa. Proposta: a técnica ganha `ferramentas` (ids do catálogo) em `content/guide/catalogos/tecnicas.yaml`, ou a nota de ferramenta ganha `tecnicas`; o painel mostra primeiro essas e cai para a categoria só quando não houver nenhuma, com a frase "sem ferramenta ligada a esta técnica". Escolha do campo com o Arquiteto, porque mexe no contrato de conteúdo. **Decidido pelo dono em 2026-12-07:** a unidade menor aponta para a maior, sempre. A nota de ferramenta ganha `tecnicas` (ids das técnicas que ela executa); a técnica não lista ferramentas. O painel inverte a ligação no build.
- **D23**: os valores crus saem de `site/src/flows/render/notas.ts` e de `site/src/flows/client/modal-conteudo.ts`. Proposta: uma função de rótulo por enum, com as chaves em `site/src/common/i18n/*.json`, e um teste que varre o HTML dos papéis e artefatos atrás dos valores do enum.

## Lote catálogo

- **D19**: "2315 itens" conta entidades e "1955" conta itens do `api/catalog.json`. Proposta: mostrar só o total filtrável, ou "1955 itens no catálogo (2315 conteúdos no kit)".
- **D20**: a faceta `categorias` tem 178 valores porque junta categorias de ferramenta, de IA e de fundamento. Proposta: a faceta segue os grupos da barra lateral, e a barra é a mesma faceta em outra forma.
- **D25, D26**: a lista por preço e "Ferramenta" em "Referenciado por" em `site/src/catalog/render/preco.ts` e `notas.ts` usam a relação inversa calculada pelos links. Proposta: lista da categoria só pelo campo `categorias`; "Referenciado por" mostra os outros links sob "Citada em".
- **D27, D28**: títulos das listas separados ("Por preço" e "Selos do kit") e um termo para zero ("Gratuito"), com a regra final vinda de `precos-revisao-dos-mecanismos`.

## Lote busca

- Código em `site/src/common/scripts/search.ts` e `site/src/pages/[locale]/search.astro`, sobre o índice do Pagefind.
- **D09, D10**: descartar resultados abaixo de um limiar de score e ordenar com bônus para o termo inteiro. Limiar medido com uma lista de 20 consultas (10 com resposta esperada, 10 sem), guardada no teste. Medido em 2026-12-08: o score do Pagefind não separa os casos. Quando um termo não casa nada, o Pagefind encurta o termo até casar algo (`xyzzyqwe` casou "x", score 32), acima de um casamento por prefixo ("Raciocínio" para `RACI`, score 25). Decisão: classificar pelas palavras da página (`site/src/common/scripts/relevancia.ts`): todo termo como palavra inteira primeiro; todo termo só como início de palavra depois, com aviso quando não há palavra inteira; o resto sai. As 20 consultas ficam em `tests/browser/busca.spec.ts`.
- **D11**: `data-pagefind-ignore` no cabeçalho, no menu e no rodapé, para que as páginas de área não casem pelo próprio menu.
- **D12**: o trecho vem de `data-pagefind-body`, que hoje inclui a ficha de campos. Proposta: marcar a ficha com `data-pagefind-ignore` ou dar a ela `data-pagefind-meta`, deixando o corpo como fonte do trecho.
- **D13**: `search.astro` usa a variante sem palco do `Header.astro`. Proposta: passar a variante palco e os estilos de formulário do kit.

## Lote i18n

- **D14, D15**: o `Base.astro` já marca `data-fallback="true"` no `main`. Proposta: o mesmo lugar põe `lang="pt-BR"`. Para rótulos do guia sem overlay, o renderizador marca o elemento com `lang="pt-BR"`. Um relatório (`npm run relatorio:i18n` ou um caso no `relatorio:nivel`) conta os rótulos sem tradução.
- **D16**: script pequeno no cabeçalho que, no clique do link `hreflang`, copia `location.hash`. Os ids de nó e raia são iguais nos dois idiomas (ids ficam fora do overlay), então o hash vale do outro lado. A página da Ecossistema já usa `data-lang-link` e entra na mesma regra.

## Lote conteúdo

- **D05**: troca mecânica de `«id»` pelo rótulo do nó de fim de mesmo `retorno`, gerada por script e revisada no diff. Check novo, dentro do `flows`, que recusa id de nó, retorno ou condição entre `«»`.
- **D29**: `rito_pi_planning` e `rito_inspect_adapt` passam a apontar para nós da cadência de programa nas raias comuns. Se esses nós não existirem, o `acontece_em` fica vazio e a lacuna vai para a spec de escala em `lacunas-por-papel` (área RTE).
- **D30** (defeito; segue a decisão D9 do dono, 2026-12-05: duas subtarefas, o dev passa a nota `aviso_de_correcao` e o suporte avisa quem reportou, incluindo duplicados; o texto abaixo guarda a opção original, mais estreita): `bug_ent_t6_st2` passa a `papel: tech_lead` (ou `dev`), com o suporte como informado. O campo `informado` existe hoje no nó (8 usos) e não na subtarefa: ou o suporte vai para o `informado` do nó `bug_ent_t6`, ou o esquema da subtarefa ganha o campo (`lib/flows/schema/guide.ts`). O checklist e a pergunta seguem. Confirmar com o agente de suporte. O check procura subtarefa cujo rótulo cita o próprio papel responsável como destinatário.
- **D24**: `drone` (a.json) e `drone-ci-cd-e-depl` (e.json) viram uma linha, com a empresa ligada a `harness_inc`; o arquivo de preço que sobra é o de `harness-inc/drone.json`. O check `duplicates` passa a comparar `url` sem barra final.
