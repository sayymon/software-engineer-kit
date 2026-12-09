# Requirements: notificações do site

Estado: rascunho; ideia do dono registrada em 2026-12-08, ainda sem decisões nem design.

## Objetivo

Avisar quem acompanha o kit sobre ferramentas novas, atualizações de conceitos e outras novidades.

## Requisitos iniciais
- THE inscrição SHALL ser opcional, pedida só por ação da pessoa, e fácil de desfazer.
- THE pessoa SHALL poder escolher os assuntos.

## Pontos a resolver antes do design
- O site é estático; Web Push precisa de um serviço que guarde as inscrições e envie as mensagens. Isso traz custo, operação e dado pessoal a proteger.
- Alternativas sem servidor próprio: página "Novidades" com selo de não lidas guardado no navegador, e feed RSS ou Atom.
- De onde saem as novidades (notas de release, datas de verificação do conteúdo).
