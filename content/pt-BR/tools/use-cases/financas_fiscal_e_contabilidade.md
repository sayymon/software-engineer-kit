---
id: financas_fiscal_e_contabilidade
tipo: caso-de-uso
nome: Finanças, fiscal e contabilidade
aliases: []
descricao: Controlar caixa, emitir notas e cumprir obrigações fiscais da empresa.
funcionalidadesNecessarias:
  - "[[integracao_de_apis|Integração de APIs]]"
  - "[[automacao_de_workflow|Automação de workflow]]"
  - "[[saida_estruturada|Saída estruturada]]"
  - "[[raciocinio|Raciocínio]]"
  - "[[geracao_de_infografico|Geração de infográfico]]"
categorias:
  - "[[erp|ERP]]"
  - "[[fiscal_contabilidade_brasil|Fiscal e contabilidade (Brasil)]]"
  - "[[cobranca_assinaturas_billing|Cobrança e assinaturas (billing)]]"
  - "[[planilhas_analise_dados|Planilhas e análise de dados]]"
  - "[[bi_dashboards|BI e dashboards]]"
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
  - financeiro-fintech
  - servicos-profissionais
nicho: ""
nivel: caso
eixo: tarefa
macro: "[[negocio_e_operacao|Negócio e operação]]"
variacoes:
  - id: fin-erp-gestao
    nome: ERP e gestão
    descricao: Estoque, financeiro e vendas integrados.
    funcionalidades:
      - "[[integracao_de_apis|Integração de APIs]]"
      - "[[automacao_de_workflow|Automação de workflow]]"
    parametros:
      - chave: Porte
        valor: Pequena e média empresa
        fonte: editorial
      - chave: Regulação aplicável
        valor: Legislação fiscal e contábil brasileira
        fonte: não verificado
      - chave: Volume típico
        valor: Milhares de lançamentos por mês
        fonte: editorial
  - id: fin-fiscal-notas
    nome: Notas fiscais
    descricao: Emissão de NF-e e NFS-e.
    funcionalidades:
      - "[[integracao_de_apis|Integração de APIs]]"
      - "[[automacao_de_workflow|Automação de workflow]]"
    excecao: ""
    parametros:
      - chave: Porte
        valor: MEI e pequena empresa
        fonte: editorial
      - chave: Regulação aplicável
        valor: Legislação de NF-e e NFS-e
        fonte: não verificado
      - chave: Volume típico
        valor: Dezenas a milhares de notas por mês
        fonte: editorial
  - id: fin-cobranca-recorrente
    nome: Cobrança e faturamento
    descricao: Assinaturas, boletos e cartão.
    funcionalidades:
      - "[[integracao_de_apis|Integração de APIs]]"
      - "[[automacao_de_workflow|Automação de workflow]]"
    excecao: ""
    parametros:
      - chave: Porte
        valor: Empresa de assinaturas
        fonte: editorial
      - chave: Regulação aplicável
        valor: Código de Defesa do Consumidor
        fonte: não verificado
      - chave: Volume típico
        valor: Milhares de cobranças por mês
        fonte: editorial
  - id: fin-conciliacao-planilha
    nome: Conciliação em planilhas
    descricao: Cruzar extratos e lançamentos.
    funcionalidades:
      - "[[saida_estruturada|Saída estruturada]]"
      - "[[raciocinio|Raciocínio]]"
    excecao: ""
    parametros:
      - chave: Porte
        valor: Pessoa ou pequena empresa
        fonte: editorial
      - chave: Regulação aplicável
        valor: Nenhuma específica
        fonte: editorial
      - chave: Volume típico
        valor: Centenas de lançamentos por mês
        fonte: editorial
  - id: fin-painel-resultados
    nome: Painel financeiro
    descricao: Fluxo de caixa e margem.
    funcionalidades:
      - "[[geracao_de_infografico|Geração de infográfico]]"
      - "[[saida_estruturada|Saída estruturada]]"
    excecao: ""
    parametros:
      - chave: Porte
        valor: Média empresa
        fonte: editorial
      - chave: Regulação aplicável
        valor: Nenhuma específica
        fonte: editorial
      - chave: Volume típico
        valor: Dezenas de indicadores
        fonte: editorial
tags:
  - caso-de-uso
  - ferramenta
---
# Finanças, fiscal e contabilidade
## Descrição
Controlar caixa, emitir notas e cumprir obrigações fiscais da empresa.
## Quando aplicar
- MEI e pequena empresa
- Empresa com emissão de notas em volume
## Funcionalidades necessárias
- [[integracao_de_apis|Integração de APIs]] - Conexão de modelos e agentes a APIs e serviços de terceiros.
- [[automacao_de_workflow|Automação de workflow]] - Execução automática de processos entre sistemas, com gatilhos e ações.
- [[saida_estruturada|Saída estruturada]] - Respostas que seguem um esquema, como JSON validado, para uso direto por programas.
- [[raciocinio|Raciocínio]] - Resolução de problemas em várias etapas, com planejamento, lógica e matemática.
- [[geracao_de_infografico|Geração de infográfico]] - Criação de infográficos e diagramas a partir de texto ou notas.
## Critérios de desempate
- **custo:** menor gasto total (assinatura, tokens, tempo)
- **privacidade-de-dados:** onde os dados são processados e se treinam o modelo
- **lock-in:** facilidade de trocar de fornecedor depois
- **Critério padrão deste caso:** custo. Obrigações fiscais são fixas e o custo mensal das ferramentas pesa no caixa pequeno.
## Relacionamentos
- **Mapa:** [[hub_tools|Mapa de Ferramentas de Engenharia]]
- **Macro:** [[negocio_e_operacao|Negócio e operação]]
