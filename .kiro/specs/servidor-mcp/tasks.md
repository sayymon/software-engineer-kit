# Implementation Plan

## Tasks

- [ ] 1. Revisão do dono do `design.md`, em especial a opção C (cópia da API no pacote) e a nota de revisão do ADR 0012. _Escopo 2_
- [ ] 2. Campo opcional `fonte` em cada item do `index.json` (Zod em `lib/common/api.ts`, `npm run schema:gen`, `docs/arquitetura/api.md`), com teste de que cada nota aponta para um arquivo que existe. _Escopo 3_
- [ ] 3. `llms.txt` gerado no build, com fluxos, hubs, instruções de leitura e instalação do MCP; o smoke confere a presença e os links. _Escopo 4_
- [ ] 4. Pacote `mcp/` (package.json, tsconfig, SPDX, dependências fixadas, `npm run mcp:dados`) e área `mcp` em `tests/areas.ts`; CI (`npm audit`, dependency-review, Biome, dependency-cruiser) lendo a pasta. _Escopo 5_
- [ ] 5. Ferramentas `buscar`, `ler_nota`, `ler_fluxo` e `relacoes` nos dois idiomas, com testes de unidade e a resolução de `[[id]]` para links do site. _Escopo 1_
- [ ] 6. Segurança: lista fechada de URL, validação de `id` e `idioma`, limites de tempo e tamanho, erros sem detalhe interno; testes de abuso. Revisão do agente `seguranca`. _Escopo 6_
- [ ] 7. Teste de integração: cliente do SDK por stdio chamando as quatro ferramentas sobre um `dist` de fixture. _Critérios de aceite_
- [ ] 8. Job `publish-mcp` no `release.yml` com trusted publishing, `--provenance`, versão da tag e SBOM; `docs/operacao/publicacao.md` com o passo único do dono no npm. _Escopo 5_
- [ ] 9. README do pacote (instalação nos clientes, licenças, aviso de conteúdo como dado), nota de revisão no ADR 0012 e entrada no `AGENTS.md`. _Escopo 5_
- [ ] 10. No fim: primeira publicação na release seguinte, conferida com `npx software-engineer-kit-mcp@<versão>` num cliente; `Estado: concluída` e `npm run specs`. _Critérios de aceite_

A 1 vem antes de tudo. A 2 e a 3 são independentes do pacote; a 5 depende da 2 e da 4; a 8 depende da 7.
