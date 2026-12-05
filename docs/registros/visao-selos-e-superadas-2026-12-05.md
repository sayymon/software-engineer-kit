# Selos de recomendação: decisões superadas pela D18 e abertura da spec dedicada

Estado: rascunho, para revisão do dono. Data: 2026-12-05.

Origem: `docs/registros/decisoes-do-dono-2026-12-05.md` (D16, D18, D19) e `docs/registros/lote-de-decisoes-pendentes-2026-12-05.md` (seção "Avisos de conflito"). Specs lidas: `.kiro/specs/criterios-de-recomendacao/requirements.md`, `.kiro/specs/precos-revisao-dos-mecanismos/requirements.md` e `tasks.md`, `.kiro/specs/lacunas-por-papel/areas/arquitetura.md`. Nada foi editado nas specs nem no conteúdo.

## 1. O que a D18 muda, em uma frase

A D18 (decisões do dono, tabela da seção 1) tira os selos de recomendação das ferramentas da tela e manda tratar o tema numa spec dedicada. Isso torna parte das decisões abertas inútil agora, mas não todas: o que é regra de dados ou conteúdo (esquema de antipadrão, preço comparável) não depende de o selo estar na tela.

Duas distinções ajudam a decidir:

- Selo visual (faixas "Essencial", "Melhor custo-benefício", "Qualidade máxima", "menor preço" como rótulo): fora da tela por D18.
- Dado que alimenta o selo (destaques, evidências, preço por plano): continua existindo. O requisito 6 da spec `criterios-de-recomendacao` já previa esconder "não verificado" ("Sem recomendação verificada nesta faixa"); a D18 estende o esconder a tudo.

## 2. As sete decisões

### 2.1 criterios-de-recomendacao 1: destaque sem critério na tela (A sai da faixa, B rótulo, C apagar)

1. Significado depois da D18: a pergunta era como mostrar o destaque sem critério. Evidência: "Destaque sem critério verificado na tela" e o requisito 6 ("a faixa SHALL mostrar só destaques verificados"). Com a faixa inteira fora da tela, a pergunta "o que aparece" some. Sobra a pergunta "o que fazer com o dado": 3.523 de 3.579 destaques sem critério (tabela "Situação medida").
2. Destino: descartar como decisão de tela. A sobra (apagar ou manter o dado) vai para a spec de selos.
3. Recomendação: spec de origem recomendava A (sai da faixa, fica na lista neutra). Proposta: descartar; a D18 já faz o efeito de A em todos os destaques. Manter o dado e decidir na spec de selos.
4. Risco: decidir C (apagar) agora perde a pista de onde revisar e o dado que a spec de selos e os agentes de revisão usariam. Decidir B contraria a D18. Risco de descartar: baixo.

### 2.2 criterios-de-recomendacao 3: modelo pode ser "Essencial"?

1. Significado: regra de quando o rótulo é válido para modelo. Evidência: tabela de critérios por tipo, linha Modelo: "Essencial: Não se aplica (decisão 3)"; decisão 3 recomenda A porque modelos trocam de geração em meses e não há pesquisa de adoção citável (não verificado).
2. Destino: adiar para a spec de selos. Sem selo na tela, a regra não muda nada visível.
3. Recomendação: spec de origem recomendava A (modelo nunca Essencial). Proposta: adiar e carregar A como hipótese de partida.
4. Risco: baixo. Decidir B agora cria um critério de adoção que o kit não sabe sustentar; o dano só aparece quando o selo voltar.

### 2.3 criterios-de-recomendacao 4: forma da opinião negativa (A cautela e evitar, B só evitar, C quatro anéis)

1. Significado: é a pergunta central da spec dedicada. A opção C é, quase literalmente, o Radar da ThoughtWorks que o dono citou. Evidência: decisão 4 cita "o radar de tecnologia do levantamento (`referencias-e-concorrentes`, item 12)"; o levantamento registra o Radar como "Opinião clara: adotar, testar, evitar" (linha 651) e o consultou em 2026-12-04 (item 12). A recomendação A se apoiava em "o kit não acompanha experimentos de times", que é justamente o que uma fonte externa tipo radar passaria a fornecer. A premissa muda com a D18.
2. Destino: adiar para a spec de selos, com a premissa reaberta.
3. Recomendação: spec de origem recomendava A. Proposta: adiar e não herdar A, porque o argumento contra C caiu se o radar externo entrar como fonte.
4. Risco: decidir A agora trava o vocabulário antes de avaliar o radar e muda esquema (nível, critério, alternativas) e a validação que "falha quando item evitar tem destaque". Retrabalho de esquema se a spec de selos escolher C. Alto.

### 2.4 criterios-de-recomendacao 5: margem de empate em "Qualidade máxima"

1. Significado: detalhe do critério de um selo. Evidência: requisito 4 ("empate dentro da margem declarada") e decisão 5 (campo novo na nota do benchmark). Só existe se "Qualidade máxima" continuar como selo.
2. Destino: adiar para a spec de selos.
3. Recomendação: spec de origem recomendava A (margem por benchmark na nota). Proposta: adiar; se o selo de qualidade virar sinal de fonte externa, a margem pode nem existir.
4. Risco: médio-baixo. Decidir A cria um campo no esquema do benchmark que pode ficar sem uso; a área de IA (IA-1, IA-5) também lê esses benchmarks e não deve ser travada por isso.

### 2.5 precos-revisao-dos-mecanismos 5: selo "menor preço"

1. Significado: a regra de correção (comparar só mesma medida e período) permanece. Evidência: requisito 3 ("THE rótulo menor preço SHALL aparecer só num grupo com dois ou mais itens comparáveis"), que a spec já escreve, e a tarefa 8 da lista de tarefas. O que fica aberto é só "selo ou ordenação sem selo". Com selos fora da tela, o selo é descartado por consequência e a ordenação por preço comparável fica.
2. Destino: parcialmente decidida pela D18. Manter a comparação por mesma unidade (já é requisito) e tratar o rótulo como parte da spec de selos. A tarefa 8 pode seguir sem o rótulo.
3. Recomendação: a spec de origem não tem recomendação. Proposta: opção "ordenação sem selo" agora, e o rótulo "menor preço" volta, se voltar, pela spec de selos como lista de preço (a spec `criterios-de-recomendacao` já diz, requisito 4, que "Mais barata" é lista de preço, não selo).
4. Risco: baixo. Decidir "manter o selo" contradiz a D18; o erro é reversível, porque o cálculo por plano não muda. O risco real é a tarefa 8 esperar essa resposta sem necessidade.

### 2.6 arquitetura AQ2: tipo `antipadrao` (A tipo novo, B marca em padrão)

1. Significado: a decisão tem duas camadas. (i) Conteúdo: notas de antipadrão com sintoma, causa, consequência, saída e `corrigidoPor` (requisito A2 de `arquitetura.md`). (ii) Selo "a evitar" com alternativa, que a spec cita ("A opção A conversa com a direção 7 do dono (spec de selos)"). Só a camada (ii) depende de selos.
2. Destino: não depende dos selos na camada de conteúdo. Evidência: o requisito A2 e as tarefas A2 e A3 de `arquitetura.md` falam de sintoma, causa, saída e padrões que corrigem, sem citar selo. A dependência declarada ("A3 depende de A2") é interna, e a nota final só lista selos como dependência de A6 na opção B. O requisito 7 de `criterios-de-recomendacao` diz que o antipadrão usa o mesmo componente de tela do "a evitar", mas isso é consumo, não pré-requisito. Manter como está, destravando as tarefas A2 e A3, e deixar a ligação com o componente de "a evitar" para a spec de selos.
3. Recomendação: a spec de origem recomendava A "junto com a spec de selos". Proposta: A, decidida agora, sem esperar a spec de selos, porque o conteúdo agnóstico é valioso por si (ensina o que não fazer) e o campo `corrigidoPor` já cumpre o papel de alternativa. Ajustar o texto para tirar "junto com a spec de selos".
4. Risco: se a spec de selos escolher outra forma para alternativa, o campo `corrigidoPor` pode precisar de ajuste de nome (migração pequena, poucas notas: seis no primeiro conjunto). Decidir B (marca em `padrao`) mistura "faça" e "evite" num tipo só, conforme a própria spec. Risco de decidir A agora: baixo. Observação: é decisão que muda esquema, então continua a voltar ao dono uma a uma (D19).

### 2.7 arquitetura AQ4: stacks (A duas notas, B uma nota com preenchimento calculado)

1. Significado: a recomendação B tem dois pedaços. (i) Separar arquétipo de preenchimento e trocar `obrigatorio` por `necessario` (requisito A5, ligado a D6 por porte). (ii) Calcular as três faixas por slot a partir do catálogo. Evidência: `lib/catalog/schema/stacks.ts` linhas 13 a 15 (`maisBarata`, `custoBeneficio`, `qualidadeMaxima`, até 3 itens cada, escolhidos à mão: 504 escolhas, segundo `criterios-de-recomendacao`). A faixa "mais barata" depende de preço (spec de preços), a de custo-benefício e a de qualidade máxima dependem de destaques verificados, que a D18 tira de cena.
2. Destino: dividir. O pedaço (i) não depende de selos. O pedaço (ii) fica adiado para a spec de selos, só nas faixas `custoBeneficio` e `qualidadeMaxima`. A nota de A6 na própria spec já admite: "na opção B, das specs de preço e de selos".
3. Recomendação: spec de origem recomendava B. Proposta: manter B, com a ressalva de que o preenchimento das duas faixas qualitativas fica fora até a spec de selos; a "mais barata" calculada segue o mesmo caminho dos preços. Se o dono quiser o arquétipo citável fora da stack (jornadas), A, como a spec ressalva.
4. Risco: decidir B sem a ressalva cria slots que leem destaques escondidos e ficam vazios (hoje só 24 de 170 categorias teriam faixa preenchida, segundo a spec de critérios). Decidir A dobra notas e adia a correção da contradição com a regra de preço calculado. Risco de manter B com ressalva: médio, porque muda o modelo de dados das stacks (17 notas, 149 slots), por isso volta ao dono uma a uma. Não verificado: quantas stacks hoje têm slots com valor em `custoBeneficio` e `qualidadeMaxima` que fariam diferença visível (a spec cita 187, 182 e 135 escolhas por faixa, medidas em 2026-12-04, sem checagem nova aqui).

## 3. Resumo da tabela

| Decisão | Depois da D18 | Destino | Opção de cada spec |
|---|---|---|---|
| criterios 1 | Pergunta de tela some; sobra manter ou apagar o dado | Descartar a de tela, dado vai para selos | Spec: A; proposta: descartar |
| criterios 3 | Regra de rótulo para modelo | Adiar | Spec: A; proposta: adiar com A como hipótese |
| criterios 4 | Vira a pergunta central da spec de selos; premissa contra C caiu | Adiar | Spec: A; proposta: adiar sem herdar A |
| criterios 5 | Critério de um selo que pode nem existir | Adiar | Spec: A; proposta: adiar |
| precos 5 | Comparação por unidade fica; selo cai | Decidida em parte | Spec: sem recomendação; proposta: ordenação sem selo |
| AQ2 | Conteúdo independe de selo; só o componente "a evitar" depende | Manter, destravar A2 e A3 | Spec: A com selos; proposta: A agora |
| AQ4 | Estrutura independe; faixas qualitativas dependem | Dividir | Spec: B; proposta: B com ressalva |

## 4. Spec dedicada de selos

### 4.1 Nome sugerido

`recomendacao-e-selos` (alternativas: `selos-de-recomendacao`, `opiniao-do-kit`). O nome atual `criterios-de-recomendacao` pode ser mantido e reescrito, em vez de abrir uma nova pasta, para não quebrar as referências que as outras specs já fazem a ela (`precos-revisao-dos-mecanismos`, `arquitetura`, `ia`, `tech-lead`). Decisão do dono: reescrever a existente ou abrir nova e marcar a atual como `superada`.

### 4.2 O que entra

1. Estado atual: selos fora da tela (D18), dados preservados. Primeira tarefa é o próprio efeito de D18 no site, com os dados mantidos, para os agentes e a spec poderem trabalhar. Evidência de onde cortar: tabela "Onde as faixas aparecem" (página da categoria, modal, painel da tarefa, stacks, API) em `criterios-de-recomendacao/requirements.md`. Não verificado: se a API deve manter os campos de faixa por compatibilidade (ADR 0005, v1).
2. Relatório `relatorio:destaques` (requisito 1 da spec atual), que não depende de tela.
3. Catálogo de critérios com evidência, papel que decide e validade (requisitos 2, 3 e 5 da spec atual), reaproveitados.
4. Agentes de revisão, priorizados (D18): quais papéis revisam (o requisito 5 já define o papel como o mais frequente nas subtarefas que usam a categoria), com o agente propondo e o dono aprovando pelo merge. Não verificado: quais agentes entram primeiro; sugestão é começar pelas categorias mais usadas nos fluxos, como a spec atual já ordena.
5. Fontes externas tipo radar (Radar da ThoughtWorks, item 12 do levantamento, consultado em 2026-12-04): como entram (como evidência `independente`, como sinal de relatório ou como anel mostrado). A licença de republicação é "não verificado" e deve ser lida antes de copiar qualquer classificação, na mesma linha da decisão 6 da spec atual.
6. Opinião negativa (decisão 4 de criterios), incluindo a pergunta dos quatro anéis.
7. Selo de curadoria como componente de tela: o selo "rascunho ou curado" da D16 pertence à spec `sessao-editorial`. A spec de selos reaproveita o componente, não o redefine.
8. Volta dos selos à tela: critério de saída, ou seja, quando um selo está pronto para voltar (por exemplo, só o que passou por critério verificado e agente revisor, por categoria).

### 4.3 O que fica fora

- Estado editorial e selo de curadoria (D16): `sessao-editorial`.
- Regra de unidade e período do preço, faixa de preço, freemium: `precos-revisao-dos-mecanismos`. A spec de selos só consome o preço comparável.
- Esquema e conteúdo dos antipadrões: `areas/arquitetura.md`, A2. A spec de selos define o componente "a evitar" e a regra de alternativa.
- Campo `recomendacao_padrao` das técnicas: área do Tech Lead (TL-2). Só compartilha o formato de evidência.
- Comparação de modelos e latência: área de IA (IA-1, IA-2).
- Mudanças no decisor: `decisor-no-site`.

### 4.4 Requisitos de abertura (propostos)

1. THE spec SHALL declarar `Estado: rascunho` e citar a D18 como origem, e tratar a spec `criterios-de-recomendacao` como base (reescrita ou superada).
2. THE primeira entrega SHALL tirar da tela todos os selos de recomendação (categoria, caso de uso, modal, painel da tarefa, stacks) mantendo os dados e o `validate` verde; qualquer campo da API que mude SHALL seguir o ADR 0005.
3. THE spec SHALL fixar a quais decisões herdadas responde: critérios 3, 4, 5 e a parte de dado da 1; precos 5 (rótulo); a parte de selos de AQ2 e AQ4.
4. THE spec SHALL definir o que é fonte externa de opinião, sua licença de uso e como se cita (fonte e data, regra de "Dados com fonte e data" do `AGENTS.md`), e marcar o que não foi confirmado como "não verificado".
5. THE spec SHALL nomear os agentes que revisam recomendações, com `atuacao_de_agente` e limites de autonomia lidos em `content/guide/catalogos/papeis.yaml`, e o rito de aprovação em lote (D19), com ressalva de que decisão que muda modelo de dados ou comportamento visível volta ao dono.
6. THE spec SHALL declarar o critério de volta de cada selo à tela, medido (cobertura de categorias com faixa verificada), com meta numérica para o dono aprovar. Não verificado: qual meta.
7. THE tarefas SHALL manter conteúdo de critério agnóstico (sem ferramenta, empresa ou versão), conforme `.kiro/steering/conteudo-agnostico.md`, e o texto sem travessões nem emojis.
8. THE spec SHALL fechar a DT-13 (`docs/registros/dividas-tecnicas.md`) ou reclassificá-la, porque o aviso de destaques sem critério deixa de ter efeito visível.

### 4.5 Ordem em relação às demais specs

1. Primeiro, e já: esconder os selos (tarefa pequena, pode sair antes da spec reescrita) e AQ2 (conteúdo de antipadrões, independente).
2. `precos-revisao-dos-mecanismos`: segue em paralelo; tarefas 7 a 11 não dependem de selo, só o rótulo da tarefa 8 muda.
3. `sessao-editorial`: antes ou junto, porque define o selo de curadoria (D16) que a spec de selos reutiliza (o lote 1 de correções de `api_transacional_eventos` também é pré-requisito de A6 de arquitetura).
4. Spec de selos: depois das duas acima e antes do preenchimento das stacks (A6 de arquitetura, pedaço calculado) e antes de `lacunas-por-papel/ia` usar os critérios de modelo.
5. `decisor-no-site`: independente.

## 5. Não verificado

- Se a API do catálogo e o modo estático do site ainda expõem campos de faixa que quebrariam ao esconder selos (não foi lido o código do site nesta análise).
- Licença e forma de uso do Radar da ThoughtWorks para citar a classificação (o levantamento só registra consulta em 2026-12-04).
- Contagens da spec de critérios (3.579 destaques, 504 escolhas de stacks) são de 2026-12-04, não foram refeitas.
- Se o PR #152 (D14) cria dependência de `porte` nos selos: não lido.
- Que agentes devem revisar primeiro: proposta, sem decisão do dono.
