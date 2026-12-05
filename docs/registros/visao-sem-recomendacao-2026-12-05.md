# Seis decisões abertas, com opções e recomendação

Estado: rascunho, para revisão do dono. Data: 2026-12-05. Somente análise: nenhuma spec nem conteúdo foi alterado.

Fontes lidas: `.kiro/specs/precos-revisao-dos-mecanismos/requirements.md` e `design.md`, `.kiro/specs/lacunas-por-papel/areas/pm.md`, `docs/registros/decisoes-do-dono-2026-12-05.md` (D5, D14, D17, D18, D19, D23), `docs/registros/lote-de-decisoes-pendentes-2026-12-05.md`, `lib/catalog/schema/planos.ts`, `lib/catalog/precos/licencas-precos.ts`, `site/src/catalog/render/catalog-api.ts`, `site/src/catalog/render/preco.ts`, `content/guide/raias-comuns.yaml`, `content/guide/demandas/feature.yaml`. Nenhuma fonte externa foi usada. Os números da spec de preços são da linha de base de 2026-12-04 e não foram remedidos aqui.

Regra de classificação (D19): muda o modelo de dados ou algo visível ao usuário, vai ao dono. Interno, entra no lote.

## Preços 1: unidade como par `medida` e `periodo` ou lista fechada

Estado atual: `lib/catalog/schema/planos.ts` tem `UNIDADES_DE_PRECO` com 22 valores, já misturando medida e período (`usuario-mes`, `usuario-ano`, `gb-hora`, `workspace-mes`, `zona-mes`) e três unidades sem medida (`mes`, `ano`, `hora`). O rótulo vem de `unidade.<id>` em `site/src/common/i18n/pt-BR.json` e `en.json`. A comparação em `site/src/catalog/render/preco.ts` e `classificacao-preco.ts` agrupa por `unidade`.

| Opção | Consequência concreta |
|---|---|
| A. Par `medida` e `periodo` (design.md, Fase 1) | `Plano` em `planos.ts` troca `unidade` por dois campos; todos os 1536 planos migram (design.md, "Migração"); `UNIDADES_DE_PRECO` vira duas listas; as chaves i18n `unidade.*` viram duas famílias ou uma composição ("usuário por mês"), que em en e pt-BR exige regra de concordância (não verificado como ficaria); `schema/api/` muda de versão (ADR 0005). A chave de comparação `medida/periodo` permite comparar `host/mes` com `host/ano` depois de converter, o que a lista não permite. |
| B. Lista fechada crescendo (`conta-mes`, `host-mes`, `recurso-mes`, `no-mes`, `execucao-minuto`) | Mudança mínima em `planos.ts` (acrescenta valores e retira `mes`); só os 170 planos com `mes` migram, e 56 deles sem observação ficam "não verificado"; i18n ganha uma chave por valor. Cada valor novo exige código e tradução. Conversão mensal para anual fica em tabela à mão, valor a valor. |

Recomendação: B agora, com a lista nomeada por `<medida>-<periodo>` para poder virar par depois sem perder dado, porque o ganho do par (comparar entre períodos) só aparece com a conversão anual, que a decisão 2 resolve de outro modo, e a migração de 1536 planos mais a versão nova da API pesam mais do que 170 planos.

Risco se errar: escolher A cedo demais gasta uma migração e uma versão de API para um benefício que ninguém usa; escolher B e precisar de A depois repete a migração, mas o nome `<medida>-<periodo>` a torna mecânica. O risco real de B é a lista crescer sem freio, que o relatório `--mecanismos` e o check `precos` contêm.

Destino: interno, vai ao lote. O dono não vê o esquema, só o rótulo, que fica igual. A parte visível (rótulos novos como "por host por mês") é consequência, não escolha. Atenção: a spec manda a amostra de 30 produtos propor a resposta (requisito 1); a recomendação acima vale até essa amostra chegar e deve ceder se a amostra achar mais de cerca de 10 medidas novas (limiar meu, não verificado).

## Preços 2: preço anual na faceta de preço

Estado atual: `faixaDePreco` em `catalog-api.ts` (linhas 43 a 54) corta `precoDosPlanos` em 10 e 50 sem olhar a unidade. A spec mede 9 produtos com preço anual na mesma régua dos mensais (nota: no repositório há 9 arquivos com `usuario-ano` ou `ano`, contagem por grep, não conferida contra a medida da spec). Requisito 3 da spec já propõe "assinatura (conta e usuário por mês, com o anual convertido e marcado)".

| Opção | Consequência concreta |
|---|---|
| A. Converter para mensal (anual dividido por 12) e marcar | `faixaDePreco` ganha a conversão e o marcador; a página da ferramenta (`planosDaFerramenta`, `preco.ts`) mostra "equivale a US$ X por mês, cobrado por ano". Uma ferramenta de US$ 120 por ano cai em "até 10". Aparece o mesmo produto em faixa que ele não paga de fato num mês (o pagamento anual é maior). |
| B. Faixa própria "cobrança anual" | Novo valor em `FaixaDePreco`, novo rótulo i18n, nova opção no filtro; as 9 ferramentas saem das faixas mensais e ficam sem comparação com as outras. |

Recomendação: A com marcador visível, porque a faceta existe para responder "quanto custa por período" e a decisão 1 (B) já separa a unidade; faixa própria dilui nove itens num filtro a mais.

Risco se errar: A pode fazer a pessoa subestimar o desembolso inicial (paga o ano de uma vez); mitiga com o marcador. B esconde essas ferramentas de quem filtra "até 10".

Destino: dono. Muda o filtro que a pessoa usa (D19, comportamento visível).

## Preços 3: gratuito sob licença livre com oferta paga hospedada

Estado atual: `planoDeLicenca` em `lib/catalog/precos/licencas-precos.ts` cria um plano `gratuito` a partir da licença lida no GitHub ou no Hugging Face (881 produtos, segundo a spec). `Plano` em `planos.ts` já aceita vários planos por arquivo, com `nome` e `modelo` opcionais. `tools/precos/licencas.yaml` mapeia `produto` para `github`, um para um. Exemplo: `content/data/precos/*/posthog.json` tem hoje só o plano gratuito, lido do repositório, embora o produto tenha oferta hospedada (que a spec não confirma; preço de PostHog "não verificado" aqui).

| Opção | Consequência concreta |
|---|---|
| A. Um produto, dois planos | O arquivo do produto ganha o plano gratuito da licença (nome "Código aberto, autohospedado") e os planos da nuvem; `precos:licencas --gravar` continua gravando o gratuito sem mudar o formato; a classe `gratuito-com-pago` (design.md, "Classes de preço") sai do conjunto de planos; sem mudança de esquema. A nota fica uma só, como manda "um conceito, uma nota". |
| B. Dois produtos | Duas notas e dois arquivos de preço (por exemplo biblioteca e nuvem); `licencas.yaml` continua um para um; mas duplica o conceito, quebra "um conceito, uma nota" (`AGENTS.md`), e cada nota nova exige plano ou motivo em `sem-plano.json`. Comparação por categoria ganha um item a mais por caso. |

Recomendação: A, porque o esquema já comporta (vários planos, `nome` opcional) e preserva "um conceito, uma nota"; basta `precos:licencas` não sobrescrever planos pagos já gravados.

Risco se errar: com A, a automação da licença pode apagar ou ignorar planos pagos se mal escrita (requisito a acrescentar na spec: nunca remover plano que não seja o dele). Com B, proliferação de notas e links.

Destino: dono, pelo que a spec já classificou (modelo de dados e `precos:licencas`). Na prática A não muda o esquema; se o dono aceitar A como direção, a execução é interna.

## PM Q1: gate de resultado em `com_mon` ou só na feature

Estado atual: `com_mon` é chamada por sete demandas (`feature.yaml` linha 506, `bug.yaml` 1929, `migracao.yaml` 571, `seguranca.yaml` 1029, `infraestrutura.yaml` 430, `divida_tecnica.yaml` 601, `descontinuacao.yaml` 591). `com_mon_g2` ("A janela de validação terminou?") e `com_mon_t3` ficam em `content/guide/raias-comuns.yaml` (linhas 4284 a 4355), e a raia termina em `com_mon_e1` com `retorno: feature_validada` (linha 4360). A feature ramifica por esse retorno em `feat_orq_c18` (`feature.yaml` linhas 501 a 507): `feature_validada` vai a `feat_orq_e1`. Já existe raia `feat_ite` ("Analisar a reprovação e iterar", `feat_orq_c19`).

| Opção | Consequência concreta |
|---|---|
| A. Gate em `com_mon` (PM-3) | As sete demandas ganham iterar, pivotar e encerrar. Em bug, segurança, migração ou infraestrutura, "pivotar" e "aciona feature_ent_s0" não têm sentido. A `relatorio:fluxos` e o `guide:expected` mudam nas sete demandas (spec PM-3 exige "sem perdas para comum"); fecha o conflito C7 (nós tocados por várias áreas) em onda mais pesada. O retorno `feature_validada` já está nomeado para feature, sinal de que a raia tem dono implícito. |
| B. Gate só na feature, depois de `feat_orq_c18` | `com_mon` fica genérica e inalterada (só `metas_atingidas`); `feature.yaml` ganha o gate, a variável `decisao_pos_validacao` e as três saídas; o `descontinuacao.yaml` já existe para o encerrar, em vez de criar tarefa nova. Só `feature.yaml` e seus snapshots mudam. |

Recomendação: B, porque iterar e pivotar só fazem sentido para uma hipótese de produto, a `descontinuacao.yaml` já cobre o encerrar, e a raia comum permanece genérica (C7, menos nós em disputa entre áreas).

Risco se errar: com A, saídas sem sentido em demandas técnicas e snapshots em sete demandas. Com B, se outra demanda (por exemplo melhoria de experiência) validar hipótese de produto, não terá o gate; custo baixo, estende-se depois.

Destino: dono, muda o fluxo que a pessoa vê (D19).

## PM Q2: pivotar volta ao entendimento da mesma demanda ou abre demanda nova

A contradição está em `areas/pm.md`. PM-3 diz: pivotar é ligação `aciona` "para o entendimento (`feat_ent_s0`), com o aprendizado como entrada", e a Pergunta 2 diz: "A proposta abre nova, para o histórico ficar limpo". A própria PM-3 usa `aciona` para iterar em "uma nova demanda de feature (`feat_orq_s0`)".

Evidência no repositório: `feat_ent_s0` está na raia de entendimento da feature (`feature.yaml` linha 614), que é uma raia chamada dentro de `feat_orq`; voltar a ela na mesma demanda reabre uma demanda cuja entrega já foi lançada e monitorada (`feat_orq_c18`). `feat_orq_s0` (linha 125) é o início de uma demanda. A palavra `aciona` aparece nas duas saídas, o que no resto do guia designa demanda nova (não verificado em todos os usos; amostra: o próprio PM-3).

Opções:

| Opção | Consequência concreta |
|---|---|
| Mesma demanda | A demanda fica aberta por semanas ou meses após lançar; o histórico mistura dois ciclos; as métricas de ciclo e o `decisao_de_produto` ficam no mesmo registro. `feat_orq_e1` (fim) nunca fecha limpo. |
| Demanda nova (iniciando em `feat_ent_s0` ou `feat_orq_s0`) | A primeira demanda fecha com desfecho "pivotada"; a nova recebe o aprendizado como entrada (`decisao_de_produto`). Precisa de um novo desfecho no retorno da demanda e do campo único `desfecho_principal` (C5), que o dono já confirmou. |

Recomendação: demanda nova, e o texto que cede é o requisito PM-3 (linha "pivotar ... `aciona` para o entendimento (`feat_ent_s0`)"), que deve passar a dizer "abre nova demanda de feature começando no entendimento, com o aprendizado como entrada", porque iterar já abre demanda nova no mesmo requisito (coerência interna), a demanda original já foi entregue e monitorada, e a Pergunta 2 expressa a razão (histórico auditável) alinhada à exigência de `decisao_de_produto` auditável no próprio PM-3. A Pergunta 2 não muda.

Risco se errar: mesma demanda gera registro inflado e métricas de ciclo distorcidas; demanda nova perde a ligação se a ligação `aciona` não carregar a entrada (mitigação: a entrada `decisao_de_produto` e o link na nova demanda).

Destino: a escolha entre mesma demanda e nova muda o fluxo visível, então vai ao dono (D19) junto com Q1. Corrigir o texto de PM-3 é interno e entra no lote depois da resposta.

## PM Q3: mapa de calor e gravação de sessão, categoria ou funcionalidade

Estado atual: `ferramentas.yaml` tem `cf_analise_de_uso_do_produto` ligada a `categoria_catalogo: analytics_de_produto` (linha 78 a 80) e a spec PM-5 já fixa: "Mapa de calor e gravação de sessão SHALL entrar como funcionalidade de analytics de produto se o dono não quiser categoria própria". Evidência sobre as ferramentas: Hotjar teve categoria "não verificada" e o endereço redireciona para a Contentsquare (301, 2026-12-04); Mixpanel tem replay de sessão como parte do analytics (mesma tabela da spec); `amplitude.md` lista replay de sessão como funcionalidade. Ou seja, as ferramentas misturam analytics, replay e experimentos no mesmo produto.

| Opção | Consequência concreta |
|---|---|
| A. Funcionalidade de analytics de produto | O tipo `funcionalidade` já existe (`schema/json/funcionalidade.json`); nenhuma categoria nova nem `cf_` nova; Mixpanel, Amplitude e Hotjar caem na mesma categoria e a comparação por funcionalidade os distingue. Hotjar sem categoria confirmada não bloqueia. |
| B. Categoria própria | Nova categoria agnóstica, nova `cf_`, citações nas subtarefas; ferramentas que fazem os dois (Mixpanel) aparecem em duas categorias, enquanto a regra do kit é uma ferramenta, poucas categorias. Cada categoria exige nota agnóstica e passa pela sessão editorial. |

Recomendação: A, porque as ferramentas citadas combinam as duas funções no mesmo produto e uma categoria própria duplicaria entradas sem ganho de decisão para quem escolhe.

Risco se errar: A esconde ferramentas só de replay (quem busca "gravação de sessão" precisa achar pela funcionalidade, não pela categoria); revê-se depois sem migração pesada. B cria categoria vazia ou duplicada.

Destino: interno, entra no lote. Muda como a ferramenta é achada, mas a spec já o define como padrão e o dono ainda pode reabrir no PR. Se o dono quiser tratar a visibilidade na navegação por categoria como "visível", move para decisão individual (não verificado como a Home usa essas categorias).

## Resumo

| Id | Recomendação | Destino |
|---|---|---|
| Preços 1 | B, lista nomeada `<medida>-<periodo>`, até a amostra de 30 produtos | Lote |
| Preços 2 | A, converter para mensal e marcar | Dono |
| Preços 3 | A, um produto com dois planos | Dono (execução interna) |
| PM Q1 | B, gate só na feature | Dono |
| PM Q2 | Demanda nova; PM-3 cede | Dono |
| PM Q3 | A, funcionalidade | Lote |
