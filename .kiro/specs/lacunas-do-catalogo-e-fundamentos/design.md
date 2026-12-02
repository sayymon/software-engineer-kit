# Design Document

## Contexto

Base: `main` em `5c7a1da` (PR #36). O kit já tem profundidade em padrões, técnicas e algoritmos, mas a cobertura é desigual. Medições de 2026-12-02:

- Engenharia: 488 notas e 143 categorias. IA: 59 notas e 33 categorias.
- 337 referências `tabela:` restantes, todas em stacks.
- Agentes de código: Codex, Gemini CLI e Antigravity têm row, nenhuma nota e nenhum destaque.
- Criativo: Suno tem nota, Meshy não existe e não há categoria de 3D.
- Fundamentos: há 121 padrões, mas faltam as âncoras que explicam redes, bancos, distribuídos, concorrência, complexidade e testes.
- Segurança: threat modeling, zero trust, least privilege e OWASP são padrões, mas não há conceito de software periférico nem critério de integração com o core.

## Mudanças estruturais no repositório

### PR #36 e anteriores, já na main

- A categoria não lista mais ferramentas por faixa. Cada ferramenta declara `categorias` e `destaques`, e a página da categoria mostra quem declara.
- O destaque tem `nivel` (`essencial`, `custo-beneficio`, `qualidade-maxima`) e `criterio`. Critério pendente é `não verificado`.
- O preço é estruturado por produto em `content/data/precos/<grupo>/<produto>.json`, com planos no schema de `lib/schema/planos.ts`. A categoria calcula o preço a partir dos planos.
- Cada spec declara a linha `Estado:` no `requirements.md`. O índice `.kiro/specs/README.md` é gerado por `npm run specs` e o check `specs` do `validate` falha quando ele está desatualizado.

### PR #37, #38 e #40, já na main

O PR #37 adicionou:

- check `tipos` no `validate` (`tsc --noEmit` no projeto raiz e no site);
- Biome 2.6.8 como formatador e linter (`npm run format` e `npm run lint`);
- imports de `lib` somente pelo alias `@lib`;
- `npm run preview` e `npm run preview:stop` estáveis.

O PR #38 transformou o check `nivel` em erro: nota abstrata ou guia não aponta por wikilink ou `tabela:` para item concreto. O vínculo é declarado pelo concreto, e a página do abstrato mostra em "Referenciado por".

O PR #40 tornou o lock obrigatório: todo id novo precisa entrar em `content/ids.lock.json`, e `npm run ids:lock` acrescenta os que faltam. Sem isso, o `validate` falha.

Esta spec é de conteúdo e não toca em `lib`, `tools` nem `site`, então não disputa os arquivos dos PRs. A base é a `main` em `82fd6f5`.

## Decisões

### D1: Manter a fronteira dos catálogos

`tools` cobre engenharia de software. `ai` cobre produto de IA e criação. A fronteira é por assunto, não por tecnologia. Codex, Gemini CLI, Antigravity, Cline, Aider, Meshy, Tripo, Spline e Suno ficam em `ai`. ARTEX fica em `tools` porque o assunto é segurança de engenharia, ainda que use IA.

Consequência: nenhuma das 488 notas de engenharia é movida. Suno é referenciado, não duplicado.

### D2: Ids e nomes

Nota segue `^[a-z][a-z0-9]*(_[a-z0-9]+)*$`. Row com hífen vira nota com underscore: `openai-codex` gera `codex_cli`, `gemini-cli` gera `gemini_cli`, `google-antigravity` gera `google_antigravity`. Stacks que hoje usam `tabela:` passam a apontar para o id da nota.

### D3: Categoria nova de geração 3D

`ai/categories/geracao_3d.md`, `grupo: Criação e mídia`, com Meshy, Tripo e Spline. A categoria não tem faixa; ela mostra as ferramentas que declaram `categorias: [[geracao_3d]]` e seus destaques. Conversa com `geracao_imagem`, `geracao_video` e `referencias_sites_3d`, sem absorver as bibliotecas WebGL, que continuam em `tools`.

### D4: Fundamentos como âncoras

Cada fundamento novo explica o conceito e aponta para os padrões, as técnicas e as categorias que o aplicam. Não reescreve padrão existente e não liga ferramenta concreta, porque o check `nivel` trata isso como erro. O vínculo com ferramenta aparece em "Referenciado por" quando a ferramenta declara o padrão. A nota abstrata não cita fornecedor; a nota concreta cita.

Diretórios novos seguem o padrão já usado em `data-structures` e `reverse-engineering`:

- `fundamentals/distributed-systems/`
- `fundamentals/networking/`
- `fundamentals/databases/`
- `fundamentals/platform-engineering/`
- `fundamentals/testing/`
- `fundamentals/complexity/`
- `fundamentals/concurrency/`

Segurança continua em `fundamentals/seguranca/`, onde entram `seguranca_por_design` e `aplicacoes_perifericas`.

### D5: Aplicações periféricas

Conceito abstrato em `fundamentals/seguranca/aplicacoes_perifericas.md`, com oito eixos de avaliação:

| Eixo | Pergunta que responde |
|---|---|
| Inventário e dono | Quem mantém, onde roda e quem responde por ele |
| Superfície e exposição | Quais endpoints, uploads e integrações ficam acessíveis |
| Identidade e autorização | Como autentica, como autoriza e se usa SSO do core |
| Isolamento e rede | Segmentação, egress e alcance lateral |
| Dados e retenção | Classificação, minimização, retenção e descarte |
| Cadeia de suprimentos | Dependências, SBOM, CVE, licença e atualização |
| Integração com o core | Contrato, limite de taxa, idempotência e falha segura |
| Observabilidade e resposta | Logs, alertas, runbook e descomissionamento |

ARTEX é a nota concreta que exemplifica o vetor: agente autônomo de teste de penetração, auto-hospedado, com achados ligados a evidência, licença AGPL-3.0. A nota concreta aponta para o conceito, nunca o contrário.

### D6: Técnicas no guia

As técnicas entram em `content/guide/catalogos/tecnicas.yaml`, no formato existente, com `status: rascunho` e `publico: false`. Quando o conceito já existe como padrão, a técnica aponta para o padrão:

- `tec_chaos_engineering` aponta para `circuit_breaker`, `timeout` e `failover`.
- `tec_gestao_de_superficie_de_ataque` aponta para `threat_modeling`.
- `tec_contrato_de_dados` aponta para `change_data_capture` e `event_carried_state_transfer`.
- `tec_atestacao_de_cadeia_de_suprimentos` aponta para `dependency_supply_chain_security` e `supply_chain_compromise`.
- `tec_metricas_dora_e_fluxo` aponta para as técnicas de WIP limits e Little's Law.

### D7: Modelo de descoberta e preço

A nota nova entra na categoria ao declarar `categorias`. Para aparecer nas decisões de compra, declara `destaques` com `nivel` e `criterio` verificável. O critério é o que sustenta a escolha: preço público, adoção, licença, benchmark ou avaliação do mantenedor.

Todo produto tem `Preco_estruturado` em `content/data/precos/<grupo>/<produto>.json`, mesmo quando gratuito. O caminho final é o que o layout mandar; `npm run precos:organizar` corrige. A nota não estima preço.

Uma ferramenta, uma fonte: quando a row do backlog vira nota, a row é removida e o preço existente é renomeado para o id da nota. O teste `one tool, one source` falha se a mesma ferramenta aparece como nota e row, por id normalizado ou por nome. Quando o produto não tem preço estruturado, a nota registra `precoUSD` e `fontePreco`, como já acontece em notas antigas.

### D8: Ferramentas do Lote A

Quatorze notas, escolhidas por cobrirem risco alto com baixo custo de nota:

| Domínio | Notas | Categoria provável |
|---|---|---|
| Testes | `pact`, `msw`, `stryker`, `axe_core`, `lighthouse` | `testes_qa`, `testes_carga_desempenho` |
| Observabilidade | `loki`, `tempo` | `observabilidade_apm` |
| Kubernetes e segurança | `kubescape`, `keda`, `cert_manager` | `containers_orquestracao`, `seguranca_nuvem` |
| Entrega | `act` | `ci_cd_deploy` |
| Documentação | `mkdocs` | `documentacao_referencia` |
| Dados | `openmetadata`, `soda` | `pipelines_orquestracao_dados`, `warehouse_lakehouse` |

Cada nota exige empresa, licença lida, preço estruturado, `categorias` e `destaques`. A stack que usa `tabela:<id>` é ajustada no mesmo commit.

### D9: Lotes e ordem

| Lote | Conteúdo | Critério |
|---|---|---|
| P0 | Agentes, 3D, música, periféricas | Fecha lacuna visível e atende pedido direto |
| Lote A | 9 fundamentos, 12 técnicas, 14 ferramentas | Maior alavancagem, destrava várias notas |
| Lote B | DDD tático, identidade, data contracts, acessibilidade, DR, multi-tenancy, storage engines, FinOps, princípios de design, MLOps | Relevante, não bloqueia A |
| Lote C | CRDT, cell-based, consistent hashing, teoria de filas, green software, métricas de produto | Cauda longa |
| Criativas | vídeo, imagem, apresentação, avatar, áudio, 3D de produção | Expansão de repertório |

### D10: Verificação

Ao fim de cada fase:

```bash
npm run validate
npm run relatorio:nivel
npm run test:area -- conteudo
```

Ao mexer em categoria, catálogo ou preço:

```bash
npm run test:area -- catalogo
npm run precos:organizar
```

Ao criar ou editar spec:

```bash
npm run specs
```

Ao criar id novo:

```bash
npm run ids:lock
```

Sempre, com o PR #37 na base:

```bash
npm run lint
```

Ao mexer no site:

```bash
npm run build
npm run smoke
```

### D11: Riscos

| Risco | Mitigação |
|---|---|
| Escopo virar enciclopédia | Cada nota nova precisa de um link de padrão ou de ferramenta que a use |
| Duplicar padrão existente | Checklist de reuso antes de criar fundamento ou técnica |
| Antigravity sem enquadramento | Campo `não verificado` e fonte explícita |
| Preço ou licença errados | Leitura na fonte, plano estruturado e data em todo registro |
| Destaque sem critério | `nivel` só entra com `criterio` verificável |
| Backlog crescer mais que a entrega | Contagem de `tabela:` no fechamento, comparada com 337 |
| Conflito com mudanças recentes | Trabalho restrito a conteúdo; rebase na `main` antes de cada fase |
| Abstrato ligar concreto | Check `nivel` em modo erro e revisão antes do commit |
| Conteúdo abstrato citar fornecedor | Revisão de estilo e `relatorio:nivel` |

## Mapa de arquivos

```text
content/pt-BR/ai/
  categories/agente_codigo.md          (sem faixa; só o texto)
  categories/musica_audio.md           (sem faixa; só o texto)
  categories/geracao_3d.md             (novo)
  tools/codex_cli.md                   (novo)
  tools/gemini_cli.md                  (novo)
  tools/google_antigravity.md          (novo)
  tools/cline.md                       (novo)
  tools/aider.md                       (novo)
  tools/meshy.md                       (novo)
  tools/tripo.md                       (novo)
  tools/spline.md                      (novo)
  tools/udio.md                        (novo)
  companies/*.md                       (novos, quando faltar)

content/pt-BR/fundamentals/
  distributed-systems/consistencia_e_consenso.md       (novo)
  networking/fundamentos_de_redes.md                   (novo)
  databases/modelagem_indices_e_transacoes.md          (novo)
  platform-engineering/plataforma_e_devex.md           (novo)
  testing/teoria_de_testes.md                          (novo)
  complexity/analise_de_complexidade.md                (novo)
  concurrency/concorrencia_e_paralelismo.md            (novo)
  seguranca/seguranca_por_design.md                    (novo)
  seguranca/aplicacoes_perifericas.md                  (novo)

content/pt-BR/tools/
  catalog/artex.md                     (novo)
  catalog/pact.md                      (novo)
  catalog/axe_core.md                  (novo)
  catalog/lighthouse.md                (novo)
  catalog/msw.md                       (novo)
  catalog/stryker.md                   (novo)
  catalog/loki.md                      (novo)
  catalog/tempo.md                     (novo)
  catalog/kubescape.md                 (novo)
  catalog/keda.md                      (novo)
  catalog/cert_manager.md              (novo)
  catalog/act.md                       (novo)
  catalog/mkdocs.md                    (novo)
  catalog/openmetadata.md              (novo)
  catalog/soda.md                      (novo)
  categories/seguranca_ofensiva.md     (texto e entrada)
  categories/*.md                      (texto, sem faixa)

content/data/precos/<grupo>/<produto>.json   (novos e renomeados)
content/data/tabela/ia.json                  (rows promovidas removidas)
content/guide/catalogos/tecnicas.yaml        (12 técnicas)
content/ids.lock.json                        (ids novos)
.kiro/specs/README.md                        (regenerado)
```

## Não objetivos

- Unificar `tools` e `ai` em um catálogo só.
- Reintroduzir faixas nas categorias.
- Criar nota para cada fornecedor de modelo ou de criativo.
- Substituir os padrões existentes por fundamentos novos.
- Resolver as 337 referências `tabela:` em stacks nesta entrega.
- Depender de PR aberto para começar; #37, #38 e #40 já estão na `main`.
