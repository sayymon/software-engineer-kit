# Design: servidor MCP do kit

Decisões do dono:
- **2026-12-08:** o pacote é publicado no npm pela release e serve pt-BR e en.
- **Mesmo dia, depois:** o servidor roda local com uma cópia do conteúdo. Ele não consulta o GitHub a cada leitura: uma ferramenta sincroniza a cópia, e outra sugere enriquecer o kit por issue ou PR.

## Visão geral

```text
quem usa: cliente MCP (Claude Code, OpenCode, Kiro…)
  └─ npx software-engineer-kit-mcp      (stdio, local)
       ├─ cache local: ~/.cache/software-engineer-kit-mcp/<tag>/   ← pacote de conteúdo de uma release
       │     index, graph e flows (pt-BR e en) + notas em Markdown + guia
       ├─ buscar · ler_nota · ler_fluxo · relacoes      → só o cache, sem rede
       ├─ sincronizar                                     → única leitura de rede: baixa a release mais nova
       └─ sugerir                                         → monta a issue ou o rascunho do PR; quem envia é a pessoa
```

## Pacote de conteúdo da release

A release passa a publicar, ao lado do `site-<tag>.zip`, o asset `kit-conteudo-<tag>.json.gz` e o `.sha256` dele.

```ts
{
  formato: 1,                      // muda só quando o leitor precisa mudar
  versao: 'v2.6.0',
  geradoEm: '2026-12-10',
  idiomas: {
    'pt-BR': { index, graph, flows: { [id]: flow } },
    en:      { index, graph, flows: { [id]: flow } },
  },
  notas: { [fonte]: '<markdown>' }, // content/pt-BR/**, content/en/**, content/guide/**
}
```

- **Um JSON compactado em vez de um tar:** o servidor não extrai arquivos no disco. Sem extração não há travessia de caminho nem dependência de descompactação além do `zlib` do Node.
- **Tamanho:** 3,7 MB compactados, medidos em 2026-12-08 com o mesmo recorte num tar.gz.
- **Origem:** o asset é gerado no job de release, do mesmo build que publica o site.
- **Versões:** a versão do pacote npm e a do conteúdo ficam independentes.
  - Um servidor lê qualquer conteúdo com o `formato` que ele conhece.
  - Se a release nova trouxer um `formato` maior, o `sincronizar` recusa e pede para atualizar o pacote.
  - Isso substitui a decisão anterior de prender a versão do pacote à tag.

## Primeira execução e sincronização

- **Primeira execução:** o servidor começa sem conteúdo. Na primeira ferramenta chamada, ele roda o `sincronizar` uma vez, só se o cache estiver vazio, e avisa que baixou. Depois disso, nenhuma leitura usa rede.
- **`sincronizar`:**
  1. Pergunta ao GitHub qual é a release mais nova, com uma chamada a `api.github.com/repos/sayymon/software-engineer-kit/releases/latest`.
  2. Se a versão for a do cache, responde "já atualizado".
  3. Se for nova, baixa o asset e confere o `sha256`, que vem do asset `.sha256` da mesma release.
  4. Valida o JSON com o Zod do `formato`.
  5. Grava numa pasta nova e troca o ponteiro `atual` só no fim. Se algo falhar no meio, o cache anterior continua valendo.
  6. Guarda as duas últimas versões.
- **Opções do `sincronizar`:** `versao`, para uma tag específica, e `verificar`, que só diz se há versão nova, sem baixar.
- **Todo resultado das ferramentas** traz a versão do cache e a data da sincronização, para o agente saber se o conteúdo está velho.

## Ferramentas

| Ferramenta | Entrada | Saída |
|---|---|---|
| `buscar` | `consulta`; `tipo`, `idioma` e `limite` opcionais | Itens do índice com `id`, `tipo`, `nome`, `descricao` e url do site. Os nomes que casam com a palavra inteira vêm antes dos que casam só pelo prefixo, como na busca do site |
| `ler_nota` | `id`, `idioma` | Front matter útil e corpo em Markdown, com cada `[[id]]` trocado por `[rótulo](url do site)`. No `en` sem overlay, vem o pt-BR com `fallback: true` |
| `ler_fluxo` | `id` da demanda, `idioma` | Raias com missão, passos, perguntas-chave, RACI, artefatos e gates, com url de cada nó |
| `relacoes` | `id`, `idioma` | Arestas que saem e que chegam, com o tipo da relação |
| `sincronizar` | `versao` e `verificar`, opcionais | Versão anterior e nova e o tamanho baixado, ou "já atualizado" |
| `sugerir` | `tipo` (`ferramenta`, `tecnica`, `melhoria`, `correcao`), `titulo`, `descricao`, `fontes` (url e data) e `alvo` (id, opcional) | Itens parecidos que já existem no kit, o link de issue pré-preenchido e, para nota nova, o rascunho do arquivo no formato do kit |

## Contribuição (`sugerir`)

O servidor não guarda credencial nem escreve no GitHub. A ferramenta prepara a contribuição, e quem envia é a pessoa.

1. **Antes de sugerir:** procura no cache o nome e os apelidos parecidos. Se já existir, devolve o item e pergunta se a sugestão é uma correção dele, o que evita duplicata.
2. **Issue:** devolve o link `github.com/sayymon/software-engineer-kit/issues/new?template=content_suggestion.yml&…` com tipo, título, alvo e proposta preenchidos.
   - As fontes vão na proposta, pela regra do kit: dado com fonte e data, e o que não foi confirmado fica "não verificado".
   - A pessoa abre o link, revisa e envia com a própria conta.
   - O link fica abaixo de 8 KB. Se o texto passar disso, ele é cortado com aviso, e a pessoa cola o resto.
3. **PR:** para nota nova, devolve o rascunho do arquivo:
   - caminho em `content/pt-BR/...` pelo tipo;
   - front matter com os campos do schema do tipo, validado com o mesmo Zod do kit;
   - corpo sem travessão nem emoji.
   
   Vem junto o roteiro: fork, branch, `npm run validate` e PR com título em Conventional Commits. O agente de quem usa segue o roteiro com as ferramentas e a conta da pessoa, pedindo o ok dela. O MCP não executa `git` nem `gh`.
4. **Template:** o `content_suggestion.yml` ganha a opção "Nova ferramenta ou técnica" e o rótulo `via-mcp`, posto pelo parâmetro `labels` do link, para o dono filtrar o que veio pelo servidor.

| Opção para abrir issue ou PR | Resultado |
|---|---|
| A. Link pré-preenchido e rascunho do arquivo; a pessoa envia | Proposta: sem credencial no servidor, com revisão humana antes de publicar |
| B. O servidor chama `gh` da máquina | Descartada: o servidor passaria a executar comandos e escrever em nome da pessoa |
| C. Token do GitHub em variável de ambiente | Descartada: credencial no servidor, contra a regra de só leitura e a política de segredos do kit |

## Campo `fonte` na API

O `index.json` ganha, em cada item, o campo opcional `fonte` com o caminho do arquivo:
- uma nota aponta para o `.md`;
- um item gerado do guia aponta para o YAML;
- uma entidade derivada sem arquivo não leva o campo.

No `en`, aponta para o overlay quando ele existe e para o pt-BR quando não existe. É um campo novo, então o endpoint segue na v1. O pacote de conteúdo usa o `fonte` como chave de `notas`, e o servidor só acha uma nota pelo índice, nunca por um caminho vindo do agente.

## `llms.txt`

O build gera o `llms.txt` na raiz do site, com:
- o resumo do kit;
- os fluxos e hubs, cada um com link da página, do JSON e da fonte no GitHub na tag;
- as instruções de leitura (`[[id]]` pelo `index.json`, arquivo pelo `fonte`);
- a instalação do MCP.

O smoke confere o arquivo e os links internos.

## Pacote npm

- **Pasta:** `mcp/` neste repositório, com `package.json` próprio, `name: software-engineer-kit-mcp`, `bin` e SPDX MIT. O nome estava livre no npm em 2026-12-08.
- **Dependências:** só `@modelcontextprotocol/sdk` (1.32.2, MIT, versão exata) e `zod`. Gzip, `fetch` e `crypto` vêm do Node 22.
- **Cache:**
  - Fica em `$XDG_CACHE_HOME` ou `~/.cache` no Linux e no macOS, e em `%LOCALAPPDATA%` no Windows.
  - Pode ser trocado por `--cache <pasta>` na linha de comando do cliente. Não é lido de variável de ambiente.
- **Transporte:** stdio. Um servidor HTTP remoto fica fora do escopo.

## Segurança

- **Leitura:** as quatro ferramentas de leitura não usam rede.
- **Rede:** só no `sincronizar`, numa lista fechada com `api.github.com/repos/sayymon/software-engineer-kit/releases` e os downloads de asset do mesmo repositório (`github.com/.../releases/download/` e o redirecionamento para `objects.githubusercontent.com`).
  - Há limite de 30 s por requisição e de 50 MB por download.
  - O `sha256` é conferido antes de abrir o JSON, e o JSON é validado com o Zod antes de virar cache.
- **Entrada do agente:**
  - O `id` passa por `^[a-z0-9_-]{1,120}$` e precisa existir no índice.
  - `idioma`, `tipo` e `formato` vêm de listas fechadas.
  - As URLs em `fontes` precisam ser `https`, e o servidor não as abre.
  - Textos têm limite de tamanho.
  - `--cache` precisa ser um caminho absoluto, e o servidor grava só dentro dele.
- **Credencial:** nenhuma. Nenhuma variável de ambiente é lida para autenticar.
- **Erros:** mensagem curta, sem stack, caminho local nem corpo de resposta.
- **Saída:** o conteúdo do kit é dado. O README avisa que é texto para o modelo ler, não instrução.
- **Cadeia de suprimentos:**
  - O pacote npm sai por trusted publishing com `--provenance`, sem token guardado, e com SBOM.
  - O asset de conteúdo sai com `sha256`, publicado pelo mesmo workflow da release.

## Publicação

O `release.yml` ganha duas mudanças:
1. **Asset de conteúdo:** o job `verify` gera o `kit-conteudo-<tag>.json.gz` com o `.sha256` dele. O job `release` anexa os dois à release com o `gh release create` que já existe.
2. **Job `publish-mcp`:** depende de `verify` e tem `permissions: id-token: write, contents: read`. Ele faz build do `mcp/` e roda `npm version <tag> --no-git-tag-version` e `npm publish --provenance --access public`. Uma pré-release publica com `--tag next`.

O dono configura o trusted publisher no npm uma vez. O passo fica em `docs/operacao/publicacao.md`.

## Testes

Área nova `mcp` em `tests/areas.ts`:
- **Unidade:**
  - wikilinks, busca, fluxo, relações e validação de entrada;
  - `sugerir`: link abaixo de 8 KB, rascunho que passa no schema, item parecido encontrado.
- **Sincronização:** os testes usam um servidor HTTP local de fixture e cobrem:
  - primeira execução;
  - "já atualizado";
  - versão nova;
  - `sha256` errado, que recusa e mantém o cache;
  - `formato` maior, que recusa;
  - download cortado no meio, que mantém o cache.
- **Integração:** cliente do SDK por stdio chama as seis ferramentas.
- **Abuso:**
  - um id com `../`;
  - um `--cache` relativo;
  - uma URL fora da lista;
  - uma resposta acima do limite;
  - um erro sem stack.
- **Smoke:** `llms.txt`, campo `fonte` e o asset de conteúdo gerado pelo build valendo contra o Zod do `formato` 1.

## Riscos

- **Cache velho:** quem não sincroniza fica com conteúdo antigo. Todo resultado mostra a versão e a data, e o `sincronizar` com `verificar` diz se há versão nova.
- **Limite da API do GitHub:** sem token, são 60 chamadas por hora por IP. O `sincronizar` faz uma chamada, então o risco é baixo.
- **Sugestões de baixa qualidade:** o rótulo `via-mcp` separa essas issues, e o template exige fonte. O kit não aceita conteúdo sem fonte.
