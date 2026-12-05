# Requirements: estimativa por pontos de função

## Objetivo

Dar ao ciclo de refinamento uma técnica para antecipar o custo do projeto: a análise de pontos de função. Ela serve a empresas grandes (previsibilidade de esforço e custo) e ao freelance (o cliente nem sempre conhece o ciclo de investimento). Cada demanda leva uma estimativa, e o teto ajuda a definir a estrutura do time (agentes, ou pessoas em par com agentes). Origem: D5, D14, D17 e D23 e a direção R2 de `docs/registros/decisoes-do-dono-2026-12-05.md` (fecha P5 quanto ao lugar).

Estado: rascunho

## Diagnóstico (2026-12-05, lido no repositório)

- Técnica: vive em `content/guide/catalogos/tecnicas.yaml` (id `tec_*`, nome, descrição, `quando_usar`, `quando_evitar`, `status`, `publico`, `exemplo`). A subtarefa liga técnicas no campo `tecnicas` com `tecnica`, `uso`, `quando` e `porque` (ex.: `tec_caso_de_negocio` em `feat_ent_t1_st3`).
- Artefato: `content/guide/catalogos/artefatos.yaml` (id, nome, descrição, exemplo, tipo, subtipo, variantes com `quando`). Variável: `content/guide/catalogos/variaveis.yaml` (id, nome, descrição, exemplo, tipo, `valores`, status).
- Estimativa hoje: só `tec_planning_poker` (estimativa relativa em grupo), a pergunta do rito "A soma das estimativas cabe na capacidade real do time?" e menções soltas em `spike.yaml` ("a estimativa que agora é possível fazer"). Não há ponto de função, story point nem artefato de estimativa.
- Variável `estrutura_time` existe, mas é plantão (`oncall_dedicado`, `you_build_you_run` etc.), outro sentido. A `estrutura_do_time` da D14/R2 (com dimensão de agentes) vem do PR #152 da sessão novas-demandas, não verificado por esta spec: confirmar antes de ligar.
- Entrada para contar: o kit não tem entidades, atributos nem integrações. Só existe o booleano `tem_integracao` (feature). `areas/dados.md` propõe o artefato `contrato_de_dados` (schema, semântica, qualidade, dono, evolução), ainda não criado.
- Onde entra no fluxo de feature: o refinamento está na tarefa `feat_ent_t1` de `content/guide/demandas/feature.yaml` (subtarefa `feat_ent_t1_st2`, "Classificar o modelo de trabalho e a incerteza", registra as variáveis de contexto, conforme a seção 3.1.1 do registro, não verificada). A subtarefa que consome a estimativa é a de estrutura do time. A confirmar na tarefa 1.1.

## Método (fonte primária)

O padrão de contagem é mantido pelo IFPUG (International Function Point Users Group), com o manual de práticas de contagem (CPM) e a norma ISO/IEC 20926.

Verificação em 2026-12-05: as tentativas de abrir `https://www.ifpug.org/about-function-point-analysis/` (404), `https://ifpug.org/` (403) e `https://www.iso.org/standard/81616.html` (403) falharam. Portanto os itens abaixo são NÃO VERIFICADOS nesta sessão e a tarefa 1.1 deve relê-los na fonte, com URL e data, antes de qualquer nota publicada:

- Componentes de dados: arquivos lógicos internos e arquivos de interface externa.
- Componentes de transação: entradas externas, saídas externas e consultas externas.
- Cada componente recebe complexidade (baixa, média, alta) pelo número de tipos de dado e de arquivos referenciados; os pesos e as tabelas de corte vêm do manual e não são reproduzidos aqui.
- Ajuste: o método tem um fator de ajuste por características gerais do sistema; se o manual vigente o mantém, e como, é não verificado.
- Esta spec não define fórmula nem peso. Todo número vem do manual.

**Fontes adicionais (pedido do dono em 2026-12-05):** o artigo da UDS sobre medir o tamanho do software e o PDF MetricViews de novembro de 2024 do IFPUG foram lidos e resumidos em [tecnicas.md](tecnicas.md), com COCOMO, IFPUG, PERT, CPM, story points, VAMOS-R3 e o caso de acurácia da NTT DATA. A UDS é blog (fonte secundária) e os artigos do MetricViews não são endossados pelo IFPUG. Uma skill de estimativa fica como proposta futura.

## Requisitos

### 1. A técnica no catálogo
- THE catálogo de técnicas SHALL ter a técnica `tec_analise_de_pontos_de_funcao`, descrita pelo nome público do método, sem empresa, ferramenta nem versão, com fonte e data de acesso.
- WHEN a fonte primária não foi aberta THE nota SHALL marcar o trecho como "não verificado".
- THE texto SHALL ter `quando_usar` (empresa grande, freelance sem ciclo de investimento conhecido, orçamento antes do código) e `quando_evitar` (spike sem escopo, mudança sem dado novo, demanda pequena em que a contagem custa mais que a obra).

### 2. Lugar no fluxo
- THE técnica SHALL entrar no ciclo de refinamento da feature como `uso: condicional` ou `sugerido` (valor a conferir no schema), com `porque` em uma frase.
- THE subtarefa SHALL ter a forma manual (pessoa conta com o manual) e a forma com IA (agente propõe a lista de entidades, entradas, saídas e consultas a partir da descrição da demanda, a pessoa confere), conforme D5 e D17. Nenhuma etapa é cortada.
- THE forma com IA SHALL dizer o que fazer e o que não fazer: não aceitar contagem sem revisão humana, não inventar entidade ausente da descrição.

### 3. Entrada
- THE contagem SHALL partir de entrada declarada: entidades, atributos e integrações da demanda, mais as transações (entrada, saída, consulta) que as tocam.
- THE entrada SHALL ter um artefato `contagem_de_pontos_de_funcao` (nome a confirmar) com `tipo: documento` e exemplo, que cita o `contrato_de_dados` proposto por `areas/dados.md` quando ele existir, sem copiar seu conteúdo.
- WHEN a demanda não tem contrato de dados THE entrada SHALL ser manual.

### 4. Saída em faixa
- THE resultado SHALL ser uma faixa (mínimo e máximo de pontos), nunca um número único, com as suposições que a sustentam.
- WHEN uma suposição não foi confirmada THE faixa SHALL ficar marcada "não verificado" e alargar.
- THE artefato SHALL registrar data, quem contou, versão do manual usada (ou "não verificado") e o motivo de cada contagem incerta.

### 5. Ligação com a estrutura do time
- THE faixa SHALL alimentar a decisão de estrutura do time da R2: o teto sugere se a demanda cabe a agentes, a pessoa em par com agentes ou a mais gente.
- THE kit SHALL mostrar a regra como pergunta com evidência, não como tabela de conversão de pontos em pessoas, enquanto não houver produtividade verificada.

### 6. Sem dinheiro sem fonte
- THE kit SHALL NOT converter pontos em reais, horas ou preço automaticamente.
- WHEN a pessoa quiser converter THE guia SHALL pedir a produtividade do próprio time (pontos por unidade de esforço) e o preço da hora ou do agente com fonte e data, e marcar o que faltar como "não verificado".

### 7. Validação
- THE `npm run validate` SHALL passar com a técnica, o artefato e as ligações novas (checks `nivel`, `estilo` e `public-terms`).
- THE teste da área do guia SHALL cobrir: técnica ligada à subtarefa, faixa com dois extremos no exemplo, ausência de conversão em dinheiro no texto.

## Decisões para o dono

| # | Pergunta | Opções | Recomendação |
|---|---|---|---|
| E1 | Entrada da contagem | (a) manual: entidades, atributos, integrações e transações digitadas; (b) derivada do contrato de dados; (c) manual agora, derivada depois | (c). Manual agora, porque o contrato de dados ainda não existe | | Decidido em 2026-12-05 (D48): C, manual agora e derivada do contrato de dados depois |
| E2 | Formato do resultado | (a) número único; (b) faixa mínimo e máximo; (c) faixa mais nível de confiança | (b), com (c) como evolução | | Decidido em 2026-12-05 (D48): B com C. Faixa de mínimo a máximo agora, com nível de confiança como evolução, quando houver histórico para calibrar |
| E3 | Conversão em dinheiro | (a) nunca; (b) só com preço e produtividade verificados; (c) tabela fixa | (b): o kit só orienta o que pedir, sem calcular | | Decidido em 2026-12-05 (D49): B. Só com preço da hora e produtividade verificados; o kit diz o que pedir e não calcula sozinho |
| E4 | Onde mora o resultado | (a) artefato próprio; (b) variável da demanda; (c) os dois | (c): artefato com o detalhe e variável `faixa_de_pontos` (texto curto) para o fluxo ler | Decidido em 2026-12-05 (D38): artefato (opção c, com a variável `faixa_de_pontos`), sem campo novo no esquema. O artefato é um relatório das entidades, integrações e atributos (inclusive o que vira banco de dados e recursos), para dimensionar o custo |
| E5 | Alcance | (a) só feature; (b) todas as demandas com escopo de entrega (R2 pede estimativa em toda demanda); (c) feature agora e as demais por demanda, com técnica diferente para bug e incidente | (c): ponto de função mede funcionalidade nova ou alterada, não encaixa em incidente | Decidido em 2026-12-05 (D36): vale para feature e para projeto. Confirmado pelo dono: "projeto" é um novo tipo de demanda, orquestradora de features, que outra sessão está adicionando (e um programa orquestra projetos). Bug, incidente e demais demandas seguem fora |
| E6 | Idioma do nome | usar "análise de pontos de função" (nome público em português) | confirmar | | Decidido em 2026-12-05 (D49): confirmado. Nome público "análise de pontos de função", com a sigla IFPUG e "function point analysis" como sinônimos |
| E7 | Estimativa relativa (Planning Poker) | (a) convive como alternativa; (b) é substituída | (a): ponto de função dá o teto, a relativa organiza o sprint | | Decidido em 2026-12-05 (D49): A. A estimativa relativa convive como alternativa: o ponto de função dá o teto e a relativa organiza o sprint |

## Fora do escopo

- Conversão em dinheiro, horas ou preço (requisito 6 só orienta).
- Cálculo automático a partir do contrato de dados.
- Ferramenta ou servidor MCP de contagem (registrar na spec `servidor-mcp` como candidato).
- Tabelas de produtividade por linguagem ou por empresa.
- Estimativa de bug, incidente e demais demandas (decisão E5).
- Reproduzir pesos e tabelas do manual (direito autoral do padrão, ficam na fonte).
