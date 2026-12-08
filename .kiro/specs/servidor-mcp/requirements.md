# Servidor MCP do kit

Estado: rascunho em 2026-12-03, decidido pelo dono como direção no ADR 0012. Em 2026-12-08 o dono decidiu distribuição (npm, pela release), versão (a do pacote é a tag do kit) e idiomas (pt-BR e en); design e tarefas para revisão. Nenhum código foi escrito.

## Contexto

O kit quer ser consultado por agentes de IA sem que eles baixem páginas HTML ([ADR 0012](../../../docs/arquitetura/adr/0012-conteudo-legivel-por-modelos.md)). A API estática do ADR 0005 tem o índice (2.513 itens), as relações e os 13 fluxos, mas não o texto das notas. O texto está no Markdown do repositório público, com wikilinks `[[id]]` que só se resolvem pelo índice.

## Escopo

1. Ferramentas do servidor: buscar por nome ou tipo, ler uma nota pelo id com os links resolvidos, ler um fluxo com raias, passos e perguntas-chave, e listar as relações de um id.
2. Fonte: a API publicada e o Markdown no GitHub na tag da última release, nunca a `main`.
3. Campo do caminho-fonte em cada item do `index.json`, com o schema da Fase 5 da spec `arquitetura-e-organizacao`.
4. O `llms.txt` com fluxos e hubs e as instruções de leitura do repositório.
5. Pacote e publicação: nome, registro, versão, assinatura e como o dono publica.
6. Segurança: só leitura, sem token nem credencial, só os domínios do site e do GitHub, e entrada do agente tratada como não confiável.

## Critérios de aceite

- Um agente com o servidor instalado lê uma nota e um fluxo pelo id e recebe links que funcionam.
- O servidor só lê a tag publicada e não precisa de credencial.
- O `llms.txt` é gerado no build e verificado pelo smoke.
- `npm run validate`, `npm test` e `npm run smoke` passam.

## Origem

ADR 0012, decidido pelo dono em 2026-12-03.
