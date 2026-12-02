# Design Document

## Decisões

| # | Decisão | Motivo |
|---|---|---|
| D1 | Check novo em `tools/validate/checks/`, com a classificação por tipo e lista de exceções explícita | Impede regressão |
| D2 | Prova de conceito: linhas de tabela entrando no "Referenciado por" | É o maior risco da inversão; sem isso, ferramentas somem das categorias |
| D3 | Antes de migrar, gravar o conjunto de pares (concreto, abstrato) e comparar depois | Prova que nada se perdeu |
| D4 | Migração por script, um tipo por commit | Revisão possível |
| D5 | Planos em `content/data/precos/<segmento>/[<empresa>/]<produto>.json`, um arquivo por produto (nota de ferramenta ou linha de tabela), com unidade em lista fechada e `modelo` opcional no plano; `precoUSD`, `preco` e `precoEntradaUSD` continuam até a migração terminar | O preço depende de quem vende: o mesmo modelo tem valores diferentes na API do fabricante, no OpenRouter ou numa assinatura. Um arquivo por produto também deixa a atualização automática com diff mínimo (decisão de 2026-12-01) |
| D6 | Classificação calculada no build, em `site/src/render/catalog-api.ts` | O cliente continua só exibindo |
| D7 | Detecção de nome sem link por dicionário de nomes e aliases, como relatório; a troca é revisada à mão | Nomes ambíguos geram falso positivo |
| D8 | O destaque é um campo da ferramenta e da linha de tabela: categoria, nível (`essencial`, `custo-beneficio` ou `qualidade-maxima`), `criterio` e `justificativa` | Mantém a curadoria sem a categoria citar ferramentas |

## Impacto

| Área | Mudança |
|---|---|
| `lib/schema/` | categoria, caso de uso, ferramenta, linha de tabela, stack (usa faixas) |
| `lib/content/site.ts` | "Referenciado por" com linhas de tabela |
| `site/src/render/` e `site/src/catalog-app/` | projeção e tela do catálogo sem faixas |
| `site/src/home/`, `lib/home/` | termos e progresso que leem faixas |
| `schema/json/`, `tests/` | regenerar e ajustar |
| `docs/` | contrato de conteúdo e ADR da inversão |

## Riscos

- Categorias com pouco preço verificado ficam com classificação fraca até haver pesquisa.
- Remover campos é difícil de desfazer depois que outras notas forem editadas; por isso a remoção é a última fase.
- Remover emojis muda âncoras de títulos; conferir os links `[[nota#secao]]`.
- Seções do corpo lidas pelo catálogo (por exemplo, "Alternativas") não podem ser renomeadas sem ajustar o leitor.

## Resultado da prova de conceito (2026-11-30)

Pares em campos, do abstrato para o concreto, e quantos o lado concreto já declara:

| Origem e destino | Pares | Já declarados |
|---|---|---|
| categoria para ferramenta | 570 | 562 |
| categoria para linha de tabela | 784 | 769 |
| categoria para modelo | 22 | 22 |
| caso de uso para ferramenta | 1322 | 527 |
| caso de uso para linha de tabela | 1637 | 0 |
| caso de uso para modelo | 202 | 94 |
| padrão para ferramenta, linha ou modelo | 457 | 0 |

- Categorias já funcionam invertidas: a página lista as linhas que declaram a categoria. Faltam 23 declarações.
- Casos de uso e padrões precisavam de campo: a linha de tabela ganhou `casosDeUso` e `padroes`, a ferramenta ganhou `padroes`, e a página mostra as linhas que a declaram. O check `links` valida o alvo.
- As linhas ainda não entram nas arestas do ecossistema 3D nem na contagem de "Referenciado por" das notas; aparecem em um bloco próprio.

Tarefa 4 (2026-11-30): 466 pares de padrões, algoritmos e estruturas de dados migrados para 63 notas concretas e 92 linhas, sem perda. A ferramenta ganhou também `algoritmos` e `estruturasDeDados`, e o modelo ganhou `padroes`.

## Decidido para a tarefa 5 (2026-12-01)

O destaque aponta para o caso de uso (e a variação), reaproveitando o mecanismo da tarefa 8. O texto abaixo é o problema original.

Os casos de uso classificam ferramentas por faixa em `faixasPadrao` e em cada variação. Remover as faixas perde o nível de cada ferramenta naquele caso de uso. Opções: o destaque aceitar caso de uso e variação como alvo (proposta), ou manter só a relação simples.

## Resultado da tarefa 7 (2026-12-01)

- `lib/schema/planos.ts`: plano com cobrança (`gratuito`, `assinatura`, `por-uso`, `pagamento-unico`), valor, unidade fechada (`mes`, `ano`, `usuario-mes`, `usuario-ano`, `hora`, `gb`, `tb`, `1m-tokens`, `licenca`), fonte https, data e `modelo` opcional. Gratuito tem valor 0 e não tem unidade; pago exige unidade.
- Arquivo por produto, `{ produto, planos }`. O segmento é o grupo da categoria principal; a pasta da empresa só existe quando ela tem 2 ou mais produtos com preço no segmento (`lib/content/precos-layout.ts`). O loader acha o arquivo pelo campo `produto`, o check cobra o lugar certo e `npm run precos:organizar` move os arquivos. "Preço do modelo X por provider" é a lista dos produtos cujos planos citam X (`precosDoModelo`).
- Check `precos`: schema, nome do arquivo igual ao produto, um arquivo por produto, produto existente e `modelo` existente.
- Cinco linhas novas de API por fabricante (Claude API, OpenAI API, Gemini API, Z.ai API, Alibaba Cloud Model Studio), na categoria "Modelo fundacional". Os preços de modelo migrados vêm da página do fabricante, então pertencem a essas APIs; Cloudflare Workers AI, Laya Router e Jev API já eram notas.
- Migrados 1019 produtos: 696 linhas verificadas, 318 ferramentas gratuitas e 42 modelos (entrada, saída e cache por 1M tokens).
- Fora da migração, por falta de dado e não por erro: 16 linhas com unidade fora da lista; 71 notas com `precoUSD` maior que 0 e sem unidade; 28 notas gratuitas sem `fontePreco`; um modelo (`microsoft_decision_1_1`) com saída 0 e o resto não verificado, que parece marcador. Esses seguem com o campo antigo.
- Ainda sem dados: assinaturas por produto (Claude Code Pro e Max, por exemplo) e o mesmo modelo em agregadores como o OpenRouter. O formato já comporta; falta pesquisar.

## Resultado da tarefa 8 (2026-12-01)

- `lib/schema/destaques.ts`: `destaques` na ferramenta, no modelo e na linha de tabela. Cada item tem `nivel` (`essencial`, `custo-beneficio`, `qualidade-maxima`), `criterio` obrigatório, `justificativa` opcional e exatamente um alvo: `categoria` ou `casoDeUso` (com `variacao` opcional). O alvo de caso de uso já existe no schema e será usado na tarefa 5, sem mudar o mecanismo.
- Migradas 1169 entradas das faixas `essenciais`, `custoBeneficio` e `qualidadeMaxima` (180 notas de ferramenta, 77 linhas, 20 modelos entre elas), todas com critério "não verificado". Provado por conjunto: 1169 antes, 1169 depois, nenhum perdido ou sobrando. `maisBarata` não migra: será calculada pelos planos (tarefa 9).
- Check `destaques`: alvo existente e do tipo certo, sem repetição, e a contagem dos que ainda têm critério "não verificado" aparece como aviso (DT-13), sem falhar. Sem critério, o schema já falha (R3.7).
- A página da categoria monta "Essenciais", "Melhor custo-benefício" e "Qualidade máxima" a partir do que as ferramentas declaram, com o critério ao lado. As listas antigas continuam nos arquivos das categorias e no catálogo interativo até a tarefa 10.

## Resultado da tarefa 5 (2026-12-01)

- `ferramentasRecomendadas` e `modelosRecomendados` saíram do schema e das notas dos casos de uso. Cada ferramenta, modelo ou linha que aparecia em uma delas, em `faixasPadrao` ou nas faixas de uma variação passou a declarar o caso de uso em `casosDeUso`: 3161 pares (ferramenta ou modelo e caso de uso), nenhum perdido.
- 2436 entradas de `custoBeneficio` e `qualidadeMaxima` do caso de uso e de suas variações viraram `destaques` com `casoDeUso` e `variacao`, com critério "não verificado" (DT-13). Nenhuma perdida. `maisBarata` segue calculada na tarefa 9.
- O check `destaques` confere que a variação existe no caso de uso.
- A página do caso de uso mostra os destaques por caso e por variação; a lista de quem o declara está em "Referenciado por". `faixasPadrao` e as faixas das variações continuam nos arquivos até a tarefa 10, que passa a remover também as dos casos de uso.

Decisão de 2026-12-01: a página mostra o critério do destaque só quando ele foi verificado. "não verificado" fica oculto, porque se repetiria em todos os itens. A pendência continua listada pelo `validate` (DT-13).

## Resultado da tarefa 6 (2026-12-01)

Achado que muda o plano: das cerca de 2860 referências de abstratos e guias a itens concretos que estavam no corpo, **2800 estão em seções geradas que repetem campos** (`Variações` 1176, `Recomendações` 594, `Faixas padrão do caso` 464 e `Faixas` das categorias 577). Elas saem na tarefa 10 junto com as faixas. O que sobrava de texto escrito à mão era pouco e foi tratado aqui.

- **Guias:** as 35 guias sem exceção perderam `ferramentas` (no topo e nos nós, 522 linhas). Cada nó continua citando a categoria; as ferramentas vêm dos destaques e da lista de quem declara a categoria. As evidências de `escolher_modelo_ia` e `escrever_prompt` que citavam versões específicas de modelos com preço (29 linhas) saíram, e o critério e as lacunas genéricas ficaram. `auditar_cves_dependencias` segue isenta.
- **Padrão `rbac`:** a linha que citava o Casbin saiu, porque o Casbin já declara o padrão.
- **Categorias com texto escrito à mão:** `modelo_decisao` perdeu a tabela de comparação com preços e empresas e ganhou "Como comparar" e "Como escolher" por critério. Três frases que só existiam na tabela (pioneiro do Jev, 400 perguntas do GPT-6 Luna, qualidade baixa do Laya em agentes) foram para as notas dos modelos. `linguagens_programacao` e `referencias_sites_3d` perderam as listas de âncoras e entradas, que as ferramentas já declaram.
- **Nomes sem link:** `npm run relatorio:nivel -- --ligar` (com `--seco` para só contar) liga a primeira menção de cada nome permitido fora de código, links, URLs e títulos. Em duas passadas, revisadas por amostragem, reduziu os candidatos de 1725 para 900; saltam o nome que abre um item de lista seguido de palavra maiúscula ("Redis MCP", "Adobe Acrobat Sign") ou que continua com ponto ("Builder.io"). Os que sobram são menções repetidas, nomes colados a outro nome de produto e os das seções geradas.
- Referências fora do nível: 6620 antes, 6408 agora, quase todas nos campos de faixas e nas seções geradas da tarefa 10.

## Resultado da tarefa 9 (classificação por preço)

- `lib/content/classificacao-preco.ts`: `classificar` (gratuito, pago ou não verificado, com o menor plano pago e sua unidade), `compararPreco` (só compara a mesma unidade) e `agruparPorPreco`. Lê os planos de `content/data/precos`; o campo antigo só entra quando não há plano.
- A página de categoria mostra "Ferramentas por preço": gratuitas, pagas agrupadas por unidade (da mais barata, com a menor marcada), pagas sem unidade comparável (campo antigo sem unidade) e preço não verificado. Substitui a lista `maisBarata`, que deixa de ser lida na categoria.
- Um produto com plano gratuito conta como gratuito, mesmo se também vende planos pagos.
- Limite conhecido: as 71 notas com `precoUSD` maior que 0 e sem unidade caem em "pagas, sem unidade comparável" até haver pesquisa de preço.
- O catálogo interativo (`catalog-api.ts`, `island.ts`) ainda lê as faixas das categorias; migra na tarefa 10.

## Resultado da tarefa 10 (remoção das faixas e das seções repetidas)

- 307 arquivos de categoria e de caso de uso: saíram `maisBarata`, `custoBeneficio`, `qualidadeMaxima` e `essenciais` (categorias), `faixasPadrao` e as faixas de cada variação (casos de uso), mais `herdaFerramentas` e `justificativaFerramentas` das variações (a primeira perdeu o sentido; a segunda era texto padrão sobre ferramentas). O YAML restante é idêntico ao anterior (comparado por arquivo).
- Seções do corpo removidas: `Faixas` (137), `Recomendações` (115), `Variações` (116) e `Faixas padrão do caso` (115). A página do caso de uso passou a mostrar funcionalidades e parâmetros de cada variação a partir do front matter.
- Schema: `Categoria` e `CasoDeUso` perderam os campos; `schema/json` regenerado.
- Catálogo e API: `faixasDaCategoria` (`site/src/render/preco.ts`) monta os níveis a partir dos destaques que as ferramentas declaram e calcula a mais barata pelos planos (gratuitas primeiro, depois o menor preço da unidade mais comum, no máximo 3). `catalog-api.ts`, `api.ts` e a página de categoria usam essa função; o cliente (`island.ts`) não mudou.
- Fica de fora: os slots das stacks (`lib/schema/stacks.ts`) mantêm suas faixas, porque a stack é conteúdo concreto e pode citar ferramentas.
- Efeito medido: referências fora do nível passaram de 6408 para 2 (`npm run relatorio:nivel`).

## Resultado da tarefa 11 (modo erro e regra)

- O check `nivel` passou de aviso a erro: falha quando item abstrato ou guia aponta, por wikilink ou `tabela:`, para item concreto (guia isento: `auditar_cves_dependencias`). Cada falha diz a origem, o alvo e que a relação deve ser declarada na nota concreta. O `estilo` já falhava. Dois cenários novos no autoteste do validate.
- As 2 referências que sobraram (lista "Entradas" de `bibliotecas_3d_webgl`) saíram: as ferramentas já declaram a categoria e aparecem em "Referenciado por".
- Nomes em texto simples continuam no relatório (`npm run relatorio:nivel`), não no check: restam 34 menções de categorias e casos de uso, em sua maioria linguagens e plataformas que dão nome à categoria, aceitas como exceção na regra.
- `.kiro/steering/conteudo-agnostico.md` reescrito com a classificação, a direção das referências, destaques, preço calculado, exceções e como a regra é conferida.

