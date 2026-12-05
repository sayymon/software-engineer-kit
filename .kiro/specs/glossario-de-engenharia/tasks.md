# Implementation Plan

## Tasks

- [ ] 1. Conferir o inventário (`design.md`, seção 1) contra `content/ids.lock.json` e o build: ids propostos livres, notas de destino existentes, número real de rótulos com termo. Decisões 1 a 5 aceitas em lote (D19); a 6 aguarda confirmação do dono (selo da D16 como aviso de rascunho). Registrar no `requirements.md` o que o PR mudar. _Requirements 1, 2_
- [ ] 2. Campo `glossario` em `baseShape` (e por herança em `derived`), com teste de esquema. `lib/common/glossario/index.ts` com `indexar` e `ligarPrimeiraMencao`, testes primeiro. _Requirements 2, 6_
- [ ] 3. Check `glossario` no `validate` (itens 1 a 4 do `design.md`, seção 7) com `--self-test`. Nesta tarefa o mapa `TERMOS` nasce vazio e `SEM_TERMO` lista as chaves de hoje, para o check entrar verde. _Requirement 9_
- [ ] 4. Apelidos e `glossario: true` nas notas que já existem (seções 1.2 a 1.5, coluna "apelido"), com `descricao` encurtada quando passa de 160 caracteres. Sem nota nova. _Requirements 1, 2_
- [ ] 5. Notas novas do modelo do fluxo (seção 1.1), nascendo em rascunho e só curadas por lote da `sessao-editorial` (D16), em `content/pt-BR/fundamentals/processo/`, com fonte, overlay `en` de `nome` e `descricao`, `ids:lock` e entrada no `hub_fundamentals`. _Requirements 1, 10_
- [ ] 6. Notas novas de dia a dia, incidente, segurança e produto (seções 1.2 a 1.5, coluna "nova"), cada uma na pasta da área ou em `tecnicas.yaml`. Coordenar EPSS, KEV e ART com as lacunas de Segurança e de Escala antes de escrever, para não nascer nota duplicada. _Requirement 1_
- [ ] 7. Endpoint `api/glossario.json` v1 com schema, entrada em `tools/schema/api.ts`, smoke e `docs/arquitetura/api.md`. _Requirement 7_
- [ ] 8. Página `/[locale]/glossario/` com índice de letras e a seção "Como ler o kit" (chaves `glossario.kit.*` em pt-BR e en), link no rodapé, `docs/produto/mapa-do-site.md`. Teste de navegador sem JS. _Requirement 3_
- [ ] 9. Rótulos com link: `TERMOS` preenchido, helper `rotulo`, troca nos cabeçalhos dos fluxos, selos de tipo e legenda. As chaves saem de `SEM_TERMO` e o check passa a valer estrito para elas. _Requirement 4_
- [ ] 10. Dica acessível nas letras R, A, C e I do painel e na legenda, no lugar do `<abbr title>`. Teste de teclado, toque e Esc. Conferir o suporte de `popover` na matriz de navegadores e usar o fallback se preciso. _Requirement 4_
- [ ] 11. Rótulos "Atuação de agente" e "Tipo de artefato" em `TERMOS`, depois do D23 da `correcoes-da-avaliacao` (valores de enum traduzidos). _Requirement 5_
- [ ] 12. Ligação da primeira menção no build (corpo e campos de texto) e no painel da tarefa (lendo `api/glossario.json`). Medir o tamanho do HTML antes e depois em três páginas de fluxo e registrar no PR. _Requirement 6_
- [ ] 13. Busca: bloco "Definição" antes dos resultados e peso das notas do glossário. Testes de RACI, gate, SEV e IC no mesmo arquivo de consultas de referência do lote busca da `correcoes-da-avaliacao`. _Requirement 8_
- [ ] 14. Catraca de siglas (item 5 do check) com a base em `tools/validate/glossario-base.json`, e termos do glossário no `relatorio:nivel`. _Requirement 9_
- [ ] 15. No fim: `Estado: concluída`, `npm run specs`, suíte completa, build e smoke. _Requirement 10_

As tarefas 2 e 3 vêm antes de todas. A 4, a 5 e a 6 são de conteúdo e podem correr em paralelo. A 7 vem antes da 8, da 12 e da 13. A 9 e a 10 dependem da 5, porque os rótulos do fluxo apontam para as notas novas. A spec `experiencia-por-papel` usa as notas da tarefa 5 na página de entrada do iniciante.
