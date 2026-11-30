---
id: reconstrucao_clean_room
tipo: abordagem
nome: Reconstrução clean room
descricao: Reimplementar um comportamento a partir de uma especificação, sem que quem escreve o código novo veja o interior do original.
exemplo: Uma pessoa descreve telas e regras observáveis; outra, que nunca leu o original, implementa a partir dessa descrição.
quando_usar:
  - Quando é preciso substituir um sistema sem derivar do código original.
  - Quando a reimplementação precisa de um registro de que partiu só do comportamento observável.
quando_evitar:
  - Quando a mesma pessoa ou o mesmo contexto de agente já leu o interior do original.
  - 'Como garantia jurídica: marcas, patentes e conteúdo têm regras próprias.'
status: rascunho
publico: false
fonte_ids:
  - craft_repo
fontes:
  - id: craft_repo
    tipo: artigo
    titulo: 'Craft Anything: modos Clean room e Deep'
    link: https://github.com/storytold/craft-anything
    status_revisao: pendente
    proxima_revisao: '2027-11-29'
dataVerificacao: '2026-11-29'
tags:
  - engenharia-reversa
  - fundamentos
---
# Reconstrução clean room
## Como funciona
1. Quem observa produz a especificação, só com comportamento externo.
2. Quem implementa recebe a especificação e nada do original.
3. A comparação é feita por testes de comportamento.

O modo Clean room do [[craft_anything|Craft Anything]] recusa ferramentas que olham o interior do alvo, mas não é um sandbox: o agente continua com as permissões de quem o roda.
