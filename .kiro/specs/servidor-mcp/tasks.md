# Implementation Plan

## Tasks

- [x] 1. Revisão do dono do `design.md`: download sob demanda com manifest por idioma, nomes em inglês, `suggest` sem credencial e convite de estrela. _Escopo 1, 2, 6, 7_: aprovado pelo dono em 2026-12-08, com o nome `sek-mcp`.
- [x] 2. Campo opcional `fonte` em cada item do `index.json` (Zod em `lib/common/api.ts`, `npm run schema:gen`, `docs/arquitetura/api.md`), com teste de que cada nota aponta para um arquivo que existe. _Escopo 3_: feito em 2026-12-08. 3.078 dos 3.099 itens têm `fonte` nos dois idiomas; os 21 tipos de artefato, gerados em `lib/guide/taxonomia.ts`, ficam sem o campo.
- [x] 3. `llms.txt` gerado no build, com fluxos, hubs, instruções de leitura e instalação do MCP; o smoke confere a presença e os links. _Escopo 4_: feito em 2026-12-08. 51 linhas, em inglês: instruções de leitura, os 20 fluxos da ordem do guia e os 9 hubs; a linha do MCP só aparece quando `mcp/package.json` existir. O smoke confere os fluxos e os links.
- [x] 4. Assets de conteúdo: Zod do `formato` 1, script que gera `kit-manifest-<locale>-<tag>.json.gz` (índice, relações, caminho local em inglês e `sha256` de cada arquivo) e `kit-flows-<locale>-<tag>.json.gz`, com `.sha256`; smoke que valida os dois. _Escopo 2_: feito em 2026-12-08. Zod em `mcp/src/formato.ts`, gerador em `tools/mcp/` (`npm run mcp:conteudo -- --out <pasta>`). Medido no build: manifest de 397 KB e fluxos de 612 KB por idioma, compactados; 3.099 itens, 26.520 relações, 1.867 notas e 21 fluxos.
- [ ] 5. Pacote `mcp/` (package.json, tsconfig, SPDX, dependências fixadas, cache com troca atômica) e área `mcp` em `tests/areas.ts`; CI (`npm audit`, dependency-review, Biome, dependency-cruiser) lendo a pasta. _Escopo 5_
- [ ] 6. Download sob demanda e `sync` (`check`, `version`, `all`): manifest na primeira chamada do idioma, nota e fluxos ao ler, `sha256` conferido, notas iguais reaproveitadas, recusa de `formato` maior e cache anterior preservado em falha; testes com servidor local de fixture. _Escopo 2, 6_
- [ ] 7. Ferramentas `search`, `read_note`, `read_flow` e `get_relations`, com nome, parâmetros e descrições em inglês, nos dois idiomas, com a resolução de `[[id]]` para links do site. _Escopo 1_
- [ ] 8. `suggest`: busca de parecidos, link de issue pré-preenchido abaixo de 8 KB, rascunho de nota validado pelo schema do tipo e roteiro do PR; opção "Nova ferramenta ou técnica" e rótulo `via-mcp` no `content_suggestion.yml`. Convite de estrela no campo `hint`, com frequência, teto e `--no-star-hint`. _Escopo 7_
- [ ] 9. Segurança: lista fechada de URL, validação de entrada, limites de tempo e tamanho, erros sem detalhe interno; testes de abuso. Revisão do agente `seguranca`. _Escopo 6_
- [ ] 10. Teste de integração: cliente do SDK por stdio chamando as seis ferramentas pelos nomes em inglês. _Critérios de aceite_
- [ ] 11. `release.yml`: asset de conteúdo na release e job `publish-mcp` com trusted publishing, `--provenance` e SBOM; `docs/operacao/publicacao.md` com o passo único do dono no npm. _Escopo 5_
- [ ] 12. README do pacote em inglês (instalação nos clientes, `sync`, como sugerir, convite de estrela, licenças, aviso de conteúdo como dado), nota de revisão no ADR 0012 e entrada no `AGENTS.md`. _Escopo 5_
- [ ] 13. No fim: primeira publicação na release seguinte, conferida num cliente (`sync`, `read_flow`, `suggest`); `Estado: concluída` e `npm run specs`. _Critérios de aceite_

A 1 vem antes de tudo. A 2, a 3 e a 4 são independentes do pacote; a 6 depende da 4 e da 5; a 7 e a 8 dependem da 6; a 11 depende da 10.
