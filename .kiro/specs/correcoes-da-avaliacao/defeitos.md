# Defeitos da avaliação holística

Lista única dos defeitos e inconsistências levantados pelos 13 papéis em `docs/registros/reviews/avaliacao-holistica-por-papel.md`, conferidos pela QA em 2026-12-04.

## Como foi conferido

- Site: build servido em `http://127.0.0.1:4420` e o `site/dist/` da worktree (`docs/specs-pos-avaliacao`, base `e815b290`). Os dois deram o mesmo resultado nos itens conferidos nos dois.
- Navegador: Chromium do Playwright, viewports de 1400x900 e 390x844, com e sem `prefers-reduced-motion`. Scripts e capturas ficaram fora do repositório.
- Conteúdo: `grep` em `content/` e em `site/dist/`, leitura dos YAML do guia.
- Status da reprodução: **reproduzido** (visto no navegador ou no HTML gerado), **confirmado na fonte** (visto no conteúdo ou no código, sem depender da tela), **parcial** (parte do relato confirmada, parte não), **não reproduzido**.
- Severidade: **crítica** (impede o uso ou engana em decisão), **alta** (atinge muitas páginas ou quebra acessibilidade de nível A), **média** (atrapalha uma tarefa ou confunde), **baixa** (acabamento).
- Nenhum defeito foi classificado como crítico: todos têm contorno e nenhum leva a dado errado de preço ou segurança. Os erros factuais de conteúdo ficam fora desta lista (ver "Encaminhados").

## Defeitos

| Id | Descrição | Onde | Passos | Esperado | Obtido | Severidade | Origem | Reprodução |
|---|---|---|---|---|---|---|---|---|
| D01 | Consultas Dataview do Obsidian vazam como texto | 244 notas em `content/pt-BR/**` (146 fundamentos, 45 certificações, 36 guias, 17 stacks); ex.: `/pt-BR/fundamentals/data-structures/b_tree/` | Abrir a página | Descrição, família e exemplo da nota | `= this.descricao`, `Família: = this.familia`, `Exemplo: = this.exemplo` em `<code>` (7 ocorrências na página de B-tree; 1.748 no total) | alta | Dev, Arquiteta, IA | reproduzido |
| D02 | Valor de enum cru no campo família e ids crus em variações | `/pt-BR/fundamentals/patterns/*` (121 padrões; 76 com `distribuido-arquitetura`); variações `arq-*` em 18 páginas de padrão | Abrir `/pt-BR/fundamentals/patterns/cqrs/` | "Família: Arquitetura distribuída"; variação com nome e link | `Família distribuido-arquitetura`; `Variações arq-mensageria` sem link | média | Arquiteta | reproduzido |
| D03 | Ids crus nas setas do diagrama | `/pt-BR/flows/*` | Abrir `/pt-BR/flows/feature/` e ler os rótulos das arestas | Rótulo legível da condição ("Necessidade entendida") | Id da condição: 23 ids no feature (`necessidade_entendida`, `precisa_de_spike`), 11 no bug (`nao_reproduzido`), 6 no incidente | alta | Dev, QA | reproduzido |
| D04 | Ids crus dentro dos nós do diagrama de guia | `/pt-BR/guides/investigar_bug/` e demais guias com diagrama | Abrir o guia | Só o rótulo do passo | Rótulo com o id em negrito antes do texto (`dbg_orq_c1` + "Registrar o sintoma e o impacto") e arestas com ids (`sintoma_registrado`) | média | Dev, QA | reproduzido |
| D05 | Ids crus citados no texto do guia | `content/guide/demandas/*.yaml` e `raias-comuns.yaml` (13 arquivos), exibidos no painel e no playbook | Abrir o playbook de `bug_orq_c1` | Nome do retorno ("Não reproduzido") | 320 citações no formato `«nao_reproduzido» leva a ...` | média | QA | confirmado na fonte |
| D06 | Menu global anima sem parar e sem controle de pausa (WCAG 2.2.2) | Cabeçalho das páginas internas (variante palco de `Header.astro`) | Abrir `/pt-BR/catalog/` sem `prefers-reduced-motion` | Movimento que para em até 5 s ou botão de pausa | Animação `orbitar` (14 s e 18 s) em laço infinito; nenhum botão de pausa no cabeçalho. Com `reduce`, para | alta | Designer, QA | reproduzido |
| D07 | Item da área atual some do menu | Cabeçalho em `/pt-BR/catalog/` | Abrir o Catálogo e procurar o item "Catálogo" no menu | Item visível e marcado como atual | `aria-current` presente, largura 0 na tela | média | Designer, QA | reproduzido |
| D08 | Diagrama abre ilegível | `/pt-BR/flows/*` | Abrir o fluxo em 1400 px e em 390 px | Zoom inicial que permita ler os rótulos (perto de 100% ou ajuste por largura com piso) | 1400 px: 25% (feature), 32% (bug), 41% (incidente). 390 px: 25% (bug). O relato citava 42% | alta | Designer | reproduzido |
| D09 | Busca sem limiar de relevância | `/pt-BR/search/` | Buscar `xyzzyqwe` | "Nenhum resultado" | 47 resultados | alta | Dev, Designer, QA | reproduzido |
| D10 | Busca casa prefixo e ignora o termo inteiro | `/pt-BR/search/` | Buscar `RACI` e `gate` | Termo exato primeiro, ou aviso de que não há nota | `RACI`: 130 resultados, "Raciocínio" primeiro (não existe nota de RACI). `gate`: 175, gateways primeiro | média | Dev, Designer, QA | reproduzido |
| D11 | Páginas de área no topo de qualquer busca | `/pt-BR/search/` | Buscar qualquer termo | Resultados que contêm o termo | "Fluxos de demandas", "Jornadas e competências" e "Catálogo" nas 3 primeiras posições das três buscas | média | QA | reproduzido |
| D12 | Trecho do resultado é despejo do índice | `/pt-BR/search/` | Buscar `RACI` | Frase do corpo com o termo | Rótulos colados (`NívelcasoEixotarefaCaso macroIA aplicada e agentesCritério padrãolock-in`), aliases em slug, tipo em minúsculas (`padrao`) | média | Dev, Designer | reproduzido |
| D13 | Página de busca com outro cabeçalho e formulário sem estilo | `/pt-BR/search/` | Abrir a busca | Mesmo cabeçalho e tema das páginas internas | Cabeçalho claro (variante sem palco de `Header.astro`), campo, select e botão no estilo do navegador | média | Designer | reproduzido |
| D14 | Página em fallback no `/en` sem `lang` do conteúdo | `/en/**` (2.760 de 2.853 páginas) | Abrir `/en/fundamentals/patterns/cqrs/` | `<main lang="pt-BR">` quando o texto está em português | Aviso "This page has not been translated yet" aparece; `<html lang="en">` e `<main data-fallback="true">` sem `lang` (WCAG 3.1.2) | média | PM, Designer, QA | reproduzido |
| D15 | Abas e rótulos do fluxo em português no `/en` | `/en/flows/bug/` | Abrir o fluxo em inglês | Nomes das raias em inglês, ou marcados como português | "Orquestração do bug", "Reprodução", "Triagem e classificação" ao lado de "Overview" e "Full flow"; descrições do Catálogo em português | baixa | PM, Designer, QA | reproduzido |
| D16 | Troca de idioma perde o hash | Seletor de idioma do cabeçalho em fluxos e Catálogo | Abrir `/pt-BR/flows/teste_qa/#no=tqa_est_t1&exp=tqa_est` e trocar para EN | `/en/flows/teste_qa/#no=tqa_est_t1&exp=tqa_est` | Link estático `/en/flows/teste_qa/` (`here(other)` em `Header.astro`, sem script que copie o hash). No Catálogo, `#q=jest` também se perde | média | QA | reproduzido |
| D17 | Botões flutuantes cobrem os cartões | `/pt-BR/catalog/` | Abrir em 1400 px e em 390 px | Botões fora da área de conteúdo, ou conteúdo com espaço reservado | "Som" e "Filtros" fixos sobre o texto dos cartões nos dois tamanhos | média | Designer, QA | reproduzido |
| D18 | Termos animados da Home sobre o seletor de idioma no celular | `/pt-BR/` em 390 px | Abrir a Home e observar o canto superior | Seletor livre | Os termos passam por trás do seletor e se sobrepõem entre si; no instante medido (3 s) o seletor ficou no topo e clicável | baixa | Designer, QA | parcial |
| D19 | Contadores divergentes no Catálogo | `/pt-BR/catalog/` | Abrir o Catálogo | Um total, ou dois com rótulos que expliquem a diferença | "2315 itens" no título e "1955 de 1955 itens" ao lado da busca | média | Designer, QA | reproduzido |
| D20 | Dois sistemas de categoria no Catálogo | `/pt-BR/catalog/` | Abrir a barra lateral e o painel Filtros | Uma taxonomia | Barra lateral com as categorias por grupo e faceta de categoria com 178 valores (`api/facets.json`) | média | Designer, QA | reproduzido |
| D21 | Botões sem nome acessível e Filtros sem `aria-expanded` | `/pt-BR/catalog/` | Listar os botões visíveis pelo papel `button` | Todo botão com nome; Filtros com `aria-expanded` e `aria-controls` | 0 de 29 botões visíveis sem nome. Filtros tem `aria-expanded="false"`, mas não `aria-controls` | baixa | Designer | parcial (só falta `aria-controls`) |
| D22 | Ferramenta sugerida pela categoria, não pela técnica | Painel de `tqa_est_t1`, subtarefa `tqa_est_t1_st3` (Teste de mutação) | Abrir `/pt-BR/flows/teste_qa/#no=tqa_est_t1&exp=tqa_est` | Ferramenta da técnica (Stryker, que está no catálogo) | "Testes automatizados: Jest, JUnit 5, pytest", as mesmas da pirâmide de testes | média | QA | reproduzido |
| D23 | Valores crus de enum na tela | `/pt-BR/flows/papeis/*`, `/pt-BR/flows/artefatos/*`, painel da tarefa | Abrir um papel e um artefato | Rótulo ("Execução", "Ação", "Evidência", "Análise") | "Atuação de agente execucao" (11 páginas), "Tipo de artefato acao" (46), "evidencia" (9); no painel, "artefato · documento · analise" | média | Dev, Suporte, PM, Designer, QA | reproduzido |
| D24 | Drone duplicado no catálogo | `/pt-BR/tools/categories/ci_cd_deploy/` | Ler a tabela "Outras ferramentas" | Uma linha | "Drone CI" (empresa "Harness Inc", `content/data/tabela/a.json`) e "Drone" (empresa "Harness", `e.json`), com dois arquivos de preço | média | DevOps | reproduzido |
| D25 | Kiro IDE na categoria Infraestrutura como código | `/pt-BR/tools/categories/infraestrutura_como_codigo/` | Ler "Ferramentas por preço" | Só ferramentas de IaC | Kiro IDE em "Gratuitas, com camada paga" e em "Referenciado por". Causa: link para a categoria no corpo de `kiro_ide.md` (linhas 313 e 542) conta como pertença | média | DevOps | reproduzido |
| D26 | Postman e linguagens em "Clientes HTTP e API" | `/pt-BR/tools/categories/clientes_http_api/` | Ler a página | Categoria de bibliotecas só com bibliotecas, ou descrição que inclua clientes visuais | Descrição "Bibliotecas para consumir APIs HTTP", grupo Bibliotecas; Postman em Essenciais e Qualidade máxima; Java, JavaScript e Python listados como "Ferramenta" em "Referenciado por" | baixa | Dev | reproduzido |
| D27 | Mesmo item em várias faixas da categoria | `/pt-BR/tools/categories/ci_cd_deploy/` | Ler as faixas | Regra clara de quando um item aparece em mais de uma | Argo CD em Gratuitas, Essenciais e Melhor custo-benefício; act em Gratuitas e Melhor custo-benefício | baixa | Designer | reproduzido |
| D28 | Vocabulário de preço grátis inconsistente | Categoria CI/CD e nota de ferramenta | Comparar a faixa, a tabela e a nota do Argo CD | Um termo só | "Gratuitas" (faixa), "US$ 0" (tabela, 8 linhas) e "Gratuito" (nota). O termo "Grátis" do relato não aparece no build atual | baixa | Designer | parcial |
| D29 | Ritos de programa presos a nós de uma feature e de um bug | `content/guide/ritos.yaml` | Ler `acontece_em` | Ritos de programa ligados à cadência, não a um nó de uma demanda | `rito_pi_planning` em `[feat_orq_c6, com_set_t3]` (o mesmo do Sprint Planning); `rito_inspect_adapt` em `[com_mon_g2, bug_pre_t1]` | média | RTE | confirmado na fonte |
| D30 | "Avisar quem reportou e o suporte" com o suporte como responsável | `content/guide/demandas/bug.yaml`, `bug_ent_t6_st2` | Abrir o painel de `bug_ent_t6` | Responsável que avisa o suporte (Tech Lead ou Dev), com o suporte informado | `papel: suporte` na subtarefa que avisa o suporte; o checklist do playbook ("Avise o reporter e o suporte") e a pergunta de saída repetem | média | Suporte | confirmado na fonte |

## Reconferência de 2026-12-07

Build da `main` em `904e588e`, mesmo método (Chromium do Playwright em 1400x900, `grep` no `site/dist/` e no conteúdo). Decisões do dono no mesmo dia, na revisão da tarefa 1.

| Id | Situação em 2026-12-07 | Decisão |
|---|---|---|
| D01, D02 | iguais: `= this.` em 244 páginas; família crua em 76 padrões e `arq-` em 18 | o lote 0 da `sessao-editorial` passa a ser feito aqui, antes da regressão (tarefa 8) |
| D03 | igual: 52 ids crus nas arestas do fluxo de feature | lote fluxos |
| D05 | pior: 524 citações `«id»` (eram 320), com as demandas criadas depois | lote conteúdo |
| D06, D07 | iguais: `orbitar` com repetição infinita; item atual com largura 0 | lote interface comum |
| D08 | igual: o fluxo de feature abre em 25% | lote fluxos |
| D09, D10 | iguais: `xyzzyqwe` traz 53 resultados; `RACI` traz "Raciocínio" primeiro e `gate`, gateways | lote busca |
| D11 | resolvido sem PR desta spec: as páginas de área saíram do topo; `RACI` e `gate` abrem com notas de conteúdo | fechado em 2026-12-07 |
| D17 | mudou: no Catálogo só o botão "Filtros" fica fixo; "Som" não aparece fixo | conferir o "Filtros" no lote interface comum |
| D27 | encolheu: os selos saíram da tela (#167, D18 de `recomendacao-e-selos`); fica a repetição entre faixas de preço | reduzido à repetição entre faixas, segue esperando `precos-revisao-dos-mecanismos` |
| D29 | igual: `rito_pi_planning` em `[feat_orq_c6, com_set_t3]` e `rito_inspect_adapt` em `[com_mon_g2, bug_pre_t1]` | apontar para a demanda `programa`: PI Planning em `prg_pla_t1` e `prg_pla_t2`, Inspect & Adapt em `prg_aco_t2` |
| D06 | corrigido em #193 (2026-12-07): órbita como padrão, "Modo acessibilidade" nas preferências e `prefers-reduced-motion` deixam o menu estático | decisão do dono: manter a órbita com controle para parar |
| D07 | corrigido em #195 (2026-12-07): o item da área atual aparece com `aria-current`, parado e destacado | decisão do dono: mostrar o item |
| D03, D04, D08, D22, D23 | corrigidos em #187, #188 e #191 (2026-12-07) | lote fluxos fechado |
| D17, D21 | corrigidos em #200 (2026-12-08): os botões flutuantes do Catálogo ficam numa faixa opaca, com espaço reservado no fim; Filtros com `aria-controls` | lote interface comum |
| D18 | corrigido em #201 (2026-12-08): termos da Home abaixo do seletor de idioma e sem sobreposição entre si | lote interface comum fechado |
| D09, D10 | corrigidos em #204 (2026-12-08): termo sem palavra correspondente não traz resultado; palavra inteira antes do prefixo, com aviso quando só há prefixo | lote busca |
| D12, D13 | corrigidos em #206 (2026-12-08): trecho do corpo, sem ficha, etiquetas nem apelido repetido; busca no palco de listagem | lote busca fechado |
| D24, D29, D30 | corrigidos em #207 e #211 (2026-12-08; o #211 leva os demais ritos de programa para a demanda `programa`): Drone numa linha (com Encore e OpenAI Agents SDK, achados pelo `duplicates` por url); PI Planning e Inspect & Adapt na demanda `programa`; aviso dividido entre dev (nota ao suporte) e suporte (avisa quem reportou e os duplicados) | lote conteúdo |
| D05 | corrigido em #209 (2026-12-08): 524 citações `«id»` trocadas pelo rótulo do nó; o check `flows` recusa id entre «» | lote conteúdo fechado |
| D01, D02 | corrigidos em #213 e #214 (2026-12-08, lote 0 da `sessao-editorial`): nenhuma expressão Dataview no conteúdo nem no build; família com rótulo; variações com nome e link | lote Dataview |
| D14, D15, D16 | corrigidos em #215 (2026-12-08): conteúdo em fallback e rótulos do guia em en com `lang="pt-BR"` (corpo do painel na DT-29); troca de idioma leva o hash | lote i18n |
| D19, D20, D25, D26 | não corrigidos; a spec foi fechada em 2026-12-08 por decisão do dono | dívida DT-30 |
| D27, D28 | não corrigidos; dependem da regra de faixa e do selo | repassados à `precos-revisao-dos-mecanismos` (tarefa 8) e à `recomendacao-e-selos` |

## Encaminhados a outras specs

Aparecem na avaliação, mas a correção é de outra spec. Esta spec só registra a dependência.

| Item | Spec dona | Ligação com esta lista |
|---|---|---|
| Correção do Dataview (D01) e dos slugs de `familia` e `variacoes` (D02) | `sessao-editorial`, lote 0 | A correção mora lá. Aqui fica o teste de regressão no check `estilo` e a conferência no build |
| Conteúdo `status: rascunho` e `publico: false` publicado sem aviso, inclusive o fluxo `teste_qa` | `sessao-editorial` | Sem defeito de interface aqui |
| Erros factuais (OWASP LLM Top 10, CQRS, Event Sourcing, Singleton, Observer, stacks de RAG e de dados, `api_transacional_eventos`, SEV2, `resposta_a_incidentes`, Amplitude) | `sessao-editorial` | Nenhum |
| Freemium marcado como gratuito (GitHub Actions e Harness na faixa "Gratuitas" de CI/CD), unidades misturadas, planos incompletos | `precos-revisao-dos-mecanismos` | D27 e D28 dependem da regra de faixa que sair de lá |
| Selos com critério "não verificado" | spec de selos | D27 (Essenciais e custo-benefício) |
| Jargão sem nota (RACI, gate, playbook); não existe nota de RACI | spec de jargão | D10 deixa de achar "Raciocínio" quando houver nota de RACI |
