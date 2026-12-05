# Design: sessão editorial

As decisões para o dono estão em `requirements.md`. Este design segue as recomendações (A em `publico`, B nas demais). Onde a escolha muda o desenho, a seção diz o que muda.

## 1. Relatório editorial

`tools/relatorio-editorial/index.ts`, no mesmo molde de `tools/relatorio-fluxos` e `tools/relatorio-nivel`.

- Lê o `SiteIndex` (todos os tipos com `status` editorial) e o guia carregado por `lib/flows/guide`.
- Saída em texto: a tabela por tipo e estado da seção "Situação medida" do requirements, e, por regra do critério, quantos itens falham.
- Saída `--json`: um objeto por item com `id`, `tipo`, `pasta`, `status`, `referencias` (quantos fluxos, stacks e guias apontam para ele), `papelSugerido` e `falhas` (números das regras).
- `--lote <n>`: lista os próximos `n` itens em `rascunho` pela ordem de referências, já agrupados por papel sugerido, para montar o arquivo do lote.
- A contagem de referências vem do grafo (`graph.json` usa o mesmo construtor). Hoje, por exemplo, 120 das 164 técnicas aparecem nas subtarefas, com 495 usos, e as 20 mais usadas somam 220. 161 dos 169 artefatos do catálogo aparecem nos fluxos, e `spec` sozinho tem 122 citações.

## 2. Critério de publicação

`docs/operacao/criterio-de-publicacao.md` lista as regras numeradas do requisito 2. O código guarda só a implementação de cada uma, em `lib/common/editorial.ts`, sem Zod nem `node:*`, para o site também usar o rótulo do estado:

```ts
export type RegraEditorial = 1 | 2 | 3 | 4 | 5 | 6;
export type Falha = { regra: RegraEditorial; campo?: string; trecho?: string };
export function falhasDePublicacao(item: ItemEditorial, ctx: ContextoEditorial): Falha[];
```

| Regra | Como confere |
|---|---|
| 1. Campos | Tabela por tipo (`CAMPOS_OBRIGATORIOS`): o que o esquema deixa opcional e a publicação exige. Artefato: o id aparece em `saidas` de alguma subtarefa com `papel`. |
| 2. Fontes | `fontes` ou `fonte_ids` com pelo menos um item; nenhuma com `status_revisao: pendente`; `proxima_revisao` maior ou igual à data do build. No guia, vale para técnica, artefato e rito, por `fonte_ids` que apontam para `catalogos/fontes.yaml` (decisão 5). Nós, raias, papéis e variáveis são o modelo do próprio kit e ficam dispensados. |
| 3. Dataview | Regex `` /`=\s*this\./ `` no corpo e nos campos de texto. |
| 4. Slug cru | Todo valor de enum mostrado tem rótulo em `site/src/common/i18n/*.json` (`f.familia.<valor>`); todo item de `variacoes` resolve para uma variação de caso de uso existente. |
| 5. Fornecedor | A mesma lista de nomes que o `relatorio:nivel` usa (nomes de ferramenta, empresa e produto do índice), aplicada ao texto fora de `fontes`. Só para tipos do nível abstrato (`.kiro/steering/conteudo-agnostico.md`). |
| 6. Estilo | O check `estilo` existente. A regra só aparece no relatório. |

A regra 5 tem falso positivo previsível com nomes que também são palavras comuns ("Temporal", "Spring"). A lista aceita exceção por nota, no próprio livro de lotes, com o motivo. A exceção não vale para `exemplo`.

## 3. Check `publicacao`

`tools/validate/checks/publicacao.ts`, registrado em `checks/index.ts`.

1. Para cada item com `status` diferente de `rascunho`: `falhasDePublicacao` vazio, senão erro com o id, a regra e o trecho.
2. O id aparece em algum lote de `content/data/editorial/lotes/*.yaml`, senão erro "sem lote".
3. Cada id listado num lote existe no índice (id renomeado quebra aqui) e não está em `rascunho`, salvo com `rebaixado: <motivo>` no lote.

O check `estilo` ganha a regra Dataview para todo `content/`, sem olhar o estado. Ela entra no fim do lote 0, quando o conteúdo já está limpo.

Esquema do lote (`lib/common/schema/editorial.ts`):

```yaml
lote: 3
nome: tecnicas-mais-usadas
data: 2026-12-10          # data do merge
papel: tech_lead          # id de papeis.yaml; nunca nome de pessoa
itens:
  - id: tec_code_review
    estado: publicado
    fontes_relidas: [{ id: google_eng_practices, data: 2026-12-09 }]
    correcoes: ["como_aplicar com 5 passos e checklist"]
  - id: tec_matriz_severidade
    estado: rascunho
    rebaixado: "exemplo de SEV2 diverge do playbook; corrigir com o incidente"
excecoes_regra_5: []
```

## 4. Estado na tela

- `site/src/common/render/entity.ts` mostra o selo no topo de toda página de entidade com estado editorial. Rascunho: selo com texto e a frase de aviso. Publicado: "Curado em <data>". Revisado: "Curado em <data>" com o aviso "com pendência" (recomendação do Designer para D16, sem aprovação explícita do dono). A data é lida do livro de lotes (o `SiteIndex` junta o lote ao item na carga).
- Fluxo de demanda: o selo vale para a demanda. No painel da tarefa, técnica e artefato em rascunho ganham a marca "rascunho" ao lado do nome. O painel já lê os dados do item; só falta o campo.
- Faceta "Estado editorial" em `lib/catalog/facets/declaradas.ts`, só para tipos que têm o campo.
- `index.json`: `status` e `revisadoEm` opcionais. O `schema/api/index.v1.json` ganha os dois campos; o teste `schemas-gerados` acompanha.
- Textos novos em `site/src/common/i18n/pt-BR.json` e `en.json`. O selo não usa só cor (WCAG 1.4.1).

## 5. Papel revisor e dono de pasta

- Item usado em fluxo: o `papel` mais frequente nas subtarefas que o usam (técnicas em `tecnicas`, artefatos em `saidas`).
- Nota sem uso em fluxo, pelo dono da pasta:

| Pasta ou tipo | Papel |
|---|---|
| `fundamentals/patterns` (família `distribuido-arquitetura` e `gof`), `software-design`, `distributed-systems`, `domain-driven-design` | `arquiteto` |
| `fundamentals/patterns` (família `ia`), `mlops`, `ai/skills` | `engenheiro_de_ia` |
| `fundamentals/seguranca`, notas OWASP | `seguranca` |
| `fundamentals/data`, `databases`, `storage` | `engenheiro_de_dados` |
| `fundamentals/reliability`, `finops`, `platform-engineering` | `sre` e `devops` |
| `fundamentals/algorithms`, `data-structures`, `complexity`, `concurrency`, `code-quality`, `testing` | `dev` (com `qa` em `testing`) |
| `fundamentals/accessibility`, `product` | `designer`, `pm` |
| `fundamentals/licenses` | `seguranca` (conformidade de licença) |
| `stacks` | `arquiteto`, com o papel do domínio (`engenheiro_de_dados` nas de dados, `engenheiro_de_ia` nas de IA) |
| `guides` | o papel da demanda que o guia atende |

Os ids dos papéis são conferidos em `content/guide/catalogos/papeis.yaml` na tarefa 1; o relatório falha se um id não existir.

## 6. Lotes

### Lote 0: pré-requisito (nenhum estado muda)

- Dataview: as 1.748 expressões das 244 notas saem por script (`tools/editorial/limpar-dataview.ts`, uma vez, apagado depois, como foi o `migrate-attrs`). A linha que só repete um campo do front matter sai inteira, porque o site já mostra o campo. Se alguma expressão não tiver campo equivalente mostrado na página, o script para e lista o caso.
- `familia`: rótulos para os valores dos enums de padrão (`distribuido-arquitetura`, `gof`, `ia`) e de estrutura de dados (`linear`, `associativa`, `arvore`, `grafo`, `especializada`) nos dois idiomas.
- `variacoes`: o renderizador de padrão, stack e guia resolve o id da variação para o nome e o link do caso de uso (`/.../caso#variacao`). Id que não resolve falha no `validate` (check `elos`).
- O check `estilo` passa a recusar Dataview.

### Lote 1: erros de conteúdo do registro

Cada item é conferido de novo na fonte, com data, antes de corrigir. Os de arquitetura são revistos pelo papel `arquiteto`.

| Item | Erro registrado | Correção proposta |
|---|---|---|
| `owasp_llm_top_10_2026` | Lista na ordem da edição 2025 | Reler a página oficial (a mesma URL da fonte da nota). Leitura de 2026-12-04, a confirmar pela pessoa revisora: a edição 2026 tem outra ordem (por exemplo, LLM03 Excessive Agency e um item novo, LLM08 Hidden Context Exposure) e a página não mostra data de publicação. A `familia: distribuido-arquitetura` também não serve a uma lista de riscos. |
| `cqrs` | Consistência eventual tratada como inerente; falta o alerta de complexidade | Os dois lados podem ser síncronos no mesmo banco; consistência eventual só quando a leitura tem armazenamento próprio. `quando_evitar` com o alerta da fonte (a maioria dos sistemas não precisa, e o padrão aumenta o risco). Exemplo sem nome de banco. |
| `event_sourcing` | Alias "Event Store" e categoria CDC | Tirar o alias (event store é o armazenamento, não o padrão). Tirar a categoria `captura_mudancas_event_store`: CDC lê o log do banco, Event Sourcing faz do log a fonte. Ligar `change_data_capture` como padrão relacionado com a diferença explicada. |
| `singleton` | Confundido com escopo de injeção de dependência | Exemplo e `quando_usar` sem contêiner de DI; separar "uma instância por processo garantida pela classe" de "uma instância por contêiner, gerenciada de fora". O segundo vira `quando_evitar` do primeiro. |
| `observer` | Igualado a publicar e assinar | Tirar o alias "Publish-Subscribe local"; dizer a diferença (o sujeito conhece os observadores; no pub-sub há um intermediário). Exemplo sem biblioteca. |
| 15 padrões com fornecedor | `arquitetura_hexagonal`, `cache_aside`, `chain_of_responsibility`, `clean_architecture`, `composite`, `change_data_capture`, `cqrs`, `database_per_service`, `monolito_modular`, `observer`, `proxy`, `saga_orquestrada`, `strategy`, `transactional_outbox`, `singleton` | Exemplo e listas reescritos sem produto. Onde o produto ajuda, a ferramenta aponta para o padrão (direção do concreto para o abstrato). |
| `api_transacional_eventos` | EventStoreDB como alternativa ao Debezium, SQS como streaming, CDC e saga obrigatórios | Slot de CDC só com ferramentas de CDC; event store vira slot opcional próprio, ligado a `event_sourcing`. Fila sem log persistente sai do slot de streaming, ou o slot vira "mensageria" com a diferença explicada. CDC e saga deixam de ser obrigatórios: entram quando há mais de um serviço no processo (ligado à frente de arquitetura, `lacunas-por-papel/areas/arquitetura.md`, requisito 5). Fontes da stack hoje são só documentação de um framework; trocar por fontes do arquétipo. |
| `app_rag_producao` | Manda preferir agente com latência ruim; reranking com banco vetorial e modelo de embedding | Papel `engenheiro_de_ia`. |
| Stacks de dados (`pipeline_dados_batch`, `pipeline_dados_streaming`) | Ferramentas de transformação e ingestão como orquestração, serviço de fila como processamento com estado, contradição em `compliance_dados`, `fontes: []` | Papel `engenheiro_de_dados`. |
| `tec_matriz_severidade` e o playbook do incidente | Exemplos divergentes de SEV2 | Papel `sre`. Um só exemplo por nível, citado pelos dois. |
| `resposta_a_incidentes` (caso de uso) | Funcionalidades de LLM | Papel `sre`. |
| `amplitude` (ferramenta) | Ligada a "Gestão de redes sociais"; categoria do front matter diferente da do corpo | Papel `pm`. É nota de catálogo: corrige, mas não muda de estado. |

Além do registro, 9 das 17 stacks têm `fontes: []` (`agente_ferramentas_memoria`, `api_serverless_edge`, `app_rag_producao`, `automacao_integracoes`, `fluxo_dev_assistido_ia`, `inferencia_llm_autohospedada`, `mobile_backend_gerenciado`, `pipeline_dados_streaming`, `servidor_mcp`). Elas não passam na regra 2 e ficam em rascunho até o lote das stacks.

### Lotes 2 em diante: pela ordem de uso

| Lote | Conteúdo | Por quê |
|---|---|---|
| 2 | Raias comuns (`raias-comuns.yaml`, 19 raias) | Toda demanda chama estas raias. |
| 3 e 4 | Técnicas mais usadas (as 20 primeiras somam 44% dos usos) e as 62 técnicas sem `como_aplicar` que aparecem em fluxo (66 no catálogo) | Lacuna 2 do registro (técnicas rasas). Junta com a spec de templates, sem esperar por ela. |
| 5 e 6 | Artefatos mais citados (`spec`, `linha_do_tempo_do_incidente`, `evals`, `relato_do_bug`, `entrega_integrada` à frente) | Mesma razão. |
| 7 | Papéis (16), ritos (16) e variáveis mais usadas | Os ritos de programa presos a nós de feature e bug (registro) ficam para a spec do RTE; o lote só publica os ritos sem esse defeito. |
| 8 a 13 | Demandas, uma por lote: bug, incidente, segurança, migração, feature, e as demais | O registro aponta bug, incidente, segurança e migração como os fluxos mais fortes; a feature é a maior (152 nós de decisão) e entra depois. |
| 14 em diante | Padrões ligados por fluxos e stacks, depois fundamentos, stacks (depois da frente de arquitetura), guias, skills, algoritmos e estruturas, licenças | |

A ordem exata vem do relatório no dia de cada lote. A tabela é a previsão de hoje.

## 7. O que muda com as decisões

- `publico` (decisão 1, opção A): o campo sai de `baseShape`, do `flows.schema.json` (`$defs/Publico`) e do conteúdo (script de uma vez). `lib/flows/medicao.ts` troca `tarefasPublicas` por `tarefasPublicadas`. O contrato de conteúdo registra a remoção. Se o dono escolher C, o campo fica e o check `publicacao` recusa `publico` diferente de `status === 'publicado'`.
- Herança no guia (decisão 2, opção B): `lib/flows/guide/entities.ts` passa o `status` da demanda aos derivados (como já faz com `publico` nas subtarefas), e as linhas `status:` dos nós, subtarefas, perguntas e playbooks saem. Os catálogos mantêm o campo por item. Se o dono escolher A, o lote de uma demanda muda centenas de linhas e o livro de lotes lista os ids da demanda, não de cada nó.

## 8. Riscos

- O lote 0 mexe em 244 arquivos. O build deve sair igual, exceto pelo texto removido; o PR traz o `diff -rq` do build e a lista de páginas cujo HTML mudou.
- Rebaixar 80 padrões para rascunho faz o selo aparecer em páginas que hoje parecem prontas. É o efeito desejado; o PR avisa.
- A regra 5 pode bloquear lotes por falso positivo. A exceção por nota no lote resolve sem enfraquecer o check.
- Trava de fluxo: se os lotes andarem devagar, o selo "Rascunho" fica em quase todo o site por muito tempo. A tarefa 2 mede o ritmo e o relatório mostra a porcentagem publicada.
