# Design: guia jurídico

## Peças

1. **Levantamento com fonte.** `docs/registros/reviews/guia-juridico-fontes.md` (pesquisa em fonte primária) e a pesquisa de privacidade existente. Insumo, fora de `content/`.
2. **Notas abstratas por tema**, em `content/pt-BR/fundamentals/` (pasta a decidir, sugestão `legal/`), tipo `abordagem`, com `npm run ids:lock`. Agnósticas: sem ferramenta, empresa nem versão.
3. **Notas por jurisdição**, concretas, apontando para a abstrata, cada uma com artigo, URL e data de acesso.
4. **Trilha jurídica** como jornada (tipo `jornada`), por momento da demanda, ligada às subtarefas de refinamento, construção, operação e disputa dos fluxos.
5. **Papéis de perícia** em `papeis.yaml`, `atuacao_de_agente: nao`, sem aparecer no seletor padrão.
6. **Aviso fixo** "não é parecer jurídico", com teste que falha se faltar numa página do guia.

## Ordem

1. Pesquisa em fonte primária (em andamento em 2026-12-05).
2. Leitura conjunta com o dono e decisões sobre cada tema.
3. Notas abstratas e por jurisdição.
4. Trilha e papéis.
5. Revisão jurídica antes de publicar.

## Riscos

- Lei muda: cada nota guarda a data de acesso e o check de frescor vale também aqui.
- Projeto de lei de IA no Brasil pode mudar de estado: a nota diz "projeto" ou "lei" conforme a fonte datada.
- Confundir apoio com parecer: o aviso e o papel de apoio mitigam, e a revisão jurídica fecha.
