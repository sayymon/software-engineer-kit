---
id: rh_e_recrutamento
tipo: caso-de-uso
nome: RH e recrutamento
aliases: []
descricao: Recrutar, integrar e administrar pessoas com triagem e folha.
funcionalidadesNecessarias:
  - "[[geracao_de_texto|Geração de texto]]"
  - "[[saida_estruturada|Saída estruturada]]"
  - "[[automacao_de_workflow|Automação de workflow]]"
  - "[[human_in_the_loop_funcionalidade|Human in the loop]]"
  - "[[transcricao_de_audio|Transcrição de áudio]]"
categorias:
  - "[[rh_folha|RH e folha]]"
  - "[[reunioes_transcricao|Reuniões e transcrição]]"
  - "[[wiki_base_conhecimento|Wiki e base de conhecimento]]"
  - "[[comunicacao_equipe|Comunicação de equipe]]"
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
macro: "[[negocio_e_operacao|Negócio e operação]]"
variacoes:
  - id: rh-triagem-curriculos
    nome: Triagem de currículos
    descricao: Resumo e aderência à vaga com revisão humana.
    funcionalidades:
      - "[[saida_estruturada|Saída estruturada]]"
      - "[[human_in_the_loop_funcionalidade|Human in the loop]]"
    parametros:
      - chave: Porte
        valor: Empresa em crescimento
        fonte: editorial
      - chave: Regulação aplicável
        valor: LGPD e legislação antidiscriminatória
        fonte: não verificado
      - chave: Volume típico
        valor: Centenas de currículos por vaga
        fonte: editorial
  - id: rh-entrevistas-transcricao
    nome: Entrevistas e transcrição
    descricao: Registro e síntese de entrevistas.
    funcionalidades:
      - "[[transcricao_de_audio|Transcrição de áudio]]"
      - "[[geracao_de_texto|Geração de texto]]"
    excecao: ""
    parametros:
      - chave: Porte
        valor: Time de recrutamento
        fonte: editorial
      - chave: Regulação aplicável
        valor: LGPD para gravações
        fonte: não verificado
      - chave: Volume típico
        valor: Dezenas de entrevistas por semana
        fonte: editorial
  - id: rh-folha-ponto
    nome: Folha e ponto
    descricao: Cálculo, benefícios e obrigações.
    funcionalidades:
      - "[[integracao_de_apis|Integração de APIs]]"
      - "[[automacao_de_workflow|Automação de workflow]]"
    parametros:
      - chave: Porte
        valor: Pequena e média empresa
        fonte: editorial
      - chave: Regulação aplicável
        valor: CLT e obrigações trabalhistas
        fonte: não verificado
      - chave: Volume típico
        valor: Dezenas a centenas de colaboradores
        fonte: editorial
  - id: rh-onboarding
    nome: Integração de novos colaboradores
    descricao: Trilhas e documentos de entrada.
    funcionalidades:
      - "[[geracao_de_texto|Geração de texto]]"
      - "[[automacao_de_workflow|Automação de workflow]]"
    excecao: ""
    parametros:
      - chave: Porte
        valor: Empresa com muitas admissões
        fonte: editorial
      - chave: Regulação aplicável
        valor: Nenhuma específica
        fonte: editorial
      - chave: Volume típico
        valor: Dezenas de admissões por trimestre
        fonte: editorial
  - id: rh-comunicacao-interna
    nome: Comunicação interna
    descricao: Comunicados e canais de equipe.
    funcionalidades:
      - "[[geracao_de_texto|Geração de texto]]"
      - "[[saida_estruturada|Saída estruturada]]"
    excecao: ""
    parametros:
      - chave: Porte
        valor: Empresa de qualquer porte
        fonte: editorial
      - chave: Regulação aplicável
        valor: Nenhuma específica
        fonte: editorial
      - chave: Volume típico
        valor: Centenas de mensagens por dia
        fonte: editorial
tags:
  - caso-de-uso
  - ferramenta
---
# RH e recrutamento
## Descrição
Recrutar, integrar e administrar pessoas com triagem e folha.
## Quando aplicar
- Contratação em volume
- Gestão de pessoas em PME
## Funcionalidades necessárias
- [[geracao_de_texto|Geração de texto]] - Produção de texto livre ou orientado por instruções, de rascunhos a respostas longas.
- [[saida_estruturada|Saída estruturada]] - Respostas que seguem um esquema, como JSON validado, para uso direto por programas.
- [[automacao_de_workflow|Automação de workflow]] - Execução automática de processos entre sistemas, com gatilhos e ações.
- [[human_in_the_loop_funcionalidade|Human in the loop]] - Pontos de aprovação ou correção humana dentro de um fluxo automatizado.
- [[transcricao_de_audio|Transcrição de áudio]] - Conversão de fala em texto, com tempo e identificação de falantes quando disponível.
## Critérios de desempate
- **custo:** menor gasto total (assinatura, tokens, tempo)
- **privacidade-de-dados:** onde os dados são processados e se treinam o modelo
- **lock-in:** facilidade de trocar de fornecedor depois
- **Critério padrão deste caso:** privacidade-de-dados. Dados de candidatos e funcionários são pessoais e a LGPD pede cuidado no tratamento.
## Relacionamentos
- **Mapa:** [[hub_tools|Mapa de Ferramentas de Engenharia]]
- **Macro:** [[negocio_e_operacao|Negócio e operação]]
