# Servidor MCP do kit

Estado: rascunho em 2026-12-03, decidido pelo dono como direção no ADR 0012. Em 2026-12-08 o dono decidiu distribuição (npm, pela release) e idiomas (pt-BR e en), e depois trocou a leitura pela tag por uma cópia local do conteúdo com ferramenta de sincronização, mais uma ferramenta para sugerir enriquecer o kit por issue ou PR; design e tarefas para revisão. Nenhum código foi escrito.

## Contexto

O kit quer ser consultado por agentes de IA sem que eles baixem páginas HTML ([ADR 0012](../../../docs/arquitetura/adr/0012-conteudo-legivel-por-modelos.md)). A API estática do ADR 0005 tem o índice (2.513 itens), as relações e os 13 fluxos, mas não o texto das notas. O texto está no Markdown do repositório público, com wikilinks `[[id]]` que só se resolvem pelo índice.

## Escopo

1. Ferramentas do servidor: buscar por nome ou tipo, ler uma nota pelo id com os links resolvidos, ler um fluxo com raias, passos e perguntas-chave, e listar as relações de um id.
2. Fonte: cópia local do conteúdo de uma release (índice, relações, fluxos e Markdown), atualizada pela ferramenta `sincronizar`; nunca a `main`. As leituras não usam rede.
3. Campo do caminho-fonte em cada item do `index.json`, com o schema da Fase 5 da spec `arquitetura-e-organizacao`.
4. O `llms.txt` com fluxos e hubs e as instruções de leitura do repositório.
5. Pacote e publicação: nome, registro, versão, assinatura e como o dono publica.
6. Segurança: sem token nem credencial, rede só na sincronização e só para o GitHub do kit, conteúdo baixado com `sha256` conferido, e entrada do agente tratada como não confiável.
7. Contribuição: a ferramenta `sugerir` procura itens parecidos e prepara a issue (link pré-preenchido) ou o rascunho do PR para nova ferramenta, técnica, melhoria ou correção; quem envia é a pessoa, com a própria conta.

## Critérios de aceite

- Um agente com o servidor instalado lê uma nota e um fluxo pelo id e recebe links que funcionam.
- O servidor lê só conteúdo de release, funciona sem rede depois da primeira sincronização e não precisa de credencial.
- `sugerir` devolve um link de issue que abre o template do kit preenchido, e um rascunho de nota que passa no `npm run validate`.
- O `llms.txt` é gerado no build e verificado pelo smoke.
- `npm run validate`, `npm test` e `npm run smoke` passam.

## Origem

ADR 0012, decidido pelo dono em 2026-12-03.
