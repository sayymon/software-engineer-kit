---
id: organizar_atendimento_e_prontuario
tipo: caso-de-uso
nome: Organizar atendimento e prontuário protegendo dados sensíveis
aliases:
  - clinica-e-consultorio-pequena-empresa
  - Clínica e consultório (pequena empresa)
descricao: Organizar agenda, prontuário, termos assinados e atendimento de pacientes protegendo dados sensíveis conforme a LGPD.
funcionalidadesNecessarias:
  - "[[automacao_de_workflow|Automação de workflow]]"
  - "[[integracao_de_apis|Integração de APIs]]"
  - "[[saida_estruturada|Saída estruturada]]"
  - "[[geracao_de_texto|Geração de texto]]"
categorias:
  - "[[assinatura_eletronica|Assinatura eletrônica]]"
  - "[[crm|CRM]]"
  - "[[suporte_atendimento|Suporte e atendimento]]"
  - "[[senhas_segredos|Gerenciador de senhas]]"
  - "[[deteccao_de_segredos|Detecção de segredos vazados]]"
  - "[[gerenciamento_de_segredos|Gerenciamento de segredos e chaves]]"
  - "[[inferencia_local|Inferência local]]"
criteriosDesempate:
  - custo
  - privacidade-de-dados
  - lock-in
criterioPadrao: privacidade-de-dados
porte:
  - pequena
segmentos:
  - saude
nicho: clínicas, consultórios e profissionais de saúde
nivel: caso
eixo: cenario
macro: "[[negocio_por_setor|Negócio por setor]]"
variacoes:
  - id: clinica-atendimento-pacientes
    nome: Atendimento e agenda de pacientes
    descricao: Contato, CRM e suporte por chat.
    funcionalidades:
      - "[[automacao_de_workflow|Automação de workflow]]"
      - "[[integracao_de_apis|Integração de APIs]]"
    parametros:
      - chave: Porte
        valor: Clínica ou consultório pequeno
        fonte: editorial
      - chave: Regulação aplicável
        valor: LGPD para dados de saúde
        fonte: não verificado
      - chave: Volume típico
        valor: Dezenas de pacientes por dia
        fonte: editorial
  - id: clinica-documentos-assinatura
    nome: Prontuário e termos assinados
    descricao: Documentos assinados e dados protegidos.
    funcionalidades:
      - "[[saida_estruturada|Saída estruturada]]"
      - "[[geracao_de_texto|Geração de texto]]"
    excecao: ""
    parametros:
      - chave: Porte
        valor: Clínica ou consultório pequeno
        fonte: editorial
      - chave: Regulação aplicável
        valor: Resolução do CFM sobre prontuário e LGPD
        fonte: não verificado
      - chave: Volume típico
        valor: Dezenas de termos assinados por semana
        fonte: editorial
tags:
  - caso-de-uso
  - ferramenta
---
# Organizar atendimento e prontuário protegendo dados sensíveis
## Descrição
Organizar agenda, prontuário, termos assinados e atendimento de pacientes protegendo dados sensíveis conforme a LGPD.
## Quando aplicar
- Colher consentimento e termos digitais
- Transcrever consultas sem enviar dados a terceiros
## Pilha por categoria
- [[assinatura_eletronica|Assinatura eletrônica]] - termos e consentimentos
- [[crm|CRM]] - cadastro e relacionamento com pacientes
- [[suporte_atendimento|Suporte e atendimento]] - confirmação e dúvidas por mensagem
- [[senhas_segredos|Gerenciador de senhas e segredos]] - acesso seguro aos sistemas
- [[inferencia_local|Inferência local]] - processar áudio e texto sem sair da máquina
## Critérios de desempate
- **custo:** menor gasto total (assinatura, tokens, tempo)
- **privacidade-de-dados:** onde os dados são processados e se treinam o modelo
- **lock-in:** facilidade de trocar de fornecedor depois
- **Critério padrão deste caso:** privacidade-de-dados. Dados de pacientes são sensíveis pela LGPD, e o processamento local ou controlado decide a escolha.
## Relacionamentos
- **Mapa:** [[hub_tools|Mapa de Ferramentas de Engenharia]]
- **Porte:** pequena empresa
- **Macro:** [[negocio_por_setor|Negócio por setor]]
