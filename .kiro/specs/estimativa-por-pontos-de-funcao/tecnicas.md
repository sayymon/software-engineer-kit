# Técnicas de medição e estimativa de software

Estado: rascunho. Pedido do dono em 2026-12-05: descrever as técnicas como na fonte indicada, e usar o PDF da IFPUG como fonte também. Serve de base para as notas de técnica do catálogo e, no futuro, para uma skill de estimativa.

## Fontes e confiança

| Fonte | Tipo | Lida em | Observação |
|---|---|---|---|
| UDS Tecnologia, "Como medir o tamanho do software e quais os benefícios" (https://uds.com.br/blog/como-medir-o-tamanho-do-software/), publicada em 2023-01-20 | Blog de empresa, fonte secundária | 2026-12-05 | Autoria só da empresa. Não traz fórmulas de pontos de função nem as 7 etapas do IFPUG |
| IFPUG, MetricViews, edição 2, novembro de 2024 (https://ifpug.org/wp-content/uploads/2024/11/IFPUG_MetricViews_Fall_2024.pdf) | Publicação do próprio IFPUG, com artigos de autores convidados | 2026-12-05, texto extraído com `pdftotext` | A edição avisa que os artigos "não são necessariamente endossados pelo IFPUG". Ler como relato de experiência, não como norma |

Continuam NÃO VERIFICADOS, e dependem do manual de práticas de contagem (CPM) e da ISO/IEC 20926: pesos, tabelas de complexidade e fator de ajuste dos pontos de função. Esta nota não define fórmula de pontos de função.

## Duas abordagens gerais (UDS)

- **Medição e métrica.** Medição é a indicação do tamanho, da quantidade ou a determinação de um atributo. Métrica é a medida do grau em que um atributo pertence a um sistema. Exemplo da fonte: número de erros é medida, erros por pessoa por hora é métrica.
- **Analogia.** Estimar a partir de projetos anteriores parecidos. A fonte diz que equipes maduras, com experiência, estimam com mais acerto. A IFPUG (VAMOS-R3) liga a analogia ao julgamento de especialista e cita os métodos Delphi e Shang como formas de melhorar a estimativa pessoal.

## Técnicas de tamanho funcional

### Medição de tamanho funcional (FSM)
Mede o software pelo que ele entrega ao usuário, isto é, pelos requisitos funcionais. Serve no planejamento (custo, esforço, cronograma) e no fim do projeto (comparar custo e benefício e a eficiência das equipes). Limite dito na fonte: nenhum método é 100% exato, porque o tamanho funcional não é uma entidade absoluta. A UDS cita como métodos comuns Pontos de Função, IFPUG e COSMIC, e menciona NESMA, FISMA e Mark II sem explicá-los.

### Análise de pontos de função (APF) e o método IFPUG
- Criada por Allan Albrecht, da IBM, em 1979. Unidade de medida da funcionalidade que o sistema dá ao usuário. A produtividade vem de projetos anteriores, e daí se derivam tempo e custo.
- O IFPUG é uma organização sem fins lucrativos, fundada em 1986. Padroniza a contagem no Manual de Práticas de Contagem (CPM). A UDS diz que são 7 etapas, sem listá-las (NÃO VERIFICADO).
- Diferencial: parte das funções vistas pelo usuário, não dos requisitos técnicos. Por isso independe de hardware e de tecnologia.
- Pode contar projeto de desenvolvimento, de manutenção ou uma aplicação existente.
- No Brasil, o BFPUG representa o IFPUG desde 1998 (segundo a UDS).

### Pontos de função simples (SFP) e SNAP
Citados no PDF da IFPUG como métricas que o modelo VAMOS-R3 usa, ao lado da APF. SNAP mede requisitos não funcionais. O PDF não explica o cálculo de nenhum deles. Detalhes: NÃO VERIFICADO.

## Técnicas de esforço e custo

### COCOMO (Constructive Cost Model)
Modelo paramétrico: estima esforço (programadores por mês), prazo e tamanho da equipe a partir do tamanho, em linhas de código ou em pontos de função. Usa equações que precisam ser ajustadas ao contexto (atributos de hardware e de software ao longo do ciclo de vida). A UDS não detalha as variantes nem as fórmulas (NÃO VERIFICADO). O PDF da IFPUG o cita como o modelo paramétrico mais conhecido.

### Modelos paramétricos e VAMOS-R3
Segundo Roberto Meli (IFPUG, 2024), há dois tipos principais de modelo: paramétricos (medidas objetivas como tamanho funcional, linhas de código ou funcionalidades implementadas) e por analogia (experiência e julgamento de especialista). O VAMOS-R3 combina os dois dentro de uma estrutura analítica do projeto (EAP, WBS em inglês): o escopo é dividido em pacotes de trabalho, e cada pacote recebe a técnica que melhor o estima. É de domínio público e usado por administrações públicas italianas e seus fornecedores. O nome vem de três tipos de requisito: funcionais, não funcionais e de projeto e restrições.

### Estimativa relativa: story points e Planning Poker
Estimativa de tamanho relativo, baseada em incerteza, comparação e consenso. O time escolhe o menor item como referência e compara os demais com cartas na sequência de Fibonacci (0, 1, 2, 3, 5, 8, 13, 21...). Itens grandes devem ser divididos. A UDS não dá conversão em horas.

Limites segundo o PDF da IFPUG (artigo sobre métricas ágeis): story points são subjetivos e sofrem de inconsistência, pois o valor pode mudar com o estilo de comunicação de quem defende a estimativa. As métricas de burndown, taxa de conclusão do sprint e velocidade dependem deles. O artigo propõe dimensionar o backlog e as histórias concluídas também em pontos de função para dar uma medida objetiva.

### PERT
Criada pela NASA em 1958. Estima a duração de uma atividade com três valores: otimista (O), pessimista (P) e mais provável (MP). Fórmula da UDS: `(P + 4 x MP + O) / 6`. Exemplo da fonte: O = 20, P = 35, MP = 25 dá 25,83 dias. Somando as durações na ordem e nas dependências, chega-se à duração do projeto. A fonte cita o desvio padrão, mas não mostra o cálculo (NÃO VERIFICADO).

### CPM, o método do caminho crítico
Extensão do PERT, em diagrama de tarefas e dependências. Ajuda a achar gargalos, recursos e problemas. A UDS não detalha o cálculo (NÃO VERIFICADO). Atenção ao nome: aqui CPM é "Critical Path Method". O CPM do IFPUG é o "Counting Practices Manual". Mesma sigla, coisas diferentes.

## Melhorar a acurácia: o caso relatado no PDF da IFPUG

Artigo de Ryo Takahashi, NTT DATA Japão, "Improving Software Cost Estimation Accuracy: One Company's FPA-Driven Approach". Foco em projetos grandes de preço fechado, nos quais a primeira estimativa vira o teto de custo.

Problema: revisar só o processo de estimativa não reduzia os projetos acima do orçamento. Faltavam gerentes experientes para revisar os resultados.

Prática: pessoas de fora do projeto (a sede) estimam o tamanho com informação incompleta, e a estimativa delas é comparada com a do time do projeto. A diferença entre as duas vira discussão sobre as premissas de cada lado.

Como se estima com entrada incompleta:
1. Achar as operações de criar, ler, atualizar e apagar (CRUD) olhando os verbos da descrição, junto de especialistas de negócio. Exemplo da fonte: "calcular" sugere uma função que gera resultado, "armazenar" sugere uma função que registra dado.
2. Achar variações a partir de descrições vagas ("etc."). Exemplo da fonte: "abrir conta" tem 4 variações (corrente, poupança, depósito a prazo e outra), e "mostrar saldo" tem 5 variações por meio (tela, relatório, e-mail, arquivo, outro sistema).
3. Preencher um modelo de planilha com as funções básicas e típicas que quase todo projeto tem, definidas pelo histórico de contagens da empresa. Quem não conhece pontos de função preenche só CRUDs e variações.

Resultado relatado: o tamanho estimado ficou próximo do contado depois da especificação fechada, e às vezes chegou a cerca do dobro. Exemplos da tabela da fonte (estimado contra contado): 3371 contra 2981, 6987 contra 4184, 3585 contra 3284. Cada estimativa leva cerca de 5 dias, e a equipe passou de 10 para 30 projetos por ano. Os projetos acima do orçamento diminuíram, mas o artigo não dá número (NÃO VERIFICADO). O método estima só tamanho e, grosso modo, esforço. Custo fica de fora porque o custo da mão de obra varia com a habilidade do time.

Leitura para o kit: a técnica de completar requisitos incompletos a partir de verbos e variações combina com o refinamento da demanda, e a comparação entre duas estimativas independentes é um modo de medir a acurácia.

## Como as técnicas se combinam (síntese)

A UDS recomenda medir durante todo o ciclo de vida, não só no início, e diz que nenhuma técnica é completa sozinha: a escolha depende do projeto e pode combinar mais de uma. A IFPUG mostra isso no VAMOS-R3 (paramétrico e analogia por pacote de trabalho). Esta síntese é leitura das fontes, não uma regra do kit.

| Pergunta | Técnica candidata |
|---|---|
| Qual o tamanho do que será entregue? | Pontos de função (ou COSMIC, NESMA) |
| Qual o esforço e o prazo a partir do tamanho? | COCOMO ou produtividade histórica |
| Quanto dura cada atividade, com incerteza? | PERT |
| Qual a ordem e o gargalo? | Caminho crítico |
| Como o time organiza o sprint? | Story points e Planning Poker |
| Como saber se a estimativa foi boa? | Comparar estimado com contado (caso NTT DATA) |

## Dado de contexto
Segundo a UDS, uma pesquisa do Ministério da Ciência e Tecnologia indica que cerca de 29% das empresas brasileiras estimam o tamanho do software. O ano da pesquisa não consta, então é NÃO VERIFICADO.

## Skill futura

O dono sugeriu uma skill sobre medir software e melhorar a estimativa e a acurácia. Proposta, a decidir na spec de guias práticos como skill: uma skill de estimativa que (1) pergunta o tipo de demanda e o porte, (2) escolhe a técnica da tabela acima, (3) guia a entrada (CRUDs e variações, ou três valores do PERT), (4) devolve faixa e não número único, e (5) registra o estimado para comparar com o contado depois. Depende de reler o manual do IFPUG e da ISO/IEC 20926 antes de fixar qualquer peso.
