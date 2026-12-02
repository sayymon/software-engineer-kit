# ADR 0010: Biome como formatador e linter

- Status: aceita
- Data da decisão: 2026-12-01 (decisão do dono 4 da spec `arquitetura-e-organizacao`), em vigor desde 2026-12-02 (#37, #47 e #53)
- Escrito por: dono do projeto, com o agente

## Contexto

O kit não tinha linter nem formatador. Não havia ESLint no `package.json` nem configuração dele no histórico, mas 17 comentários `eslint-disable` no código silenciavam regras de um linter que não rodava. O estilo variava entre arquivos e entre autores (pessoas e agentes), e isso pesava na revisão: diffs com mudança de forma misturada à de lógica, e testes difíceis de ler.

Na primeira execução do Biome, 211 arquivos estavam fora do formato e o lint apontou 54 erros e 104 avisos, sem nenhum defeito real entre eles.

O padrão de mercado é ESLint com Prettier. Ser o padrão pesa a favor dele por convenção e conveniência, e essa tendência precisava ser examinada em vez de seguida automaticamente.

## Decisão

Usamos o Biome como formatador e linter único do código TypeScript e Astro (`lib/`, `site/src/`, `tools/`, `tests/` e as configs). O conteúdo (`content/`) e as fixtures ficam de fora. Localmente, `npm run format` formata e `npm run lint` aponta problemas. Na CI, `biome ci` é o primeiro passo do `build-test`: erro de formatação ou de lint falha o PR antes do `validate` e dos testes (fail fast), e aviso só anota o PR.

## Opções consideradas

Medição de 2026-12-02, instalando cada opção numa pasta vazia:

| | Biome 2.6.8 | ESLint + Prettier + typescript-eslint 8.74 |
|---|---|---|
| Pacotes instalados | 2 (o Biome e o binário da plataforma) | 98 |
| Tamanho em disco | 85 MB | 57 MB |
| TypeScript | indiferente | `>=4.8.4 <6.1.0`; o kit usa o 7.0.2 nativo |

| Opção | Resultado |
|---|---|
| A. ESLint + Prettier (com typescript-eslint) | Descartada. Tem mais regras, incluindo as que usam os tipos, mas são duas ferramentas com configurações que precisam combinar, 98 pacotes instalados e TypeScript abaixo de 6.1, quando o kit usa o 7. |
| B. Biome | Escolhida. Formatador e linter num só binário (2 pacotes, sem dependências de terceiros), compatível com o Prettier na formatação e rápido no tamanho do kit: 362 arquivos formatados em cerca de 90 ms e o lint em cerca de 170 ms. |
| C. oxlint | Avaliada depois da escolha. Também é Rust e rápido, mas não formata, então exigiria o Prettier ao lado. |
| D. Só o `tsc` | Descartada. Verifica tipos, mas não formatação, convenções nem padrões suspeitos. Fica como check próprio (`tipos`), complementar ao linter. |

O argumento de peso é a superfície de dependências (2 pacotes contra 98), não o tamanho em disco, em que o binário do Biome é maior.

## Consequências

- Um commit só de formatação (#47, 215 arquivos, `site/dist` idêntico byte a byte) está no `.git-blame-ignore-revs`, para o `git blame` mostrar o autor real de cada linha.
- As regras recomendadas valem, menos as que contrariam idiomas do projeto: `noAssignInExpressions` (`(x ??= []).push()`) e `useIterableCallbackReturn` (`forEach((x) => set.add(x))`), além de `noNonNullAssertion`, `useTemplate` e `noExplicitAny`. Uso proposital de uma regra ligada leva `biome-ignore` com o motivo.
- Custo aceito: sem regras que usam os tipos (como `no-floating-promises` do typescript-eslint). O `tsc` (check `tipos`) cobre parte disso. Se o Biome ganhar essas regras, elas entram por um ADR novo ou por ajuste da configuração.
- Os 17 comentários `eslint-disable` herdados não fazem efeito e devem virar `biome-ignore` ou ser removidos (DT-21).
- 96 avisos (a maioria variáveis e imports sem uso) seguem abertos e aparecem como anotação nos PRs.
