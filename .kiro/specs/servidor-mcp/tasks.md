# Implementation Plan

## Tasks

- [ ] 1. Revisão do dono do `design.md`: cache local com `sincronizar`, pacote de conteúdo na release e `sugerir` sem credencial. _Escopo 1, 2, 6, 7_
- [ ] 2. Campo opcional `fonte` em cada item do `index.json` (Zod em `lib/common/api.ts`, `npm run schema:gen`, `docs/arquitetura/api.md`), com teste de que cada nota aponta para um arquivo que existe. _Escopo 3_
- [ ] 3. `llms.txt` gerado no build, com fluxos, hubs, instruções de leitura e instalação do MCP; o smoke confere a presença e os links. _Escopo 4_
- [ ] 4. Pacote de conteúdo: Zod do `formato` 1, script que gera `kit-conteudo-<tag>.json.gz` e o `.sha256` do build, e smoke que valida o arquivo. _Escopo 2_
- [ ] 5. Pacote `mcp/` (package.json, tsconfig, SPDX, dependências fixadas, cache com troca atômica) e área `mcp` em `tests/areas.ts`; CI (`npm audit`, dependency-review, Biome, dependency-cruiser) lendo a pasta. _Escopo 5_
- [ ] 6. `sincronizar` com primeira execução, verificação de `sha256`, recusa de `formato` maior e cache anterior preservado em falha; testes com servidor local de fixture. _Escopo 2, 6_
- [ ] 7. Ferramentas `buscar`, `ler_nota`, `ler_fluxo` e `relacoes` nos dois idiomas, só no cache, com a resolução de `[[id]]` para links do site. _Escopo 1_
- [ ] 8. `sugerir`: busca de parecidos, link de issue pré-preenchido abaixo de 8 KB, rascunho de nota validado pelo schema do tipo e roteiro do PR; opção "Nova ferramenta ou técnica" e rótulo `via-mcp` no `content_suggestion.yml`. _Escopo 7_
- [ ] 9. Segurança: lista fechada de URL, validação de entrada, limites de tempo e tamanho, erros sem detalhe interno; testes de abuso. Revisão do agente `seguranca`. _Escopo 6_
- [ ] 10. Teste de integração: cliente do SDK por stdio chamando as seis ferramentas. _Critérios de aceite_
- [ ] 11. `release.yml`: asset de conteúdo na release e job `publish-mcp` com trusted publishing, `--provenance` e SBOM; `docs/operacao/publicacao.md` com o passo único do dono no npm. _Escopo 5_
- [ ] 12. README do pacote (instalação nos clientes, sincronização, como sugerir, licenças, aviso de conteúdo como dado), nota de revisão no ADR 0012 e entrada no `AGENTS.md`. _Escopo 5_
- [ ] 13. No fim: primeira publicação na release seguinte, conferida num cliente (`sincronizar`, `ler_fluxo`, `sugerir`); `Estado: concluída` e `npm run specs`. _Critérios de aceite_

A 1 vem antes de tudo. A 2, a 3 e a 4 são independentes do pacote; a 6 depende da 4 e da 5; a 7 e a 8 dependem da 6; a 11 depende da 10.
