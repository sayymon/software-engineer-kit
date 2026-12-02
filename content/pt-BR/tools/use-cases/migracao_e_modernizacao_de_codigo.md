---
id: migracao_e_modernizacao_de_codigo
tipo: caso-de-uso
nome: Migração e modernização de código
aliases: []
descricao: Atualizar frameworks, trocar linguagens e quebrar monólitos com segurança.
funcionalidadesNecessarias:
  - "[[edicao_de_codebase|Edição de codebase]]"
  - "[[geracao_de_codigo|Geração de código]]"
  - "[[raciocinio|Raciocínio]]"
  - "[[saida_estruturada|Saída estruturada]]"
  - "[[geracao_de_texto|Geração de texto]]"
categorias:
  - "[[agente_codigo|Agente de código]]"
  - "[[migracao_administracao_banco|Migração de esquema de banco]]"
  - "[[clientes_administracao_banco|Clientes e administração de banco]]"
  - "[[containers_orquestracao|Containers e orquestração]]"
  - "[[nuvem_publica_generalista|Nuvem pública generalista]]"
criteriosDesempate:
  - custo
  - privacidade-de-dados
  - lock-in
criterioPadrao: lock-in
porte:
  - pequena
  - media
  - grande
segmentos:
  - desenvolvimento-software
nicho: ""
nivel: caso
eixo: tarefa
macro: "[[desenvolvimento_de_software|Desenvolvimento de software]]"
variacoes:
  - id: migra-atualizacao-versao
    nome: Atualização de versão
    descricao: Subir framework ou runtime com testes de regressão.
    funcionalidades:
      - "[[edicao_de_codebase|Edição de codebase]]"
      - "[[geracao_de_codigo|Geração de código]]"
    parametros:
      - chave: Linguagem ou runtime
        valor: Mesma linguagem, versão nova
        fonte: editorial
      - chave: Escala típica
        valor: Um serviço por vez
        fonte: editorial
      - chave: Garantia de segurança
        valor: Testes de regressão
        fonte: editorial
  - id: migra-troca-linguagem
    nome: Troca de linguagem
    descricao: Reescrita incremental com equivalência de comportamento.
    funcionalidades:
      - "[[geracao_de_codigo|Geração de código]]"
      - "[[edicao_de_codebase|Edição de codebase]]"
    excecao: ""
    parametros:
      - chave: Linguagem ou runtime
        valor: Linguagens de origem e destino diferentes
        fonte: editorial
      - chave: Escala típica
        valor: Reescrita módulo a módulo
        fonte: editorial
      - chave: Garantia de segurança
        valor: Equivalência de comportamento
        fonte: editorial
  - id: migra-banco-schema
    nome: Migração de banco
    descricao: Mudança de schema e dados com reversão.
    funcionalidades:
      - "[[saida_estruturada|Saída estruturada]]"
      - "[[geracao_de_texto|Geração de texto]]"
    excecao: ""
    parametros:
      - chave: Linguagem ou runtime
        valor: SQL do banco em uso
        fonte: editorial
      - chave: Escala típica
        valor: Tabelas de produção
        fonte: editorial
      - chave: Garantia de segurança
        valor: Reversão planejada do schema
        fonte: editorial
  - id: migra-monolito-servicos
    nome: Monólito para serviços
    descricao: Fronteiras, contratos e extração gradual.
    funcionalidades:
      - "[[raciocinio|Raciocínio]]"
      - "[[edicao_de_codebase|Edição de codebase]]"
    excecao: ""
    parametros:
      - chave: Linguagem ou runtime
        valor: Linguagem do monólito mantida
        fonte: editorial
      - chave: Escala típica
        valor: Vários serviços extraídos aos poucos
        fonte: editorial
      - chave: Garantia de segurança
        valor: Contratos entre serviços
        fonte: editorial
  - id: migra-nuvem
    nome: Migração para a nuvem
    descricao: Lift-and-shift ou refatoração por provedor.
    funcionalidades:
      - "[[raciocinio|Raciocínio]]"
      - "[[contexto_longo|Contexto longo]]"
    excecao: ""
    parametros:
      - chave: Linguagem ou runtime
        valor: Infraestrutura de origem e provedor de destino
        fonte: editorial
      - chave: Escala típica
        valor: Cargas inteiras migradas em ondas
        fonte: editorial
      - chave: Garantia de segurança
        valor: Plano de retorno e custo previsto
        fonte: editorial
tags:
  - caso-de-uso
  - ferramenta
---
# Migração e modernização de código
## Descrição
Atualizar frameworks, trocar linguagens e quebrar monólitos com segurança.
## Quando aplicar
- Atualização de versão major
- Troca de linguagem ou plataforma
## Funcionalidades necessárias
- [[edicao_de_codebase|Edição de codebase]] - Alteração coordenada de vários arquivos de um repositório, com leitura de contexto e execução de comandos.
- [[geracao_de_codigo|Geração de código]] - Criação de código novo a partir de descrições, exemplos ou testes.
- [[raciocinio|Raciocínio]] - Resolução de problemas em várias etapas, com planejamento, lógica e matemática.
- [[saida_estruturada|Saída estruturada]] - Respostas que seguem um esquema, como JSON validado, para uso direto por programas.
- [[geracao_de_texto|Geração de texto]] - Produção de texto livre ou orientado por instruções, de rascunhos a respostas longas.
## Critérios de desempate
- **custo:** menor gasto total (assinatura, tokens, tempo)
- **privacidade-de-dados:** onde os dados são processados e se treinam o modelo
- **lock-in:** facilidade de trocar de fornecedor depois
- **Critério padrão deste caso:** lock-in. A migração define a próxima dependência e o custo de sair dela depois.
## Relacionamentos
- **Mapa:** [[hub_tools|Mapa de Ferramentas de Engenharia]]
- **Macro:** [[desenvolvimento_de_software|Desenvolvimento de software]]
