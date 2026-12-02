---
id: modelos_de_decisao_e_fine_tuning
tipo: caso-de-uso
nome: Modelos de decisão e fine-tuning
aliases: []
descricao: Usar modelos de decisão tipada e ajuste fino para classificar, rotear e decidir com confiança.
funcionalidadesNecessarias:
  - "[[decisao_tipada_com_confianca|Decisão tipada com confiança]]"
  - "[[avaliacao_de_qualidade|Avaliação de qualidade]]"
  - "[[saida_estruturada|Saída estruturada]]"
  - "[[tool_use_funcionalidade|Tool use]]"
  - "[[fine_tuning|Fine-tuning]]"
categorias:
  - "[[modelo_decisao|Modelo de decisão]]"
  - "[[ml_framework|Framework de ML]]"
  - "[[evals_observabilidade|Evals e observabilidade]]"
  - "[[inferencia_local|Inferência local]]"
criteriosDesempate:
  - custo
  - privacidade-de-dados
  - lock-in
criterioPadrao: custo
porte:
  - pequena
  - media
  - grande
segmentos:
  - dados-analytics
  - software-saas
nicho: ""
nivel: caso
eixo: tarefa
macro: "[[ia_aplicada_e_agentes|IA aplicada e agentes]]"
variacoes:
  - id: decisao-roteamento-intencao
    nome: Roteamento de intenção
    descricao: Escolher a ferramenta ou fila certa por mensagem.
    funcionalidades:
      - "[[decisao_tipada_com_confianca|Decisão tipada com confiança]]"
      - "[[saida_estruturada|Saída estruturada]]"
    parametros:
      - chave: Ambiente de execução
        valor: API de modelo de decisão
        fonte: editorial
      - chave: Escala típica
        valor: Milhares de mensagens por hora
        fonte: editorial
      - chave: Etapa do ciclo
        valor: Classificar a intenção e escolher a fila
        fonte: editorial
  - id: decisao-chamada-ferramenta
    nome: Decisão de chamar ferramenta
    descricao: Quando chamar, perguntar ou recusar.
    funcionalidades:
      - "[[decisao_tipada_com_confianca|Decisão tipada com confiança]]"
      - "[[tool_use_funcionalidade|Tool use]]"
    parametros:
      - chave: Ambiente de execução
        valor: API de modelo de decisão
        fonte: editorial
      - chave: Escala típica
        valor: Cada turno do agente
        fonte: editorial
      - chave: Etapa do ciclo
        valor: Escolher entre chamar, perguntar ou recusar
        fonte: editorial
  - id: decisao-fine-tuning
    nome: Ajuste fino de domínio
    descricao: Treinar com exemplos próprios para ganhar precisão.
    funcionalidades:
      - "[[fine_tuning|Fine-tuning]]"
      - "[[avaliacao_de_qualidade|Avaliação de qualidade]]"
    excecao: ""
    parametros:
      - chave: Ambiente de execução
        valor: Notebook ou nuvem com GPU
        fonte: editorial
      - chave: Escala típica
        valor: Milhares de exemplos rotulados
        fonte: editorial
      - chave: Etapa do ciclo
        valor: Treino com dados próprios do domínio
        fonte: editorial
  - id: decisao-avaliacao
    nome: Avaliação de decisões
    descricao: Conjuntos de teste e métricas de acerto.
    funcionalidades:
      - "[[avaliacao_de_qualidade|Avaliação de qualidade]]"
      - "[[raciocinio|Raciocínio]]"
    excecao: ""
    parametros:
      - chave: Ambiente de execução
        valor: Suíte de testes em CI
        fonte: editorial
      - chave: Escala típica
        valor: Conjunto de referência fixo
        fonte: editorial
      - chave: Etapa do ciclo
        valor: Medição de acerto e regressão
        fonte: editorial
  - id: decisao-self-hosted
    nome: Decisão em infraestrutura própria
    descricao: Modelo pequeno em servidor próprio para dados sensíveis.
    funcionalidades:
      - "[[execucao_local|Execução local]]"
      - "[[quantizacao_de_modelos|Quantização de modelos]]"
    excecao: ""
    parametros:
      - chave: Ambiente de execução
        valor: Servidor próprio com modelo pequeno
        fonte: editorial
      - chave: Escala típica
        valor: Carga estável e previsível
        fonte: editorial
      - chave: Etapa do ciclo
        valor: Dados sensíveis mantidos na infraestrutura
        fonte: editorial
tags:
  - caso-de-uso
  - ia
---
# Modelos de decisão e fine-tuning
## Descrição
Usar modelos de decisão tipada e ajuste fino para classificar, rotear e decidir com confiança.
## Quando aplicar
- [[routing_llm|Roteamento]] de intenção com confiança calibrada
- Classificação específica de domínio
## Funcionalidades necessárias
- [[decisao_tipada_com_confianca|Decisão tipada com confiança]] - Responder perguntas fechadas (escolha, nota, verdadeiro ou falso) com probabilidade e confiança calibradas, prontas para o código ramificar.
- [[avaliacao_de_qualidade|Avaliação de qualidade]] - Medição da qualidade das respostas com testes, métricas e juízes automáticos.
- [[saida_estruturada|Saída estruturada]] - Respostas que seguem um esquema, como JSON validado, para uso direto por programas.
- [[tool_use_funcionalidade|Tool use]] - Capacidade do modelo de chamar funções e ferramentas externas com argumentos estruturados.
- [[fine_tuning|Fine-tuning]] - Ajuste de um modelo com dados próprios para um estilo ou tarefa específica.
## Critérios de desempate
- **custo:** menor gasto total (assinatura, tokens, tempo)
- **privacidade-de-dados:** onde os dados são processados e se treinam o modelo
- **lock-in:** facilidade de trocar de fornecedor depois
- **Critério padrão deste caso:** custo. Alto volume de decisões por dia faz o custo por chamada pesar.
## Relacionamentos
- **Mapa:** [[hub_ai_tools|Mapa de Ferramentas de IA]]
- **Índice:** Casos de Uso de IA
- **Macro:** [[ia_aplicada_e_agentes|IA aplicada e agentes]]
