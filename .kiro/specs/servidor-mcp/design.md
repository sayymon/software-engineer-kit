# Design: servidor MCP do kit

Decisões do dono em 2026-12-08: o pacote é publicado no npm pela release; a versão do pacote é a tag do kit; o servidor serve pt-BR e en.

## Visão geral

```text
quem usa: cliente MCP (Claude Code, OpenCode, Kiro…)
  └─ npx software-engineer-kit-mcp@<versão>   (stdio, roda na máquina de quem usa)
       ├─ dados/<idioma>/index.json, graph.json, flows/*.json   ← cópia da API gerada no build da mesma tag
       └─ https://raw.githubusercontent.com/sayymon/software-engineer-kit/v<versão>/<fonte>   ← corpo da nota, na tag
```

O pacote `2.6.0` lê a tag `v2.6.0`, e só ela. Índice, relações, fluxos e Markdown ficam sempre na mesma versão. Para ver conteúdo novo, quem usa atualiza o pacote.

## Fonte dos dados: cópia da API no pacote

O ADR 0012 diz que o servidor "lê a API publicada". Com a versão do pacote presa à tag, ler a API do site quebra a consistência. O site mostra sempre a última release, então um pacote antigo receberia ids que não existem no Markdown da tag dele.

| Opção | Resultado |
|---|---|
| A. Ler a API do site e o Markdown da tag do pacote | Descartada: as duas fontes ficam em versões diferentes quando sai uma release nova e o pacote não é atualizado. |
| B. Ler a API do site e o Markdown da `main` | Descartada pelo ADR 0012: a `main` tem conteúdo ainda não publicado. |
| C. Levar no pacote a API gerada no build da release (`index`, `graph` e `flows` nos dois idiomas) e ler só o Markdown no GitHub, na tag | Proposta: tudo na mesma versão. O índice e os fluxos funcionam sem rede, e só o corpo da nota pede rede. |

Na opção C:
- **Tamanho:** o pacote leva 7,5 MB de JSON por idioma, sem compactar, medidos no build de 2026-12-08. `catalog.json` e `facets.json` ficam de fora.
- **Construtores da API:** continuam no site. Eles não precisam ir para `lib/`, como previa a nota de arquitetura, porque o pacote copia o `site/dist` do build da release.
- **ADR 0012:** ganha uma nota de revisão nas Consequências: "o MCP leva a API da versão dele em vez de ler o site". Precisa do ok do dono.

## Pacote

- **Pasta:** `mcp/` neste repositório.
  - Tem `package.json` próprio, com `name: software-engineer-kit-mcp`, `bin` e `type: module`.
  - Os arquivos de código levam o cabeçalho SPDX MIT. Os dados vêm de conteúdo do kit, licenciado em CC BY 4.0, e isso fica dito no README do pacote.
  - O nome estava livre no npm em 2026-12-08.
- **Dependências:**
  - `@modelcontextprotocol/sdk`, o SDK oficial: versão 1.32.2, MIT, conferida em 2026-12-08. Fica fixado na versão exata.
  - `zod`, que o SDK já pede.
  - Nada além disso. `fetch` é nativo do Node 22.
  - Fazer o protocolo à mão ficou descartado: seria código próprio de protocolo, com o risco que isso traz.
- **Build:** o pacote é compilado com o `tsc` para `mcp/dist/`. Os dados entram por `npm run mcp:dados`, que copia o recorte de `site/dist/<idioma>/api/` para `mcp/dados/`. Nada disso é versionado no git.
- **Transporte:** só stdio, porque o servidor roda na máquina de quem usa. Um servidor HTTP remoto fica fora do escopo.

## Ferramentas

| Ferramenta | Entrada | Saída |
|---|---|---|
| `buscar` | `consulta`; `tipo`, `idioma` e `limite` opcionais | Itens do índice com `id`, `tipo`, `nome`, `descricao` e `url` absoluta. Os nomes que casam com a palavra inteira vêm antes dos que casam só pelo prefixo, a mesma regra da busca do site (`relevancia.ts`) |
| `ler_nota` | `id`, `idioma` | Front matter útil e corpo em Markdown, com cada `[[id]]` e `[[id\|rótulo]]` trocado por `[rótulo](url do site)`. Campos internos saem. No `en` sem overlay, vem o texto pt-BR com `fallback: true` |
| `ler_fluxo` | `id` da demanda, `idioma` | Do `flows/<id>.json`: raias com missão, passos por raia, perguntas-chave, papéis RACI, artefatos e gates, com url de cada nó |
| `relacoes` | `id`, `idioma` | Do `graph.json`: as arestas que saem e as que chegam, com tipo da relação, `id`, `nome` e url |

Os fluxos não têm Markdown, porque nascem do YAML do guia. `ler_nota` com o id de uma demanda aponta para `ler_fluxo`.

## Campo `fonte` na API

O `index.json` ganha, em cada item, o campo opcional `fonte` com o caminho do arquivo no repositório:
- uma nota aponta para o `.md` dela, por exemplo `content/pt-BR/ai/benchmarks/aider_polyglot.md`;
- um item gerado do guia aponta para o YAML, por exemplo `content/guide/demandas/bug.yaml`;
- uma entidade derivada sem arquivo não leva o campo.

No `en`, `fonte` aponta para o overlay quando ele existe e para o pt-BR quando não existe. É um campo novo, então o endpoint segue na v1, pela política do `docs/arquitetura/api.md`. O servidor só lê o Markdown pelo `fonte`, e nunca monta caminho a partir da entrada do agente.

## `llms.txt`

`site/src/pages/llms.txt.ts` gera o arquivo na raiz do site, com:
- o resumo do kit;
- os fluxos (pela `ordem_das_demandas`) e os hubs, cada um com o link da página, do JSON e da fonte no GitHub na tag do build;
- as instruções de leitura do repositório: um `[[id]]` se resolve pelo `index.json`, o arquivo vem do `fonte`, e a fonte se lê na tag;
- a linha de instalação do MCP.

O arquivo é em pt-BR e aponta para a API dos dois idiomas. O smoke confere que ele existe, que cada fluxo da ordem aparece e que os links internos existem no `dist`.

## Segurança

- **Só leitura:** nenhuma ferramenta escreve. O servidor não lê variável de ambiente nem pede token ou credencial.
- **Rede:** só `https://raw.githubusercontent.com/sayymon/software-engineer-kit/v<versão do pacote>/`, numa lista fechada no código. Há limite de 15 s por requisição e de 512 KB por resposta.
- **Entrada do agente:**
  - O `id` passa por `^[a-z0-9_-]{1,120}$` e precisa existir no índice antes de qualquer leitura. O caminho lido é sempre o `fonte` do índice, nunca a entrada, o que fecha travessia de caminho e SSRF.
  - `idioma` vem de uma lista fechada, e `limite` tem teto de 50.
- **Erros:** a mensagem é curta ("nota não encontrada", "GitHub indisponível"), sem stack, caminho local nem corpo da resposta.
- **Saída:** o conteúdo do kit volta como dado. O README do pacote avisa que é texto de terceiros para o modelo, sem instruções embutidas.
- **Cadeia de suprimentos:**
  - Dependências fixadas na versão exata, com `package-lock` próprio dentro de `mcp/`.
  - O `npm audit` e o dependency-review do CI passam a ler `mcp/`.
  - SBOM gerado no job de publicação.
- **Publicação:**
  - Trusted publishing do npm (OIDC do GitHub Actions), sem token guardado em segredo.
  - `--provenance` liga o pacote ao commit da tag.
  - O dono configura o trusted publisher no npm uma vez.

## Publicação

O `release.yml` ganha o job `publish-mcp`, que depende de `verify`, roda na tag e tem `permissions: id-token: write, contents: read`. Os passos:
1. `npm ci` e build do site, ou o artefato do site já gerado pelo `verify`;
2. `npm run mcp:dados` e build do pacote;
3. `npm version <tag sem v> --no-git-tag-version` dentro de `mcp/`;
4. `npm publish --provenance --access public`.

Uma tag de pré-release (com `-`) publica com `--tag next`.

## Testes

Área nova `mcp` em `tests/areas.ts`:
- **Unidade:** resolução de wikilinks, busca, montagem do fluxo e das relações, e validação de entrada (id inválido, id fora do índice, idioma fora da lista). A rede é simulada.
- **Integração:** cliente do SDK fala com o servidor por stdio e chama as quatro ferramentas. Os dados vêm de um `dist` pequeno de fixture, e o Markdown é servido por um `fetch` simulado.
- **Segurança:**
  - um id com `../` falha;
  - uma resposta acima do limite é cortada;
  - uma URL fora da lista não é chamada;
  - uma mensagem de erro não carrega stack.
- **Smoke:** `llms.txt` e campo `fonte`.

## Riscos

- **Pacote desatualizado:** quem não atualiza o pacote fica numa versão antiga. A ferramenta `buscar` devolve a versão em todo resultado, e o README explica como atualizar.
- **Limite do GitHub:** o raw do GitHub tem limite de taxa sem autenticação, não verificado para o raw. Uma conversa lê poucas notas, então o risco é baixo, e o servidor guarda em memória o que já leu.
- **Pacote novo no npm a cada release:** qualquer falha na publicação aparece no workflow de release, que precisa de revisão.
