# Design: critérios de recomendação

Escopo transferido em 2026-12-05 para a spec dedicada de selos `recomendacao-e-selos` (D18, D28); este design fica como insumo e histórico, sem apagar o conteúdo. As decisões para o dono estão em `requirements.md`. Este design segue as recomendações (A, B, A, A, A e B até a licença). Onde a escolha muda o desenho, a seção diz o que muda.

## 1. Relatório

`tools/relatorio-destaques/index.ts`, no molde de `tools/relatorio-fluxos` e do `relatorio:editorial` da spec `sessao-editorial`.

- Lê o `SiteIndex` (ferramentas e modelos) e `tabelaRows` (`@lib/kit`), como o check `destaques` já faz.
- Estado de cada destaque: `verificado` (critério do catálogo, evidências mínimas, dentro da validade), `vencido` (passou da validade) ou `nao-verificado`.
- Uso nos fluxos: para cada categoria do catálogo, conta as subtarefas cujas `categorias_ferramenta` apontam, por `categoria_catalogo`, para ela (35 categorias de ferramenta do guia têm esse campo hoje).
- `--json`: um objeto por destaque com `dono`, `alvo`, `nivel`, `estado`, `criterio`, `vence`, `usoNosFluxos` e `papelSugerido`.
- `--lote <n>`: os próximos `n` destaques pendentes, agrupados por categoria e por papel.
- A seção "a evitar" lista os itens marcados, os modelos `descontinuado` e `legado`, e os candidatos automáticos: ferramenta sem versão há 18 meses ou com repositório arquivado, quando a informação já estiver no kit (licença e repositório vêm de `tools/precos/licencas.yaml`). O que não estiver no kit fica "não verificado"; o relatório não consulta a rede.

## 2. Catálogo de critérios

`content/data/recomendacao/criterios.yaml`, validado por `lib/catalog/schema/recomendacao.ts`:

```yaml
criterios:
  - id: qm_avaliacao_independente
    nivel: qualidade-maxima
    tipos: [ferramenta, tabela]
    regra: Melhor resultado, ou empate na margem declarada, numa avaliação independente que mediu os itens da categoria com o mesmo método.
    evidencias_minimas: [{ tipo: avaliacao, origem: independente, quantidade: 1 }]
    validade_dias: 365
    papel_padrao: arquiteto
  - id: qm_benchmarks_do_caso
    nivel: qualidade-maxima
    tipos: [modelo]
    regra: Entre os três primeiros em ao menos dois benchmarks independentes do caso de uso, com saturação diferente de alta.
    evidencias_minimas: [{ tipo: benchmark, origem: independente, quantidade: 2 }]
    validade_dias: 180
    papel_padrao: engenheiro_de_ia
  - id: cb_piso_e_preco
    nivel: custo-beneficio
    tipos: [ferramenta, tabela, modelo]
    regra: Passa no piso de qualidade da categoria e tem preço comparável até a mediana da categoria.
    evidencias_minimas: [{ tipo: funcionalidade, quantidade: 1 }]   # o preço é lido dos planos, não declarado
    validade_dias: 180
    papel_padrao: arquiteto
  - id: es_adocao_medida
    nivel: essencial
    tipos: [ferramenta, tabela]
    regra: Entre os mais usados da categoria em pesquisa pública com método e amostra declarados, e com versão publicada nos últimos 12 meses.
    evidencias_minimas: [{ tipo: adocao, origem: independente, quantidade: 1 }, { tipo: manutencao, quantidade: 1 }]
    validade_dias: 365
    papel_padrao: tech_lead
  - id: ev_fim_de_vida
    nivel: evitar
    tipos: [ferramenta, tabela, modelo]
    regra: Fim de vida anunciado, repositório arquivado ou sem versão publicada há 18 meses.
    evidencias_minimas: [{ tipo: manutencao, quantidade: 1 }]
    validade_dias: 365
    papel_padrao: devops
```

Primeiro conjunto de ids (tarefa 2 escreve o texto final): `es_adocao_medida`, `es_referencia_de_padrao`, `cb_piso_e_preco`, `qm_avaliacao_independente`, `qm_cobertura_e_maturidade`, `qm_benchmarks_do_caso`, `ev_fim_de_vida`, `ev_seguranca_sem_correcao`, `ev_licenca_restritiva`, `ev_substituido`, `ev_dano_documentado`. Os de `cautela` usam os mesmos ids de `ev_*`; o nível muda, não o critério.

Os ids de papel (`arquiteto`, `engenheiro_de_ia`, `tech_lead`, `devops`) são conferidos contra `content/guide/catalogos/papeis.yaml` pelo próprio schema.

## 3. Esquema do destaque

`lib/catalog/schema/destaques.ts` muda de forma compatível: o destaque atual continua válido com `criterio: não verificado`, e o verificado ganha os campos novos.

```ts
export const ORIGENS_DE_EVIDENCIA = ['independente', 'fornecedor', 'comunidade'] as const;
export const TIPOS_DE_EVIDENCIA = ['adocao', 'manutencao', 'avaliacao', 'benchmark', 'funcionalidade', 'licenca', 'seguranca'] as const;

const Evidencia = z.strictObject({
  tipo: z.enum(TIPOS_DE_EVIDENCIA),
  origem: z.enum(ORIGENS_DE_EVIDENCIA),
  fonte: z.string().url(),
  data: isoDate,
  valor: z.string().min(1),
});

// Destaque: `criterio` passa a ser id do catálogo ou NAO_VERIFICADO.
//   evidencias: z.array(Evidencia).optional()
//   decidido: z.strictObject({ papel: idDePapel, data: isoDate }).optional()
// superRefine: criterio diferente de NAO_VERIFICADO exige evidencias e decidido.
```

O texto livre que hoje está nos 56 `criterio` escritos vira `valor` de uma evidência no lote em que o destaque for revisto. Não há migração automática: nenhum deles cumpre um critério de comparação (requisitos, "Situação medida").

`lib/catalog/recomendacao.ts` (sem Zod nem `node:*`, para o site usar) tem a função pura:

```ts
export type EstadoDoDestaque = 'verificado' | 'vencido' | 'nao-verificado';
export function estadoDoDestaque(d: Destaque, criterios: CatalogoDeCriterios, hoje: string): EstadoDoDestaque;
```

O `hoje` é a data do build, como já faz a regra de `proxima_revisao` na spec `sessao-editorial`.

## 4. "A evitar"

Campo `evitar` opcional em `Ferramenta`, `Modelo`, linha de tabela (`lib/catalog/schema/tabela.ts`), técnica e abordagem do guia (`lib/flows/schema/guide.ts`):

```yaml
evitar:
  - nivel: cautela            # ou evitar
    criterio: ev_substituido
    quando: Projetos novos. Quem já usa pode seguir até a migração planejada.
    alvo: { categoria: ci_cd_deploy }   # opcional; sem alvo vale em geral
    alternativas: ["[[outra_ferramenta]]"]
    evidencias: [{ tipo: manutencao, origem: fornecedor, fonte: "https://...", data: 2026-12-10, valor: "anúncio de fim de suporte" }]
    decidido: { papel: devops, data: 2026-12-10 }
```

- `alternativas` ou `semAlternativa` (texto), nunca os dois vazios.
- Técnica e abordagem só aceitam alternativa abstrata. O check `nivel` já sabe o nível de cada tipo; a regra nova reaproveita a tabela dele.
- Antipadrão (tipo da área de arquitetura, AQ2) não usa este campo: a nota inteira é a opinião, e `corrigidoPor` faz o papel de `alternativas`. O renderizador trata os dois pela mesma função `blocoAEvitar(ctx, opiniao)`.
- Modelo `descontinuado`: o carregador do índice sintetiza um `evitar` com `ev_fim_de_vida`, a data de `dataVerificacao` e a alternativa `sucessor` (campo novo e opcional no modelo). Sem `sucessor`, o relatório lista o modelo como pendência.

## 5. Check `destaques` e check novo `evitar`

`tools/validate/checks/destaques.ts` ganha, além do que já confere:

1. `criterio` é id do catálogo ou `não verificado`; o nível do critério é o do destaque; o tipo do dono está em `tipos`.
2. As evidências cobrem `evidencias_minimas` (tipo, origem e quantidade).
3. Datas não estão no futuro e o papel existe.
4. No máximo 3 destaques verificados por alvo e nível.
5. Catraca: `tools/recomendacao/pendentes.json` guarda as chaves (`dono|alvo|variacao|nivel`) dos destaques ainda `não verificado`. Chave nova fora da lista falha. Chave da lista que foi verificada ou apagada some da lista no mesmo PR (o check falha se a lista tiver chave que não existe mais, para a catraca não ficar frouxa).
6. Vencido: aviso, com a lista.

`tools/validate/checks/evitar.ts`:

1. Critério do catálogo com `nivel` `evitar`; evidências mínimas; papel e datas válidos.
2. Alternativa existe, não está marcada `evitar` e respeita o nível abstrato.
3. Item `evitar` sem destaque no mesmo alvo; stack sem item `evitar` em slot; subtarefa sem técnica `evitar` com `uso: obrigatoria`.

`validate -- --self-test` ganha uma nota plantada por regra.

## 6. Tela

| Lugar | Mudança |
|---|---|
| Página da categoria e do caso de uso (`destaquesDe`) | Filtra por `estadoDoDestaque === 'verificado'`. Cada item mostra o selo, o nome do critério, a evidência principal e "Verificado em <data>". Faixa vazia: "Sem recomendação verificada nesta faixa", com link para a lista de quem declara a categoria. Seção nova "A evitar nesta categoria" |
| Catálogo (`faixasDaCategoria`, `cardDeRecomendacao`) | Só verificados nas colunas. O card ganha a linha do porquê. Selo "Cautela" ou "Evitar" nos cards da lista geral. Faceta declarada "Recomendação" em `lib/catalog/facets/declaradas.ts` |
| Painel da tarefa (`escolhasDoCatalogo`) | Ordem: verificados (essencial, custo-benefício, qualidade máxima), nunca item `evitar`. Sem verificado: só o link da categoria e a frase de faixa vazia. "Mais barata" sai das escolhas do painel, porque é lista de preço, não recomendação |
| Página do item | Bloco no topo para `evitar` (nível, motivo, quando, alternativa, data), acima do selo editorial da spec `sessao-editorial`. A lista dos destaques do próprio item mostra o estado de cada um |
| Stacks | Na opção B da AQ4 (arquitetura), o slot lê os destaques verificados da categoria. Até lá, as 504 escolhas à mão ganham o rótulo "Escolha da stack, sem critério verificado" no cabeçalho da tabela de slots |
| API | `OpcaoDeFaixaSchema` ganha `criterio`, `verificadoEm` e `evidencia` (opcionais). Item do `index.json` e do catálogo ganha `evitar` (opcional). `schema/api/catalog.v1.json` e `index.v1.json` acompanham; o teste `schemas-gerados` confere |

O selo usa o mesmo componente e as mesmas regras de acessibilidade do selo editorial (texto, não só cor, e nome acessível). Os textos novos entram em `site/src/common/i18n/pt-BR.json` e `en.json`.

Efeito esperado no primeiro PR da tela: as colunas do catálogo ficam vazias em 146 das 170 categorias com destaque. O PR avisa, e o relatório mostra a lista. É o efeito desejado (decisão 1).

## 7. Lotes de revisão

- Lote 0 (decisão 2, opção B): apagar os 2.372 destaques de caso de uso. O check `destaques` deixa de aceitar `casoDeUso` com `não verificado` (caso de uso só recebe destaque verificado). O build perde as seções de destaque das páginas de caso de uso; o PR traz o `diff -rq`.
- Lote 1: as 35 categorias de ferramenta ligadas aos fluxos (`categoria_catalogo`), as mais usadas primeiro. Revisor: o papel mais frequente nas subtarefas. Neste lote cada categoria ganha o piso de qualidade (lista de funcionalidades obrigatórias, agnóstica).
- Lote 2: categorias de modelo (`modelo_fundacional` e as de embedding), depois da tarefa de benchmarks estruturados da área de IA. Revisor: `engenheiro_de_ia`. Inclui a decisão sobre os 12 modelos `legado`.
- Lotes seguintes: demais categorias pela ordem do relatório.
- "A evitar": o primeiro lote marca só o que tem evidência no kit hoje (modelos `descontinuado`, candidatos do relatório). Itens novos entram por proposta do papel, com evidência, em qualquer lote.

Cada lote registra no corpo do PR: categorias, destaques verificados, rebaixados e apagados, evidências lidas com data, o papel revisor, e a contagem do relatório antes e depois.

## 8. Riscos

- Tela vazia: com a decisão 1, a maior parte das faixas some até os lotes andarem. Mitigação: a lista neutra continua, e o relatório mostra o progresso no PR.
- Critério que ninguém consegue cumprir: em categorias sem avaliação independente, "Qualidade máxima" fica vazia. É honesto; o critério `qm_cobertura_e_maturidade` existe para ferramentas onde não há medição externa.
- Evidência de adoção é rara e cara. Se em 3 lotes nenhuma categoria tiver "Essencial" verificado, o critério volta para o dono.
- Viés de fornecedor: a regra de evidência `independente` obrigatória para qualidade reduz, mas não elimina. O PR do lote lista a origem de cada evidência.
- Conflito com `quando_evitar`: as notas conceituais seguem com o campo; `evitar` é opinião do kit com critério. A documentação diz a diferença.
