# Design: servidor MCP do kit

Decisões do dono:
- **2026-12-08:** o pacote é publicado no npm pela release e serve pt-BR e en.
- **Mesmo dia, depois:** o servidor roda local, sem consultar o GitHub a cada leitura, com uma ferramenta que sincroniza e outra que sugere enriquecer o kit por issue ou PR.
- **Mesmo dia, por fim:** nomes em inglês, download só do que a conversa usa, envio pela conta da pessoa e convite para dar estrela.

## Visão geral

Decisões do dono, na segunda revisão do mesmo dia:
- **Nomes e descrições em inglês:** as ferramentas têm nome e descrição em inglês.
- **Pasta local em inglês:** os arquivos locais seguem os nomes em inglês.
- **Download sob demanda:** o servidor baixa só o que a conversa usa.
- **Contribuição pela conta da pessoa:** quem envia issue ou PR é a pessoa. O servidor pode sugerir uma estrela no repositório, conforme o contexto.

```text
quem usa: cliente MCP (Claude Code, OpenCode, Kiro…)
  └─ npx sek-mcp      (stdio, local)
       cache ~/.cache/sek-mcp/<tag>/<locale>/
         ├─ manifest.json                       ← baixado na 1ª chamada do idioma (~350 KB gz): índice, relações, hash de cada arquivo
         ├─ flows/<id>.json                     ← baixado ao ler o fluxo
         └─ fundamentals/patterns/cqrs.md       ← baixado ao ler a nota, no caminho da rota em inglês do site
       search · read_note · read_flow · get_relations   → cache; o que falta é baixado da mesma tag e conferido pelo hash
       sync                                              → troca de versão (ou baixa tudo para uso sem rede)
       suggest                                           → parecidos + issue pré-preenchida + rascunho de nota/PR
```

## Conteúdo sob demanda

A release publica dois tipos de asset por idioma, cada um com o seu `.sha256`:
- **`kit-manifest-<locale>-<tag>.json.gz`:** tem `format`, `version`, `items` (o índice), `relations` e `files` (as notas). Cada item da lista traz `id`, caminho local, origem e `sha256`. Ocupa cerca de 350 KB compactado (medido em 2026-12-08).
- **`kit-flows-<locale>-<tag>.json.gz`:** tem os 21 fluxos do idioma, com cerca de 720 KB compactado.

Por que os fluxos vão num asset próprio:
- eles não têm arquivo no repositório, porque nascem do YAML do guia;
- um asset por fluxo encheria a release.

O fluxo é baixado no primeiro `read_flow` e serve a todos os fluxos depois disso.

Cada nota é lida no repositório, na tag (`raw.githubusercontent.com/sayymon/software-engineer-kit/<tag>/<fonte>`):
- o arquivo da tag não muda, então o servidor não precisa perguntar se houve atualização;
- o `sha256` do manifest confere cada arquivo antes de gravar.

Uma nota lida fica no cache, e a próxima leitura dela não usa rede.

- **Primeira chamada de um idioma:** baixa só o manifest daquele idioma. Quem só usa en não baixa o pt-BR.
- **`sync`:**
  - Pergunta qual é a release mais nova, com uma chamada à API de releases do GitHub.
  - Se houver versão nova, troca o manifest. As notas da versão anterior que têm o mesmo `sha256` são reaproveitadas sem novo download.
  - Opções: `check`, que só diz se há versão nova; `version`, para uma tag específica; e `all`, que baixa todas as notas e fluxos do idioma para uso sem rede.
- **Atualização do cache:** grava numa pasta nova e troca o ponteiro `current` só no fim. Se algo falhar, o cache anterior continua valendo.
- **Versões:** a versão do pacote npm e a do conteúdo são independentes. O servidor lê os manifests com o `format` que conhece. Um `format` maior faz o `sync` recusar e pedir a atualização do pacote.
- **Em todo resultado:** vão a versão do cache e a data do último `sync`.

## Nomes em inglês

- **Ferramentas:** `search`, `read_note`, `read_flow`, `get_relations`, `sync` e `suggest`.
  - Os parâmetros também são em inglês: `query`, `type`, `locale`, `limit`, `id`, `check`, `version`, `all` e `kind`.
  - A descrição de cada ferramenta e de cada parâmetro é em inglês. É o texto que o modelo lê para escolher a ferramenta.
  - Os valores de `locale` são `pt-BR` e `en`, e o padrão é `en`.
  - Quando a nota en não tem overlay, a resposta vem em pt-BR com `fallback: true`. Hoje é o caso de todas as notas.
- **Pasta local:** segue a rota em inglês do site, de modo que `/en/fundamentals/patterns/cqrs/` vira `en/fundamentals/patterns/cqrs.md`.
- **Limite medido:**
  - As pastas já estão em inglês nas rotas: `tools` (1.109 itens), `flows` (961), `fundamentals` (412) e `ai` (399), entre outras.
  - O nome do arquivo é o id da nota, e parte dos ids está em português, como `monolito_jvm_corporativo`.
  - Trocar o id muda URL e `ids.lock.json`, então fica fora desta spec. Se o dono quiser id em inglês, a decisão vai para a spec `renomeacao-software-engineering-kit` ou um ADR que revise o 0011. O manifest guarda o caminho local, então o servidor acompanha sem mudar código.
- **Repositório:** os arquivos em `content/` seguem com os nomes atuais. A pasta local é montada pelo manifest.

## Código do pacote em inglês

Decisão do dono em 2026-12-08: tudo o que fica dentro de `mcp/` é em inglês, porque o pacote é publicado para quem não lê português.
- **Em inglês:**
  - nomes de arquivo e de pasta (`format.ts`, `options.ts`, `server.ts`, `cache.ts`);
  - funções, tipos e opções (`cacheFolder`, `insideOf`, `writeAtomic`, `switchVersion`, `parseOptions`, `createServer`);
  - campos do formato dos assets (`format`, `version`, `generatedAt`, `items`, `relations`, `files`, `source`, `flows`) e do `state.json` (`current`, `syncedAt`, `starHint`).
- **Seguem a convenção do kit (português):**
  - o gerador em `tools/mcp/`, que é ferramenta interna;
  - os testes em `tests/mcp/`;
  - a API do site. O gerador traduz `tipo`, `nome`, `descricao` e `fonte` ao montar o manifest.

## Ferramentas

| Ferramenta | Entrada | Saída |
|---|---|---|
| `search` | `query`; `type`, `locale` e `limit` opcionais | Itens do índice com `id`, `type`, `name`, `description` e url do site. Os nomes que casam com a palavra inteira vêm antes dos que casam só pelo prefixo |
| `read_note` | `id`, `locale` | Front matter útil e corpo em Markdown, com cada `[[id]]` trocado por `[rótulo](url do site)`. Mostra também o caminho local |
| `read_flow` | `id` da demanda, `locale` | Raias com missão, passos, perguntas-chave, RACI, artefatos e gates, com url de cada nó |
| `get_relations` | `id`, `locale` | Arestas que saem e que chegam, com o tipo da relação |
| `sync` | `check`, `version` e `all`, opcionais | Versão anterior e nova, o que foi baixado e o tamanho, ou "up to date" |
| `suggest` | `kind` (`tool`, `technique`, `improvement`, `fix`), `title`, `description`, `sources` (url e data) e `target` (id, opcional) | Itens parecidos que já existem, o link de issue pré-preenchido e, para nota nova, o rascunho do arquivo no formato do kit |

## Contribuição (`suggest`)

O servidor não guarda credencial nem escreve no GitHub. A ferramenta prepara a contribuição, e quem envia é a pessoa, com a própria conta.

1. **Antes de sugerir:** procura no índice nomes e apelidos parecidos. Se já existir, devolve o item e pergunta se a sugestão é uma correção dele.
2. **Issue:** devolve o link `github.com/sayymon/software-engineer-kit/issues/new?template=content_suggestion.yml&labels=via-mcp&…` com tipo, título, alvo e proposta preenchidos.
   - As fontes vão com data, e o que não foi confirmado fica "não verificado".
   - O link fica abaixo de 8 KB. Se o texto passar disso, ele é cortado com aviso.
3. **PR:** para nota nova, devolve o rascunho do arquivo:
   - caminho em `content/pt-BR/...`, onde o conteúdo do kit nasce;
   - front matter validado pelo Zod do tipo;
   - corpo sem travessão nem emoji.
   
   Vem junto o roteiro: fork, branch, `npm run validate` e PR em Conventional Commits. O agente de quem usa segue o roteiro com a conta da pessoa e o ok dela. O MCP não executa `git` nem `gh`.
4. **Template:** o `content_suggestion.yml` ganha a opção "New tool or technique / Nova ferramenta ou técnica" e o rótulo `via-mcp`.

| Opção para abrir issue ou PR | Resultado |
|---|---|
| A. Link pré-preenchido e rascunho do arquivo; a pessoa envia | Escolhida pelo dono: sem credencial no servidor, com revisão humana antes de publicar |
| B. O servidor chama `gh` da máquina | Descartada: o servidor passaria a executar comandos e escrever em nome da pessoa |
| C. Token do GitHub em variável de ambiente | Descartada: credencial no servidor, contra a política de segredos do kit |

## Convite para dar estrela

O servidor pode lembrar a pessoa de dar estrela no repositório quando o kit ajudou. Quem dá a estrela é a pessoa, porque o servidor não tem conta nem token.

- **Quando aparece:** só depois de um uso que deu certo e indica valor, e com espaçamento:
  - um `read_flow` respondido;
  - um `suggest` montado;
  - a primeira `sync` concluída.
  
  Antes disso, a pessoa precisa ter feito pelo menos 10 chamadas que deram certo, e o convite aparece no máximo uma vez a cada 30 dias. Nunca aparece em erro, em `search` ou em resposta vazia.
- **Forma:** um campo `hint` separado do conteúdo, em inglês, e a ferramenta pede ao modelo que repasse o convite só se fizer sentido na conversa. O texto é "If the kit helped, a star at github.com/sayymon/software-engineer-kit helps other engineers find it."
- **Desligar:** com `--no-star-hint`. O servidor também para de mostrar depois de 3 convites.
- **Privacidade:**
  - O contador fica num arquivo local do cache, com chamadas, data do último convite e convites mostrados.
  - Nada sai da máquina: sem telemetria e sem chamada ao GitHub para saber se a pessoa já deu estrela.

## Campo `fonte` na API

O `index.json` ganha, em cada item, o campo opcional `fonte` com o caminho do arquivo:
- uma nota aponta para o `.md`;
- um item gerado do guia aponta para o YAML;
- uma entidade derivada sem arquivo não leva o campo.

No `en`, aponta para o overlay quando ele existe e para o pt-BR quando não existe. É um campo novo, então o endpoint segue na v1. O manifest usa o `fonte` como origem (campo `source` de `files`) do download. O servidor só acha uma nota pelo índice, nunca por um caminho vindo do agente.

## `llms.txt`

O build gera o `llms.txt` na raiz do site, com:
- o resumo do kit;
- os fluxos e hubs, cada um com link da página, do JSON e da fonte no GitHub na tag;
- as instruções de leitura (`[[id]]` pelo `index.json`, arquivo pelo `fonte`);
- a instalação do MCP.

O smoke confere o arquivo e os links internos.

## Pacote npm

- **Pasta:** `mcp/` neste repositório, com `package.json` próprio, `name: sek-mcp`, `bin` e SPDX MIT. O nome `sek-mcp` (Software Engineer Kit), escolhido pelo dono, estava livre no npm em 2026-12-08.
- **Dependências:** só `@modelcontextprotocol/sdk` (1.32.2, MIT, versão exata) e `zod`. Gzip, `fetch` e `crypto` vêm do Node 22.
- **Workspace:** o `mcp/` é um workspace do npm da raiz, com um lock só. O `npm ci`, o `npm audit` e o dependency-review da CI passam a cobrir o pacote sem passo novo.
  - O SDK traz 86 pacotes, entre eles Express e Hono, usados no transporte HTTP que o servidor não usa (medido em 2026-12-08).
  - O pacote fica `private` até a tarefa 12, e o `llms.txt` só mostra a instalação quando ele deixar de ser.
- **Estado local:** fica no cache, no `state.json`, com a versão atual, a data do último `sync` e o contador do convite. Nenhum dado pessoal vai para ele.
- **Cache:**
  - Fica em `$XDG_CACHE_HOME` ou `~/.cache` no Linux e no macOS, e em `%LOCALAPPDATA%` no Windows.
  - Pode ser trocado por `--cache <pasta>` na linha de comando do cliente. Não é lido de variável de ambiente.
- **Transporte:** stdio. Um servidor HTTP remoto fica fora do escopo.

## Segurança

- **Rede:** lista fechada de destinos:
  - `api.github.com/repos/sayymon/software-engineer-kit/releases`;
  - os downloads de asset do mesmo repositório (`github.com/.../releases/download/` e o redirecionamento para `release-assets.githubusercontent.com` ou `objects.githubusercontent.com`), com a lista conferida a cada redirecionamento;
  - `raw.githubusercontent.com/sayymon/software-engineer-kit/<tag do manifest>/`, onde a tag vem do manifest e não do agente.
- **Limites e integridade:**
  - Há limite de 30 s por requisição, de 10 MB por manifest e de 1 MB por nota.
  - Todo arquivo tem o `sha256` conferido antes de ser gravado.
  - O manifest é conferido pelo `.sha256` da release e validado pelo Zod do `format`.
- **Entrada do agente:**
  - O `id` passa por `^[a-z0-9_-]{1,120}$` e precisa existir no manifest. O caminho lido e o gravado vêm sempre do manifest, nunca da entrada.
  - O caminho local é normalizado e precisa ficar dentro da pasta do cache.
  - `locale`, `type`, `kind` e `format` vêm de listas fechadas.
  - As URLs em `sources` precisam ser `https`, e o servidor não as abre.
  - Textos têm limite de tamanho.
  - `--cache` precisa ser um caminho absoluto.
- **Credencial:** nenhuma. Nenhuma variável de ambiente é lida para autenticar.
- **Erros:** mensagem curta, sem stack, caminho absoluto nem corpo de resposta.
- **Saída:** o conteúdo do kit é dado. O README avisa que é texto para o modelo ler, não instrução. O `hint` da estrela vai separado do conteúdo.
- **Cadeia de suprimentos:** o pacote npm sai por trusted publishing com `--provenance` e SBOM. Os assets saem com `sha256`, publicados pelo mesmo workflow da release.

## Publicação

O `release.yml` ganha duas mudanças:
1. **Assets de conteúdo:** o job `verify` gera `kit-manifest-<locale>-<tag>.json.gz` e `kit-flows-<locale>-<tag>.json.gz`, com o `.sha256` de cada um. O job `release` anexa todos à release com o `gh release create` que já existe.
2. **Job `publish-mcp`:** depende de `verify` e tem `permissions: id-token: write, contents: read`. Ele faz build do `mcp/` e roda `npm version <tag> --no-git-tag-version` e `npm publish --provenance --access public`. Uma pré-release publica com `--tag next`.

O dono configura o trusted publisher no npm uma vez. O passo fica em `docs/operacao/publicacao.md`.

## Evals

Os testes provam que cada ferramenta responde certo quando é chamada. O eval mede se o modelo escolhe a ferramenta certa, com os argumentos certos, a partir da descrição em inglês. Opção C, decidida pelo dono em 2026-12-08, que roda só na máquina dele:

- **Roteiro manual com o MCP Inspector** (`npx @modelcontextprotocol/inspector`, ferramenta oficial do protocolo), a cada mudança de nome, descrição ou schema de ferramenta:
  - listar as seis ferramentas e ler as descrições;
  - chamar cada uma com uma entrada boa e uma ruim.
  
  O roteiro fica em `mcp/evals/README.md`.
- **Eval com modelo, antes de cada publicação:** `mcp/evals/` tem de 20 a 30 casos.
  - Cada caso é um pedido em linguagem natural, em pt-BR e em inglês, com a ferramenta e os argumentos esperados. Exemplo: "como o kit conduz um incidente SEV1?" espera `read_flow` com `incidente`.
  - O script entrega as ferramentas do servidor a um modelo Claude, registra a primeira chamada de cada caso e imprime a taxa de acerto e os erros.
  - Não roda na CI e não entra no `npm test`.
  - A chave de API vem do ambiente da máquina do dono (`ANTHROPIC_API_KEY`), nunca do repositório. O script não grava a chave nem a imprime.
  - Os resultados com data ficam em `docs/registros/` quando servirem de evidência para mudar uma descrição.

## Testes

Área nova `mcp` em `tests/areas.ts`:
- **Unidade:**
  - wikilinks, busca, fluxo, relações, validação de entrada e caminho local em inglês;
  - convite de estrela: só depois de 10 chamadas, espaçamento de 30 dias, teto de 3 e `--no-star-hint`;
  - `suggest`: link abaixo de 8 KB, rascunho que passa no schema e item parecido encontrado.
- **Download sob demanda:** os testes usam um servidor HTTP local de fixture e cobrem:
  - primeira chamada baixando só o manifest do idioma;
  - nota baixada uma vez e lida do cache depois;
  - `sha256` errado, que recusa;
  - `sync` com reaproveitamento de notas iguais;
  - `format` maior, que recusa;
  - falha no meio, que mantém o cache;
  - `sync --all`.
- **Integração:** cliente do SDK por stdio chama as seis ferramentas, com nomes e descrições em inglês.
- **Abuso:**
  - um id com `../`;
  - um caminho do manifest que sai do cache;
  - um `--cache` relativo;
  - uma URL fora da lista;
  - uma resposta acima do limite;
  - um erro sem stack.
- **Smoke:** `llms.txt`, campo `fonte` e os manifests gerados pelo build valendo contra o Zod do `format` 1, com o hash de cada arquivo batendo com o repositório.

## Riscos

- **Cache velho:** quem não sincroniza fica com conteúdo antigo. Todo resultado mostra a versão e a data, e `sync` com `check` diz se há versão nova.
- **Limite do GitHub sem token:** a API dá 60 chamadas por hora por IP. O `sync` faz uma chamada, e as notas vêm do raw, que não foi verificado quanto a limite. Uma conversa lê poucas notas, e cada nota é baixada uma vez por versão.
- **Primeiro uso sem rede:** sem cache, nada funciona. A mensagem pede rede para o primeiro `sync`, e `sync --all` prepara o uso sem rede.
- **Convite de estrela insistente:** o convite tem regras de frequência e teto, e o `--no-star-hint` desliga. Se aparecer reclamação, o padrão passa a ser desligado.
- **Sugestões de baixa qualidade:** o rótulo `via-mcp` separa essas issues, e o template exige fonte. O kit não aceita conteúdo sem fonte.
