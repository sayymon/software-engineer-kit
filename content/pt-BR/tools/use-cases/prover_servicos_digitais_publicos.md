---
id: prover_servicos_digitais_publicos
tipo: caso-de-uso
nome: Prover serviços digitais públicos com software aberto
aliases:
  - setor-publico-grande-empresa
  - Setor público (grande empresa)
descricao: Prover serviços digitais com software aberto, identidade centralizada, repositórios próprios e infraestrutura declarada em código.
funcionalidadesNecessarias:
  - "[[saida_estruturada|Saída estruturada]]"
  - "[[geracao_de_texto|Geração de texto]]"
categorias:
  - "[[aplicativos_self_hosted|Aplicativos self-hosted]]"
  - "[[banco_relacional|Banco relacional]]"
  - "[[autenticacao_identidade|Autenticação e identidade]]"
  - "[[controle_versao_colaboracao|Controle de versão e colaboração]]"
  - "[[infraestrutura_como_codigo|Infraestrutura como código]]"
  - "[[wiki_base_conhecimento|Wiki e base de conhecimento]]"
criteriosDesempate:
  - custo
  - privacidade-de-dados
  - lock-in
criterioPadrao: lock-in
porte:
  - grande
segmentos:
  - setor-publico
nicho: órgãos e empresas públicas
nivel: caso
eixo: cenario
macro: "[[negocio_por_setor|Negócio por setor]]"
variacoes:
  - id: publico-self-hosted-aberto
    nome: Software aberto e self-hosted
    descricao: Aplicativos hospedados pelo próprio órgão e código em repositório próprio.
    funcionalidades:
      - "[[saida_estruturada|Saída estruturada]]"
      - "[[geracao_de_texto|Geração de texto]]"
    parametros:
      - chave: Porte
        valor: Órgão público de grande porte
        fonte: editorial
      - chave: Regulação aplicável
        valor: Lei de Acesso à Informação e LGPD
        fonte: não verificado
      - chave: Volume típico
        valor: Milhares de servidores atendidos
        fonte: editorial
  - id: publico-identidade-iac
    nome: Identidade e infraestrutura como código
    descricao: Identidade, banco relacional e provisionamento.
    funcionalidades:
      - "[[saida_estruturada|Saída estruturada]]"
      - "[[geracao_de_texto|Geração de texto]]"
    excecao: ""
    parametros:
      - chave: Porte
        valor: Órgão público de grande porte
        fonte: editorial
      - chave: Regulação aplicável
        valor: Normas de segurança da informação do governo federal
        fonte: não verificado
      - chave: Volume típico
        valor: Milhares de contas de servidores
        fonte: editorial
tags:
  - caso-de-uso
  - ferramenta
---
# Prover serviços digitais públicos com software aberto
## Descrição
Prover serviços digitais com software aberto, identidade centralizada, repositórios próprios e infraestrutura declarada em código.
## Quando aplicar
- Reduzir dependência de fornecedores
- Documentar e auditar infraestrutura
## Pilha por categoria
- [[aplicativos_self_hosted|Aplicativos self-hosted]] - serviços sob controle do órgão
- [[banco_relacional|Banco relacional]] - dados dos serviços
- [[autenticacao_identidade|Autenticação e identidade]] - identidade do servidor e do cidadão
- [[controle_versao_colaboracao|Controle de versão e colaboração]] - código próprio
- [[infraestrutura_como_codigo|Infraestrutura como código]] - ambiente documentado
- [[wiki_base_conhecimento|Wiki e base de conhecimento]] - documentação interna
## Critérios de desempate
- **custo:** menor gasto total (assinatura, tokens, tempo)
- **privacidade-de-dados:** onde os dados são processados e se treinam o modelo
- **lock-in:** facilidade de trocar de fornecedor depois
- **Critério padrão deste caso:** lock-in. Contratações públicas valorizam software aberto e portabilidade para evitar dependência de um único fornecedor.
## Relacionamentos
- **Mapa:** [[hub_tools|Mapa de Ferramentas de Engenharia]]
- **Porte:** grande empresa
- **Macro:** [[negocio_por_setor|Negócio por setor]]
