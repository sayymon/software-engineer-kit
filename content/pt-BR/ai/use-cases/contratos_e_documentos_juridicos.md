---
id: contratos_e_documentos_juridicos
tipo: caso-de-uso
nome: Contratos e documentos jurídicos
aliases: []
descricao: Redigir, revisar e assinar contratos e documentos jurídicos com apoio de IA.
funcionalidadesNecessarias:
  - "[[saida_estruturada|Saída estruturada]]"
  - "[[raciocinio|Raciocínio]]"
  - "[[contexto_longo|Contexto longo]]"
  - "[[geracao_de_texto|Geração de texto]]"
  - "[[integracao_de_apis|Integração de APIs]]"
categorias:
  - "[[escrita_documentos|Escrita e documentos]]"
  - "[[modelo_fundacional|Modelo fundacional]]"
  - "[[assinatura_eletronica|Assinatura eletrônica]]"
  - "[[extracao_conversao_documentos|Extração e conversão de documentos]]"
  - "[[rag_categoria|Ferramentas de RAG]]"
criteriosDesempate:
  - custo
  - privacidade-de-dados
  - lock-in
criterioPadrao: privacidade-de-dados
porte:
  - pequena
  - media
  - grande
segmentos:
  - servicos-profissionais
nicho: ""
nivel: caso
eixo: tarefa
macro: "[[escrita_e_documentos_macro|Escrita e documentos (macro)]]"
variacoes:
  - id: contrato-minuta
    nome: Minuta de contrato
    descricao: Primeira versão a partir de modelo e dados das partes.
    funcionalidades:
      - "[[geracao_de_texto|Geração de texto]]"
      - "[[saida_estruturada|Saída estruturada]]"
    parametros:
      - chave: Porte
        valor: Escritório ou pequena empresa
        fonte: editorial
      - chave: Regulação aplicável
        valor: Código Civil
        fonte: não verificado
      - chave: Volume típico
        valor: Dezenas de minutas por mês
        fonte: editorial
  - id: contrato-revisao-clausulas
    nome: Revisão de cláusulas
    descricao: Pontos de risco, ausências e divergências entre versões.
    funcionalidades:
      - "[[raciocinio|Raciocínio]]"
      - "[[contexto_longo|Contexto longo]]"
    excecao: ""
    parametros:
      - chave: Porte
        valor: Departamento jurídico de médio porte
        fonte: editorial
      - chave: Regulação aplicável
        valor: LGPD e cláusulas contratuais
        fonte: não verificado
      - chave: Volume típico
        valor: Centenas de contratos por trimestre
        fonte: editorial
  - id: contrato-assinatura
    nome: Assinatura eletrônica
    descricao: Coleta de assinaturas com trilha de auditoria.
    funcionalidades:
      - "[[integracao_de_apis|Integração de APIs]]"
      - "[[automacao_de_workflow|Automação de workflow]]"
    excecao: ""
    parametros:
      - chave: Porte
        valor: Pequena e média empresa
        fonte: editorial
      - chave: Regulação aplicável
        valor: Lei 14.063/2020 sobre assinaturas eletrônicas
        fonte: não verificado
      - chave: Volume típico
        valor: Milhares de assinaturas por mês
        fonte: editorial
  - id: contrato-extracao-dados
    nome: Extração de dados do contrato
    descricao: Datas, valores e obrigações em planilha para gestão.
    funcionalidades:
      - "[[saida_estruturada|Saída estruturada]]"
      - "[[contexto_longo|Contexto longo]]"
    excecao: ""
    parametros:
      - chave: Porte
        valor: Grande empresa com carteira de contratos
        fonte: editorial
      - chave: Regulação aplicável
        valor: LGPD
        fonte: não verificado
      - chave: Volume típico
        valor: Milhares de contratos em lote
        fonte: editorial
  - id: contrato-conformidade
    nome: Checagem de conformidade
    descricao: Comparação com política interna e LGPD.
    funcionalidades:
      - "[[raciocinio|Raciocínio]]"
      - "[[recuperacao_aumentada_rag|Recuperação aumentada (RAG)]]"
    excecao: ""
    parametros:
      - chave: Porte
        valor: Empresa regulada
        fonte: editorial
      - chave: Regulação aplicável
        valor: LGPD e políticas internas
        fonte: não verificado
      - chave: Volume típico
        valor: Centenas de contratos por revisão
        fonte: editorial
tags:
  - caso-de-uso
  - ia
---
# Contratos e documentos jurídicos
## Descrição
Redigir, revisar e assinar contratos e documentos jurídicos com apoio de IA.
## Quando aplicar
- Contrato de prestação de serviço
- Revisão de cláusulas e prazos
## Funcionalidades necessárias
- [[saida_estruturada|Saída estruturada]] - Respostas que seguem um esquema, como JSON validado, para uso direto por programas.
- [[raciocinio|Raciocínio]] - Resolução de problemas em várias etapas, com planejamento, lógica e matemática.
- [[contexto_longo|Contexto longo]] - Janela de contexto grande o bastante para ler bases de código, contratos e longos históricos de uma vez.
- [[geracao_de_texto|Geração de texto]] - Produção de texto livre ou orientado por instruções, de rascunhos a respostas longas.
- [[integracao_de_apis|Integração de APIs]] - Conexão de modelos e agentes a APIs e serviços de terceiros.
## Critérios de desempate
- **custo:** menor gasto total (assinatura, tokens, tempo)
- **privacidade-de-dados:** onde os dados são processados e se treinam o modelo
- **lock-in:** facilidade de trocar de fornecedor depois
- **Critério padrão deste caso:** privacidade-de-dados. Contratos têm dados sensíveis e o tratamento pelo fornecedor decide a escolha. A IA apoia e o advogado valida.
## Relacionamentos
- **Mapa:** [[hub_ai_tools|Mapa de Ferramentas de IA]]
- **Índice:** Casos de Uso de IA
- **Macro:** [[escrita_e_documentos_macro|Escrita e documentos (macro)]]
