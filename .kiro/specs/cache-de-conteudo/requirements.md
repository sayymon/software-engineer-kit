# Requirements: cache do conteúdo parseado

Estado: concluída em 2026-12-10 (ativa desde 2026-12-09, aprovada pelo dono com as quatro recomendações). Aberta em 2026-12-09 pelo dono, depois do PR #244 (kit rodando no Windows), quando a suíte levou cerca de 7 minutos numa máquina com CPU antiga.

## Objetivo

O conteúdo do kit é parseado de novo a cada carga. Hoje isso acontece:
- em cada arquivo de teste que carrega o conteúdo (62 arquivos, cada um num processo próprio do Vitest);
- no `validate`, no build e no smoke.

O cache em memória do `FsContentRepository` vale só dentro de um processo. O dono quer que o resultado do parse seja guardado em disco e reaproveitado enquanto o arquivo não muda, para acelerar testes, build e CI, sem mudar nenhum resultado.

## Medição de partida (2026-12-09, conteúdo v2.6.0)

Máquina do dono (AMD FX-8300, Windows, Node 24), conteúdo inteiro (1.974 arquivos em `content/pt-BR` e `content/en`):

| Etapa | Tempo |
|---|---|
| Parse YAML e front matter das notas (`parseFile`) | 8,1 s |
| Parse YAML do guia (`loadGuideFiles`) | 4,0 s |
| sha256 de todos os arquivos | 0,35 s |
| `JSON.parse` do mesmo resultado (6,9 MB) | 0,05 s |

- **Carga de um idioma:** `loadContent` leva cerca de 14 s nessa máquina; na CI, cerca de 4 s (estimado pelo `tests/site/jornadas.test.ts`, que carrega três vezes e leva 13 s).
- **Perfil de CPU de uma carga:** quase todo o tempo é parse de YAML (`yaml`, parser e lexer) e leitura de arquivo; derivação e índice somam menos de 1 s.
- **Suíte:** cerca de 7 minutos nessa máquina com `KIT_TEST_TIMEOUT=180000`; sem o limite estendido, 4 testes estouram 30 s. Na CI, o job `build-test` leva cerca de 3 a 5 minutos.

## Medição final (2026-12-10, conteúdo v2.7.2)

Mesma máquina da medição de partida (AMD FX-8300, Windows, Node 24), com `KIT_TEST_TIMEOUT=180000`.

| Etapa | Sem cache (`KIT_CACHE=0`) | Cache frio | Cache quente |
|---|---|---|---|
| Carga de um idioma (`loadContent` de pt-BR) | 16,9 s | 17,6 s | 2,8 s |
| Suíte inteira (`npm test`) | 418 s | 255 s (o `globalSetup` aquece antes dos workers) | 254 s |

- **Suíte:** de cerca de 7 minutos para cerca de 4 minutos e 15 segundos. Com o aquecimento, o cache frio custa o mesmo que o quente: os workers não erram o cache juntos.
- **CI, passo `npm test` do job `verify` da release** (a suíte inteira; o `pr.yml` roda só as áreas afetadas): de 128 a 182 s nas releases 2.3.0 a 2.6.0, antes do cache, para 83 a 99 s nas releases 2.7.0 a 2.7.2, com as tarefas 2 e 3 e sem o aquecimento.
- **Decisão 3, tomada com esses números:** sem `actions/cache` na CI. O runner começa vazio, o `globalSetup` faz cada job parsear uma vez só e o passo já caiu cerca de 40%; guardar 7,8 MB entre execuções economizaria menos de 15 s por job.
- **Achado da medição:** `tests/content/cache-na-carga.test.ts` herdava `KIT_CACHE=0` do terminal e falhava com o cache desligado; agora cada teste liga ou desliga o cache por conta própria.

## Requisitos

- **Mesmo resultado.** THE carga com cache SHALL devolver exatamente o mesmo `LoadResult` (entidades, problemas e ordem) que a carga sem cache. Um teste SHALL comparar as duas sobre o conteúdo real.
- **Invalidação pelo conteúdo.** WHEN um arquivo muda, THE carga SHALL parsear esse arquivo de novo. A chave SHALL ser o hash do conteúdo do arquivo, não a data de modificação, junto com a versão do formato do cache e a versão da biblioteca `yaml`.
- **Erro nunca vem do cache.** WHEN um arquivo não parseia, THE carga SHALL relatar o erro como hoje e SHALL NOT guardar o arquivo no cache.
- **Cache quebrado vale como vazio.** WHEN o arquivo do cache está ausente, corrompido ou em formato antigo, THE carga SHALL parsear tudo e regravar, sem falhar.
- **Processos em paralelo.** THE escrita SHALL ser atômica (arquivo temporário e rename), para que vários workers do Vitest leiam e gravem ao mesmo tempo sem ler um arquivo pela metade.
- **Fora do repositório.** THE cache SHALL ficar em `node_modules/.cache/`, ignorado pelo Git, e SHALL NOT entrar no build do site.
- **Desligável.** WHEN `KIT_CACHE=0`, THE carga SHALL ignorar o cache, para comparar e para depurar.
- **Guia incluído.** THE cache SHALL cobrir também os arquivos do guia (`content/guide`), que são a segunda maior parte do tempo.
- **Medição final.** THE spec SHALL fechar com a mesma tabela da medição de partida, mais o tempo da suíte e do job `build-test` antes e depois.

## Decidido

O dono aprovou em 2026-12-09 as quatro recomendações abaixo.

1. **Granularidade.**
   - Recomendação: um arquivo de cache só, com o mapa caminho, hash e resultado do parse. A carga confere o hash de cada arquivo, reaproveita o que bate, parseia o resto e regrava se algo mudou.
   - Um arquivo por nota deixaria cerca de 2.000 leituras pequenas, que custam caro no Windows.
2. **Aquecer antes dos workers.**
   - Recomendação: um `globalSetup` do Vitest carrega o conteúdo uma vez antes dos workers, para que eles não errem o cache todos ao mesmo tempo na primeira rodada.
3. **Cache na CI.**
   - Recomendação: começar sem `actions/cache`. O runner começa vazio, mas o `globalSetup` já faz cada job parsear uma vez só.
   - Medir depois e decidir se vale guardar entre execuções.
4. **Alternativa descartada: `isolate: false` no Vitest.**
   - Reaproveitaria o processo entre arquivos, e com ele o cache em memória.
   - Recomendação: não usar. Vários testes mudam estado global e variáveis de ambiente, e o isolamento esconderia dependência entre arquivos.
