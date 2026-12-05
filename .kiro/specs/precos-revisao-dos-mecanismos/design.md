# Design: revisão dos mecanismos de preço

## Fase 0: exploração

Nada muda no dado nem no site nesta fase.

### Relatório de leitura

`npm run relatorio:precos -- --mecanismos` (em `tools/precos/`, lógica em `lib/catalog/precos/`) lê `content/data/precos/**`, as notas de ferramenta e as linhas de tabela, e responde às perguntas abaixo com contagem e lista de ids. Com `--json`, a saída serve de base para comparar antes e depois.

| Pergunta | Como mede |
|---|---|
| Quantos planos têm unidade genérica? | Planos `mes`; destes, sem `observacao`; e com `observacao` que cita medida (por host, recurso, usuário, assento, nó, DBU, crédito, evento, requisição, GB, TB, minuto) |
| Quantos produtos têm um plano só? | Produtos por número de planos; plano pago único, sem nome, com `aPartirDe` |
| Quantos freemium aparecem como gratuito? | Só plano gratuito e `modeloContratacao` com contratação paga; sem plano e `free` na contratação; só gratuito com fonte de licença |
| Onde o ranking compara unidades diferentes? | Por categoria: grupo pago com `mes` misturando medidas; grupos de um item com selo; faceta com unidade que não é período; produtos com mais de uma unidade |
| Onde há custo à parte? | `observacao` que cita armazenamento, transferência, retenção, regras, requisições |

### Conferência na página oficial

A amostra de 30 produtos do requisito 1 é lida na página oficial, com `precos:propor` quando a página permitir e à mão quando não. Para cada um: medida e período reais, lista de planos públicos, o que é cobrado à parte, fonte e data. O que não for confirmado fica "não verificado". O registro vai para `docs/registros/reviews/precos-exploracao.md` e propõe a resposta das decisões 1 a 4.

## Fase 1: modelo

### Unidade (decisão 1)

Decidida como direção em lote (D19): a opção B, lista fechada nomeada `<medida>-<periodo>`. A opção A fica como histórico e como caminho futuro, porque o nome permite virar par sem perder dado.

Opção A, par `medida` e `periodo`:

```ts
medida: 'conta' | 'usuario' | 'host' | 'recurso' | 'no' | 'execucao' | 'gb' | 'tb' | '1m-tokens' | 'dbu' | 'credito' | 'requisicao' | ... | 'nao-verificado'
periodo: 'mes' | 'ano' | 'hora' | 'minuto' | 'uso'
```

A chave de comparação é `medida/periodo`. As unidades atuais viram pares (`usuario-mes` para `usuario/mes`, `gb-hora` para `gb/hora`, `dbu` para `dbu/uso`).

Opção B, lista fechada crescendo: `conta-mes`, `host-mes`, `recurso-mes`, `no-mes`, `execucao-minuto` e as que a exploração pedir. `mes` sai da lista.

Nas duas, `mes` deixa de existir sozinho. O check `precos` ganha a regra "observação não carrega medida": uma expressão por medida, a mesma do relatório, falha quando a unidade não bate com a observação.

### Classes de preço

`ClasseDePreco` passa a ter `gratuito`, `gratuito-com-pago`, `gratuito-com-pago-sob-consulta`, `pago`, `pago-sob-consulta` e `nao-verificado`. A cobrança ganha `sob-consulta` (sem `valorUSD`, com fonte e data). `gratuito` só nasce quando nenhum plano pago ou sob consulta existe.

### Completude e componentes

No arquivo do produto:

```ts
cobertura?: { estado: 'completa' | 'parcial'; data: isoDate; faltam?: string[] }
```

No plano:

```ts
aParte?: Array<{ componente: 'armazenamento' | 'transferencia' | 'retencao' | 'computacao' | 'outro'; valorUSD?: number; unidade?: Unidade; fonte: httpsUrl; data: isoDate }>
```

O valor ausente vira "não verificado" na página. A lista de categorias com componente obrigatório fica em `lib/catalog/precos/` e é citada no relatório (decisão 6).

### Plano principal

Produto com mais de uma unidade marca o plano de referência (`principal: true`) ou o `classificar` usa a unidade mais frequente entre os produtos da mesma categoria. O dono escolhe; o resultado não pode depender da ordem do arquivo.

## Fase 2: comparação e exibição

| Lugar | Hoje | Depois |
|---|---|---|
| `agruparPorPreco` | agrupa por unidade; o primeiro do grupo é "menor" | agrupa por `medida/periodo`; grupo de um item vai para "não comparável" |
| `classificacaoPorPreco` | "menor preço" em todo grupo | ordenação sem selo "menor preço" (decisão 5, D28); bloco "Não comparável" com a unidade de cada item |
| `faixasDaCategoria.maisBarata` | gratuitos, freemium em ordem alfabética, e o grupo pago mais comum | gratuitos puros e o grupo pago comparável mais comum; freemium entra pelo menor preço pago quando a unidade bate |
| `faixaDePreco` (faceta) | corta qualquer valor em 10 e 50 | corta só assinatura (conta e usuário por mês, anual como equivalente mensal com marcação de cobrança anual, D29); outras unidades em "por uso"; sem plano é "não verificado" |
| `planosDaFerramenta` | lista os planos | mostra medida e período, "sob consulta", custo à parte e "lista parcial" |
| API do catálogo | `preco` numérico | ganha `unidade` e `comparavel`; versão nova do contrato |

## Migração

Um script de uma vez (`tools/precos/migrar-unidades.ts`, apagado depois, como o de atributos na spec `arrumacao-pos-arquitetura`) converte os planos:

1. Unidade não genérica vira o par equivalente, sem perda.
2. `mes` com medida reconhecida na observação vira a medida achada, e o trecho sai da observação.
3. `mes` sem observação (56 planos) e o que a regra não reconhece ficam "não verificado" e entram na fila.
4. Só gratuito com contratação paga (35) ganha um plano `sob-consulta` "não verificado" até a leitura.

Prova: o relatório `--mecanismos` antes e depois, o `validate` verde e um diff do build que só mude os blocos de preço.

## Riscos

- Muitos itens em "não comparável" ou "não verificado" logo depois da migração. É a verdade do dado; a fila semanal de `precos-automatizados` reduz o número.
- Contrato da API quebrado para leitores externos. Mitigação: versão nova e a antiga mantida pelo prazo do ADR 0005.
- Regex de medida na observação com falso positivo. Mitigação: lista de exceções revisada na fase 0.
