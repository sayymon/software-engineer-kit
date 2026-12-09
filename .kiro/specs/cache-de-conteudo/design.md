# Design: cache do conteúdo parseado

Aprovado pelo dono em 2026-12-09, com as decisões 1 a 4 do `requirements.md`.

## Onde entra

- **Notas:** `parseFile` em `lib/common/content/index.ts` é chamada por `loadContent` para cada arquivo de `content/pt-BR` e do overlay.
- **Guia:** `readOne` em `lib/flows/guide/load.ts` lê cada YAML do guia.
- As duas passam a pedir o resultado a um módulo novo, `lib/common/content/cache.ts`, que só conhece caminho, bytes e resultado do parse. Nenhum contexto novo depende de outro (ADR 0008).

## Formato (decisão 1)

```jsonc
// node_modules/.cache/kit-conteudo/parse.json
{
  "formato": 1,
  "yaml": "2.x.y",            // versão da biblioteca: outra versão invalida tudo
  "arquivos": {
    "pt-BR/tools/x.md": { "sha256": "…", "data": { … }, "body": "…" },
    "guide/demandas/bug.yaml": { "sha256": "…", "data": { … } }
  }
}
```

- Os caminhos são relativos a `content/` e sempre com `/`.
- A carga lê o arquivo uma vez por processo, guarda em memória e, ao fim, regrava só se alguma entrada mudou ou saiu.
- Entradas de arquivos que não existem mais são removidas na regravação.

## Fluxo de uma carga

1. Lê `parse.json`; se falhar ou o `formato` ou a versão do `yaml` não baterem, começa vazio.
2. Para cada arquivo: lê os bytes, calcula o sha256 e usa a entrada se o hash bater. Senão, parseia e guarda a entrada. Se o parse falhar, o erro segue como hoje e nada é guardado.
3. Grava `parse.json.tmp-<aleatório>` e faz rename para `parse.json`. Se dois processos gravarem juntos, vale o último, e os dois arquivos são válidos.

## Aquecimento (decisão 2)

- `tests/setup/aquecer-conteudo.ts` como `globalSetup` do `vitest.config.ts`: carrega pt-BR e en uma vez.
- Com `KIT_CACHE=0`, o aquecimento não faz nada.

## Testes

- **Equivalência:** `loadContent` com e sem cache sobre o conteúdo real, comparando o `LoadResult` inteiro.
- **Invalidação:** numa cópia temporária de um conteúdo pequeno, mudar um arquivo e conferir que só ele é parseado de novo (contador de parse injetado).
- **Erro:** arquivo com YAML inválido relata o erro duas vezes seguidas e não entra no cache.
- **Cache quebrado:** JSON truncado, `formato` antigo e versão do `yaml` diferente valem como vazio.
- **Escrita concorrente:** dois processos gravando ao mesmo tempo deixam um `parse.json` válido.
- **Mutações:** tirar a conferência do hash, guardar arquivo com erro e ignorar a versão do `yaml` devem deixar um teste vermelho cada.
