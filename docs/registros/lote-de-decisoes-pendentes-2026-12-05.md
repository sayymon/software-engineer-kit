# Lote de decisões pendentes das specs

Estado: rascunho, para revisão do dono. Data: 2026-12-05.

Origem: levantamento das seções "Decisões para o dono" (ou "Perguntas para o dono") das specs listadas abaixo, feito contra `docs/registros/decisoes-do-dono-2026-12-05.md` (D1 a D27). Nenhuma spec foi editada. As recomendações são copiadas dos arquivos das specs, sem acréscimo.

Critério de classificação (D19):

- LOTE: ajuste interno, não muda esquema, nomes, papéis nem o que a pessoa vê.
- DONO: muda esquema, nomes ou papéis, ou comportamento visível. Volta ao dono uma a uma.

Na dúvida, o item foi classificado como DONO.

## Contagens

| Total de decisões abertas | LOTE | DONO | Já decididas (fora da contagem) |
|---|---|---|---|
| 57 | 22 | 35 | 1 (escala E-2, por D24) |

| Spec | Abertas | LOTE | DONO |
|---|---|---|---|
| sessao-editorial | 6 | 3 | 3 |
| criterios-de-recomendacao | 6 | 2 | 4 |
| precos-revisao-dos-mecanismos | 6 | 2 | 4 |
| referencias-e-concorrentes | 5 | 4 | 1 |
| glossario-de-engenharia | 6 | 1 | 5 |
| areas/iniciante | 4 | 2 | 2 |
| areas/arquitetura | 4 | 1 | 3 |
| areas/pm | 4 | 1 | 3 |
| areas/qa | 0 | 0 | 0 |
| areas/ia | 5 | 2 | 3 |
| areas/escala | 3 | 2 | 1 |
| experiencia-por-papel | 7 | 1 | 6 |
| correcoes-da-avaliacao | 1 | 1 | 0 |

Sem decisões abertas: `areas/qa.md` (só requisitos e tarefas) e a spec `glossario` (não existe; o tema está em `glossario-de-engenharia`).

Legenda de conflito: "cobre" quer dizer que D1 a D27 já decide o ponto; "conflito" quer dizer que a recomendação diverge de uma decisão fechada ou de um aviso de D1 a D27; "toca" quer dizer que há relação a conferir.

## sessao-editorial

Arquivo: `.kiro/specs/sessao-editorial/requirements.md`. Toca D16 (selo rascunho ou curado) em todas.

| Id | Pergunta | Recomendação da spec | Classe | Nota |
|---|---|---|---|---|
| 1 | O que fazer com o campo `publico` (A tirar, B manter como "aparece no site", C derivar do `status`) | A. Dois campos de estado sem definição já divergem (220 itens da feature com `publico: true` e `status: rascunho`) e o site não usa nenhum | DONO | Muda esquema. Toca D16 |
| 2 | Estado dos nós dos fluxos (A por nó, B herdado da demanda) | B. A revisão é da demanda inteira e 2.866 linhas iguais escondem o que importa. Exige mudar o esquema dos derivados | DONO | Muda esquema. Toca D4 (condição nos dados) |
| 3 | Para que serve `revisado` (A passo intermediário, B aprovado com pendência registrada) | B. O merge já é o aceite do dono | DONO | Muda o significado de um estado visível. Conflito possível com D16, que prevê dois selos (rascunho ou curado) |
| 4 | Onde fica o registro da revisão (A campos na nota, B livro de lotes em `content/data/editorial/lotes/`) | B. Evita repetir a data em milhares de linhas e guarda a evidência | LOTE | Armazenamento interno. A data exibida no site não muda de forma |
| 5 | Fonte para itens do guia (A técnica, artefato e rito exigem `fonte_ids`; B dispensa; C exige tudo) | A. Técnica e artefato são conhecimento de fora; o nó do fluxo é desenho do kit | LOTE | Regra de validação, esquema já tem `fonte_ids` |
| 6 | Selo de tradução no `/en/` em fallback | Fica para a spec de i18n; esta só garante o mesmo estado editorial nos dois idiomas | LOTE | Adiamento |

## criterios-de-recomendacao

Arquivo: `.kiro/specs/criterios-de-recomendacao/requirements.md`. D18 tirou os selos de recomendação da tela e mandou tratar o tema em spec dedicada (priorizar agentes de revisão e fontes externas como o Radar da ThoughtWorks). Todas as decisões abaixo tocam D18 e a spec pode ser reescrita; a aprovação em lote vale só como direção.

| Id | Pergunta | Recomendação da spec | Classe | Nota |
|---|---|---|---|---|
| 1 | Destaque sem critério verificado na tela (A sai da faixa e fica na lista neutra, B fica com rótulo, C apagar) | A. Com B, 98% dos selos carregariam o mesmo aviso; com C perde-se a pista de onde revisar. Só 24 das 170 categorias teriam faixa preenchida | DONO | Comportamento visível. Toca D18 (selos já saem da tela) e D16 |
| 2 | Os 2.372 destaques de caso de uso (A manter fora da tela e revisar, B apagar num PR só) | B. Nenhum tem critério, vieram de migração mecânica; revisar custaria cerca de 40 lotes de 60. O git guarda a lista | LOTE | Dado fora da tela por D18. Apagar é reversível pelo git. Toca D18 |
| 3 | Modelo pode ser "Essencial"? (A não, B sim com critério de adoção) | A. Modelos trocam de geração em meses e não há pesquisa de adoção com método que o kit possa citar (não verificado) | DONO | Regra de selo visível. Toca D18 |
| 4 | Forma da opinião negativa (A `cautela` e `evitar`, B só `evitar`, C quatro anéis) | A. O kit não acompanha experimentos de times, então "experimentar" e "avaliar" não teriam evidência | DONO | Muda esquema e vocabulário. Toca D18 (a fonte externa tipo radar entra na spec dedicada) |
| 5 | Margem de empate em "Qualidade máxima" (A margem fixa por benchmark na nota, B sem margem) | A. Diferença de 1 ponto em benchmark saturado não separa qualidade | DONO | Campo novo na nota do benchmark. Toca D18 |
| 6 | Republicar número de medição independente de terceiros (A com fonte e data se a licença permitir, B só o link) | A depois de ler a licença de cada fonte; até lá, B. A licença do site do item 45 do levantamento está "não verificado" | LOTE | Regra de uso de fonte, sem esquema novo |

## precos-revisao-dos-mecanismos

Arquivo: `.kiro/specs/precos-revisao-dos-mecanismos/requirements.md`. A seção traz só as perguntas, sem recomendação escrita. O `design.md` descreve primeiro a opção A da decisão 1 (par `medida` e `periodo`), mas sem declarar recomendação. Os requisitos mandam a amostra de 30 produtos propor a resposta das decisões 1 a 4 (`docs/registros/reviews/precos-exploracao.md`).

| Id | Pergunta | Recomendação da spec | Classe | Nota |
|---|---|---|---|---|
| 1 | Formato da unidade: par `medida` e `periodo` ou lista fechada crescendo | Sem recomendação (o design desenha primeiro o par) | DONO | Muda esquema e migração de planos |
| 2 | Preço anual na faceta: converter para mensal e marcar, ou faixa própria | Sem recomendação | DONO | Comportamento visível |
| 3 | Gratuito sob licença livre com oferta paga hospedada: um produto com dois planos ou dois produtos | Sem recomendação | DONO | Modelo de dados. Toca `precos:licencas` |
| 4 | Completude: exigir todos os planos públicos só para pagos e freemium referenciados por fluxo ou stack, ou para todos | Sem recomendação | LOTE | Regra de validação. Esperar a amostra de 30 produtos |
| 5 | Selo "menor preço": só com dois ou mais comparáveis, ou ordenação sem selo | Sem recomendação | DONO | Visível. Toca D18 (selos fora da tela) |
| 6 | Lista de categorias em que o custo à parte é obrigatório | Sem recomendação (a lista vive em `lib/catalog/precos/`) | LOTE | Lista interna, citada no relatório |

## referencias-e-concorrentes

Arquivo: `.kiro/specs/referencias-e-concorrentes/design.md`, seção "Perguntas para o dono" (o `requirements.md` não tem seção de decisões).

| Id | Pergunta | Recomendação da spec | Classe | Nota |
|---|---|---|---|---|
| 1 | Opção C (estender `fonte-guia` e migrar o inline) ou só A (sem migrar) | C, em duas fases: primeiro o tipo e as 50 referências, depois a migração (a fase 1 não depende da 2) | DONO | Estende esquema e migra cerca de 330 notas. Toca a regra "Fonte só para origem de informação" de D21 |
| 2 | Um `fontes.yaml` ou pasta `fontes/` por grupo | Sem recomendação (o design mantém o arquivo único e cita a pasta "se o dono preferir arquivos menores") | LOTE | Layout de arquivo, lido pelo mesmo `load.ts` |
| 3 | Fonte de empresa com interesse comercial entra como `citada` ou só como `comparacao` | Proposta: só `comparacao`, salvo guia técnico com licença aberta | LOTE | Regra editorial |
| 4 | `npm run fontes:links` entra no agendamento semanal com `precos:fila` | Sem recomendação | LOTE | Operação |
| 5 | Referência descontinuada (Snyk Learn) fica como histórico ou sai | Sem recomendação | LOTE | Cadastro de uma fonte |

## glossario-de-engenharia

Arquivo: `.kiro/specs/glossario-de-engenharia/requirements.md`. A numeração na spec é 1 a 6.

| Id | Pergunta | Recomendação da spec | Classe | Nota |
|---|---|---|---|---|
| 1 | Tipo da nota de termo (a usar tipos existentes com `glossario: true`, b tipo `termo`, c arquivo único) | (a). Um conceito, uma nota | DONO | Campo novo no esquema das notas |
| 2 | Vocabulário próprio do kit (a seção "Como ler o kit", b notas de catálogo) | (a). Descreve o kit, não a engenharia | DONO | Texto novo visível. Toca D20 (como fazer e menus) |
| 3 | Força do check de termos (a estrito, b catraca, c só relatório) | (b) para o conteúdo, estrito para rótulos de interface | LOTE | Regra de validação |
| 4 | Ligação no texto do conteúdo (a só rótulos, b primeira menção ligada no build, c wikilinks gravados) | (b). Sem PR gigante, regra num lugar só | DONO | Comportamento visível em milhares de menções |
| 5 | Dica na interface (a só link, b link e popover nos rótulos densos, c popover em todos) | (b) | DONO | Comportamento visível |
| 6 | Publicação das notas de destino (a liga mesmo em rascunho, b só liga publicada) | (a), com o aviso de rascunho da spec editorial | DONO | Visível. Toca D16: o aviso passa a ser o selo de estado de curadoria |

## areas/iniciante

Arquivo: `.kiro/specs/lacunas-por-papel/areas/iniciante.md`.

| Id | Pergunta | Recomendação da spec | Classe | Nota |
|---|---|---|---|---|
| IN-1 | Onde mora Git (A nota abstrata "Controle de versão" mais nota de ferramenta `git`, B só o guia) | A. Respeita o conteúdo agnóstico e evita misturar conceito e configuração num guia de 698 linhas | LOTE | Notas novas dentro do esquema existente |
| IN-2 | Fonte da trilha (A jornada `jornada_primeiros_passos`, B competência `competencia_fundamentos`) | A. A competência é mapa sem ordem nem critério de saída | LOTE | Cobre D21 (a trilha é a jornada nova que aponta para a competência no nível `fundamental`). Divergência a ajustar: D21 mantém a competência com `niveis`, a recomendação diz "a competência ganha links, mas continua sendo o mapa" |
| IN-3 | Critério de saída por etapa (A campo `pronto_quando`, B texto livre) | A. Vira lista verificável na interface | DONO | Muda esquema `Jornada` |
| IN-4 | Prática dentro do kit (A seção "Pratique" em cada nota da trilha, B só cursos externos) | A, com B como complemento | DONO | Seção nova visível nas notas. Toca D1 (ouro é conteúdo de engenharia) |

## areas/arquitetura

Arquivo: `.kiro/specs/lacunas-por-papel/areas/arquitetura.md`.

| Id | Pergunta | Recomendação da spec | Classe | Nota |
|---|---|---|---|---|
| AQ1 | Onde mora o DDD estratégico (A abordagem `ddd_estrategico` mais padrão `bounded_context`, B só enriquecer a técnica) | A. O conceito precisa de nota que padrões e stacks possam ligar | LOTE | Notas novas em tipos existentes |
| AQ2 | Antipadrão como tipo (A tipo `antipadrao`, B marca em `padrao`) | A, junto com a spec de selos ("a evitar") | DONO | Tipo novo no esquema. Toca D18 (a spec de selos virou spec dedicada) |
| AQ3 | Decisor (A reversibilidade como sexto critério, subdomínio como entrada, custo de saída como evidência, B três critérios com nota, C só o aviso) | A, decidido dentro da spec `decisor-no-site` | DONO | Muda critérios e resultado visível do decisor |
| AQ4 | Stacks (A duas notas, B uma nota com preenchimento calculado pelo catálogo) | B. Tira a lista de "mais barata" escolhida à mão, que contradiz a regra de preço calculado. Se o dono quiser o arquétipo citável fora da stack, A | DONO | Muda o modelo de dados das stacks. Depende de preço e selos (D18) |

## areas/pm

Arquivo: `.kiro/specs/lacunas-por-papel/areas/pm.md`, seção "Perguntas para o dono". Nenhuma tem recomendação escrita; a Q2 traz só uma proposta. Inconsistência na própria spec: o requisito PM-3 diz que "pivotar" aciona `feat_ent_s0` (mesma demanda), enquanto a proposta da Q2 abre demanda nova.

| Id | Pergunta | Recomendação da spec | Classe | Nota |
|---|---|---|---|---|
| Q1 | O gate de resultado entra em `com_mon` (toda demanda que valida em produção) ou só na feature | Sem recomendação (o requisito PM-3 já o escreve em `com_mon`) | DONO | Muda o fluxo e variável nova `decisao_pos_validacao`. Toca D5 e D14 |
| Q2 | "Pivotar" volta ao entendimento da mesma demanda ou abre demanda nova | Sem recomendação; proposta: abre demanda nova, para o histórico ficar limpo (contradiz o texto de PM-3) | DONO | Comportamento do guia. Resolver a contradição antes |
| Q3 | Mapa de calor e gravação de sessão: categoria própria ou funcionalidade de analytics | Sem recomendação (o requisito diz funcionalidade se o dono não quiser categoria própria) | DONO | Muda a estrutura do catálogo |
| Q4 | Ferramentas de produto nesta área ou na spec `expandir-catalogo-ferramentas` | Sem recomendação | LOTE | Alocação de escopo |

## areas/qa

Arquivo: `.kiro/specs/lacunas-por-papel/areas/qa.md`. Sem seção de decisões nem perguntas. A única dependência declarada é D22 de `correcoes-da-avaliacao` (tarefa 3.4), que não é decisão para o dono. Nada a classificar.

## areas/ia

Arquivo: `.kiro/specs/lacunas-por-papel/areas/ia.md`.

| Id | Pergunta | Recomendação da spec | Classe | Nota |
|---|---|---|---|---|
| IA-1 | Onde mora a latência medida (A dado estruturado em `content/data/medicoes/`, B campos no modelo) | A. Depende de provedor e data; `precos:fila` já trata dado com data e validade | DONO | Novo conjunto de dados e check `medicoes` |
| IA-2 | Forma da comparação (A página própria, B tabela no catálogo, C só endpoint) | A. Precisa de colunas fixas e 60 linhas | DONO | Página nova visível. Toca D20 (catálogo mais limpo) |
| IA-3 | Onde ler a medição independente (A fontes públicas com método e licença lida, B o kit mede com chave própria) | A. B exige credencial e orçamento que o kit não tem | LOTE | Política de fonte. Toca `criterios-de-recomendacao` 6 |
| IA-4 | Re-eval na troca de modelo (A variável nova nas demandas feature e chore, B demanda própria) | A. A troca costuma ser parte de uma feature ou manutenção. Se `novas-demandas` abrir espaço, B pode ser revista | DONO | Variável nova no guia. Toca D14 e D17 (variação manual ou com IA) |
| IA-5 | Regra de aceite dos evals (A limite inferior do intervalo de 95%, B taxa observada) | A. Com B, 50 casos a 90% aceitaria um sistema que pode estar em 79% | LOTE | Conteúdo de técnica |

## areas/escala

Arquivo: `.kiro/specs/lacunas-por-papel/areas/escala.md`.

| Id | Pergunta | Recomendação da spec | Classe | Nota |
|---|---|---|---|---|
| E-1 | Onde vive o ciclo do programa (A só nos ritos pelo `seguinte`, B demanda nova) | A. O laço já está nos dados e um PI não é uma demanda | LOTE | Sem mudança de modelo. Toca C4 (ritos de programa, confirmado para revisar junto com tech-lead) |
| E-2 | Papéis de escala: nome e agente | DECIDIDA por D24: Scrum Master, dono de negócio do programa, arquiteto do programa e time de sistema, todos sem agente. A spec ainda escreve "coach do time" e "termo do framework como sinônimo" | decidida | Ajustar texto da spec e o requisito E6 conforme D24. Não reabrir |
| E-3 | Melhoria contínua em fluxo contínuo (A abrir `rito_retrospectiva` às duas cadências, B manter na revisão da entrega) | A. O Kanban Guide lido também lista retrospectiva de time | LOTE | Ajuste de dado de rito |
| E-4 | Tipos novos de ligação (A `encaminha` e `depende_de`, B só `encaminha`) | A. Se nenhum fluxo usar `depende_de` na execução, ele sai antes do merge | DONO | Muda esquema de ligações |

Tarefas dependentes: as áreas escala e tech-lead precisam ser revisadas juntas (C4); P8 de D (variável `estrutura_time` do incidente agora "Modelo de plantão") deve ser conferido.

## experiencia-por-papel

Arquivo: `.kiro/specs/experiencia-por-papel/requirements.md`. A tarefa 2 pede ao dono decidir estes sete itens. Todas as recomendações são "Recomendo". D1, D4, D14, D20 e D21 já mudam o contexto desta spec e o design deve ser revisto.

| Id | Pergunta | Recomendação da spec | Classe | Nota |
|---|---|---|---|---|
| 1 | Onde mora a experiência do papel (a enriquecer `/flows/papeis/<id>/`, b área nova `/papeis/<id>/`) | (a). A rota e os ids já existem; o menu ganha link para o índice | DONO | Visível. Toca D20 |
| 2 | Lembrar o papel (a só URL, b URL e armazenamento local) | (b), com a URL vencendo. Mesmo padrão da perspectiva | DONO | Visível. Toca D20 (perfil e preferências decidem o que aparece) |
| 3 | De onde vem o caminho mínimo (a declarado no guia por demanda, b `essencial: true` por nó, c heurística no site) | (a). Um campo por demanda, o resto derivado e conferido | LOTE | Cobre C5 (confirmado pelo dono: um campo só, `desfecho_principal`, definido uma vez) |
| 4 | Papel na Home antes ou depois dos fluxos (a antes, b depois) | (a). Quem chega não sabe por onde entrar | DONO | Visível. Conflito possível com D20 (manter a imersão da Home) |
| 5 | Quais papéis aparecem no seletor (a todos os 16, b só os com passo R ou A) | (b) no fluxo e (a) na Home e no Catálogo | DONO | Visível. Toca D4 (filtro por papel, porte e demanda), D15 e D24 (papéis novos: o total deixa de ser 16) |
| 6 | Lugar do iniciante (a página nova `/comece/`, b seção da Home) | (a), com cartão na Home | DONO | Visível. Toca D1 e D21 |
| 7 | Ferramenta fora de qualquer passo (a fica sem papel, b a nota declara `papeis`) | (a). As 442 ferramentas sem papel viram lista no relatório | DONO | Muda o que o catálogo mostra por papel. Toca D20 |

## correcoes-da-avaliacao

Arquivos: `.kiro/specs/correcoes-da-avaliacao/` (`tasks.md`, tarefa 1). Não há seção de decisões. Há uma revisão pedida ao dono.

| Id | Pergunta | Recomendação da spec | Classe | Nota |
|---|---|---|---|---|
| T1 | Revisar `defeitos.md` com o dono: severidade, D18, D21 e D28 (parciais) mantidos ou fechados, e a ordem dos lotes | Sem recomendação. Atenção: os ids D18, D21 e D28 da lista de defeitos não são as decisões D18, D21 e D28 do registro do dono | LOTE | Ordem e severidade de correção de defeitos |

## Itens DONO (35)

- sessao-editorial 1: tirar `publico` (recomendação A, muda esquema).
- sessao-editorial 2: estado do nó herdado da demanda (B, muda esquema dos derivados).
- sessao-editorial 3: `revisado` como "com pendência registrada" (B, conflito possível com D16).
- criterios-de-recomendacao 1: destaque sem critério sai da faixa (A, toca D18).
- criterios-de-recomendacao 3: modelo nunca "Essencial" (A, toca D18).
- criterios-de-recomendacao 4: opinião negativa em dois níveis `cautela` e `evitar` (A, toca D18).
- criterios-de-recomendacao 5: margem de empate por benchmark (A, toca D18).
- precos-revisao-dos-mecanismos 1: formato da unidade (sem recomendação).
- precos-revisao-dos-mecanismos 2: preço anual na faceta (sem recomendação).
- precos-revisao-dos-mecanismos 3: gratuito com oferta paga hospedada (sem recomendação).
- precos-revisao-dos-mecanismos 5: selo "menor preço" (sem recomendação, toca D18).
- referencias-e-concorrentes 1: estender `fonte-guia` e migrar o inline (C).
- glossario-de-engenharia 1: tipo da nota de termo (a, `glossario: true`).
- glossario-de-engenharia 2: seção "Como ler o kit" (a).
- glossario-de-engenharia 4: primeira menção ligada no build (b).
- glossario-de-engenharia 5: dica popover nos rótulos densos (b).
- glossario-de-engenharia 6: ligar notas em rascunho com aviso (a, toca D16).
- iniciante IN-3: campo `pronto_quando` (A).
- iniciante IN-4: seção "Pratique" nas notas (A, com B de complemento).
- arquitetura AQ2: tipo `antipadrao` (A).
- arquitetura AQ3: reversibilidade como sexto critério do decisor (A).
- arquitetura AQ4: stacks em uma nota com preenchimento calculado (B).
- pm Q1: gate de resultado em `com_mon` (sem recomendação).
- pm Q2: pivotar abre demanda nova ou volta ao entendimento (sem recomendação, contradição interna).
- pm Q3: mapa de calor e gravação de sessão, categoria ou funcionalidade (sem recomendação).
- ia IA-1: latência em `content/data/medicoes/` (A).
- ia IA-2: página própria de comparação de modelos (A).
- ia IA-4: variável de re-eval nas demandas feature e chore (A, toca D14 e D17).
- escala E-4: tipos de ligação `encaminha` e `depende_de` (A).
- experiencia-por-papel 1: enriquecer `/flows/papeis/<id>/` (a).
- experiencia-por-papel 2: lembrar o papel em URL e armazenamento local (b).
- experiencia-por-papel 4: pergunta do papel antes da cena dos fluxos na Home (a, conflito possível com D20).
- experiencia-por-papel 5: seletor só com papéis R ou A no fluxo (b, total de papéis muda por D15 e D24).
- experiencia-por-papel 6: página `/comece/` (a).
- experiencia-por-papel 7: ferramenta fora de qualquer passo fica sem papel (a).

## Avisos de conflito e dependência com D1 a D27

- D18 (selos de recomendação saem da tela) reabre o escopo de `criterios-de-recomendacao` inteira, de `precos-revisao-dos-mecanismos` 5 e de `areas/arquitetura` AQ2 e AQ4. Aprovar em lote só como direção para a spec dedicada.
- D16 (selo rascunho ou curado) pode contradizer `sessao-editorial` 3 (estado `revisado` como terceiro estado) e muda a decisão 6 do glossário.
- D21 cobre `areas/iniciante` IN-2. Resta ajustar a frase da recomendação sobre a competência.
- D24 cobre `areas/escala` E-2 e muda o requisito E6.
- C5 cobre `experiencia-por-papel` 3.
- D15 e D24 mudam o total de papéis (16) usado por `experiencia-por-papel` 5.
- D20 pode conflitar com `experiencia-por-papel` 4 (Home) e toca 1, 2 e 7.
- Nenhuma recomendação contradiz diretamente D8 a D13, D25 a D27 (que tratam de SRE, suporte, segurança, dados e tech lead).
