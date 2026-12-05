# Design: artefatos utilizáveis

Escrito supondo as recomendações das decisões 1 (arquivo Markdown) e 3 (campo `artefatos` na ferramenta). Se o dono escolher outra opção, as seções 1 e 4 mudam e o resto fica.

## 1. Arquivo do modelo

`content/pt-BR/templates/post_mortem.md`:

```markdown
---
artefato: post_mortem
formato: documento
tecnicas: [tec_blameless_postmortem, tec_linha_do_tempo, tec_x5_whys, tec_acoes_corretivas]
fontes:
  - id: sre_postmortem
status: rascunho
dataRevisao: 2026-12-10
---
# Post-mortem: {{titulo_do_incidente}}

## Resumo
{{o_que_aconteceu_em_duas_frases}}
*Escreva para quem não estava no incidente.*

## Impacto
| Quem | Quanto | Por quanto tempo |
|---|---|---|
| {{publico_afetado}} | {{volume}} | {{duracao}} |
...
```

- Esquema Zod `Modelo` em `lib/flows/schema/modelo.ts`: `artefato` (id), `formato` (enum), `blocos` (lista de `{ id, rotulo }`, opcional), `tecnicas` (ids, opcional), `fontes` (mesmo formato de fonte do guia, ou id de fonte já cadastrada), `status`, `dataRevisao`.
- Carregamento em `lib/flows/guide/load.ts`, junto do YAML do guia: o modelo vira o atributo `modelo` da entidade do artefato (corpo bruto, blocos e front matter). Não cria entidade nova, então não entra em `ids.lock.json`.
- O nome da pasta segue as outras de `content/pt-BR/` (em inglês). O overlay futuro fica em `content/en/templates/`.

### Blocos

Artefato com variante ou fase tem `blocos`, e cada bloco começa num `## <rotulo>`:

```yaml
artefato: comunicado_do_incidente
formato: mensagem
blocos:
  - { id: investigando, rotulo: "Investigando" }
  - { id: identificado, rotulo: "Identificado" }
  - { id: monitorando, rotulo: "Monitorando" }
```

A fase "resolvido" é outro artefato, `comunicado_de_resolucao`, que já existe e tem destinatários próprios. O modelo dele é de bloco único. A página do comunicado do incidente aponta para ele como "próxima fase" pelo fluxo, não por cópia.

No `registro_da_necessidade`, os blocos são as três `variantes` (PRD, documento de visão, termo de abertura), com o rótulo igual ao `nome` da variante. O check confere isso.

### Campos e orientação

- Campo: `{{nome_do_campo}}`, em `snake_case`, sem acento. Fácil de achar e trocar, e não colide com wikilink (`[[ ]]`) nem com checklist (`- [ ]`).
- Orientação: uma linha em itálico logo abaixo. Quem copia pode apagar.
- Checklist (`formato: checklist`) usa `- [ ]`.

## 2. Check `modelos`

Novo `tools/validate/checks/modelos.ts`, com caso plantado no `--self-test`:

| Regra | Falha com |
|---|---|
| `artefato` existe no guia | id inexistente |
| um modelo por artefato | dois arquivos com o mesmo `artefato` |
| `blocos` batem com os `##` do corpo, na ordem | bloco sem cabeçalho ou cabeçalho sem bloco |
| variantes cobertas | artefato com `variantes` e modelo sem um bloco para cada |
| corpo sem wikilink | `[[` no corpo |
| tipo com modelo | artefato de tipo `sinal`, `evidencia`, `codigo`, `ambiente`, `teste`, `commit`, `agente`, `skill` ou `dashboard` |
| técnicas existem | id de `tecnicas` inexistente |

Os checks `nivel`, `estilo` e `public-terms` passam a ler `content/pt-BR/templates/**`. Para `nivel`, o modelo conta como abstrato, porque é parte do artefato.

## 3. Página do artefato

Na página do artefato (campos em `site/src/flows/render/notas.ts`, desenho em `site/src/common/render/entity.ts`), depois de "Exemplo":

1. Título "Modelo", com o aviso de rascunho quando `status: rascunho`.
2. Linha "Como preencher": links para as técnicas do front matter.
3. Para cada bloco: o Markdown renderizado (somente leitura) e, abaixo, `<details>` "Texto para copiar" com `<pre>` do bruto e o botão "Copiar". O botão é melhoria progressiva: sem JavaScript, o `<pre>` continua selecionável.
4. Link "Baixar modelo (.md)" para `/<locale>/flows/artefatos/<id>/modelo.md`.

- A rota estática `site/src/pages/[locale]/flows/artefatos/[id]/modelo.md.ts` devolve o corpo bruto com o front matter reduzido a `artefato` e `fontes`, e `Content-Type` de texto Markdown.
- O botão usa a área de transferência do navegador e anuncia "Copiado" numa região `aria-live="polite"`. Sem permissão, anuncia a falha e seleciona o texto.
- O smoke passa a conferir que todo artefato com modelo tem o `modelo.md` no build.

### Painel da subtarefa

No cartão da subtarefa (cadeia recebe, técnicas, ferramentas, entrega), a saída que tem modelo ganha o sufixo "modelo", link direto para a seção da página. Nada muda para saídas sem modelo.

## 4. Gerado por

- `lib/catalog/schema/tools.ts`: campo opcional `artefatos: wikilinks`, com a mesma semântica do campo da skill.
- O check `nivel` já aceita concreto apontando para abstrato. Falta só o check de existência: o wikilink precisa resolver para um artefato do guia.
- As relações inversas, que já calculam "Referenciado por", passam a ter um grupo "Gerado por" com skills e ferramentas separadas.
- Sem declaração, o grupo mostra "Ferramentas das categorias usadas onde este artefato é produzido": as `categorias_ferramenta` das subtarefas que têm o artefato em `saidas`, com link para a categoria.
- Regra de evidência: a relação entra com a página oficial da ferramenta ou o `SKILL.md` lido, citado na fonte da nota concreta. O que não foi lido não entra.

## 5. Primeira leva: o que cada modelo traz

| Artefato | Formato | Blocos ou seções | Técnicas |
|---|---|---|---|
| `linha_do_tempo_do_incidente` | tabela | horário, fato ou decisão, autor, fonte da evidência | `tec_linha_do_tempo` |
| `comunicado_do_incidente` | mensagem | investigando, identificado, monitorando: impacto, o que se sabe, o que está sendo feito, próxima atualização | `tec_comunicacao_incidente` |
| `comunicado_de_resolucao` | mensagem | duração, impacto, causa conhecida, o que vem depois | `tec_comunicacao_incidente` |
| `post_mortem` | documento | resumo, impacto, linha do tempo, causas, o que funcionou, o que não funcionou, ações | `tec_blameless_postmortem`, `tec_x5_whys`, `tec_acoes_corretivas` |
| `registro_da_necessidade` | documento | PRD, documento de visão, termo de abertura | as do nó que o produz |
| `definition_of_done` | checklist | critérios de aceite, gates de qualidade e segurança, testes, documentação, operação | `tec_criterios_aceitacao`, `tec_piramide_de_testes` |
| `revisao_dos_prs` | documento | um registro por comentário: gravidade, nível, risco, sugestão; e a validação dos bloqueantes | `tec_revisao_de_pr` |
| matriz de severidade | tabela | SEV1 a SEV3 (D8, decidido em 2026-12-05): impacto, alcance, exemplo, resposta esperada, prazo da primeira comunicação | `tec_matriz_severidade` |
| `relato_do_bug` | documento | o que aconteceu, o esperado, passos, ambiente, evidência, impacto | `tec_reproducao_minima` |
| `entrega_integrada` | documento | descrição do pull request: porquê, o que muda, como testar, riscos, reversão | `tec_revisao_de_pr`, `tec_rollback` |

Cada modelo é escrito pelo agente do papel responsável (por exemplo, SRE no incidente, PM no registro da necessidade, Tech Lead no review) e revisado por uma pessoa. As fontes são as que o kit já cadastrou quando servem (`sre_postmortem` e `sre_managing_incidents`, no guia `responder_incidente`). Fonte nova entra lida, com data, ou marcada "não verificado".

## 6. Relatório de cobertura

`tools/relatorio/modelos.ts`, exposto como `npm run relatorio:modelos` (e `-- --json`):

- Cobertura por tipo e subtipo: com modelo, sem modelo, fora do escopo.
- Fila: pontos = referências em `entradas` e `saidas` (nós, subtarefas, raias e ritos) + 30 se o id aparece como dor num arquivo de `docs/registros/reviews/`. A dor é lida de uma lista em `tools/relatorio/dores-de-artefato.yaml`, mantida à mão e com o registro de origem, porque o texto do review não cita ids.
- Os próximos 10 da fila.

## Verificação

- `npm run validate` com o check novo e `--self-test`.
- Testes da área do guia (esquema e carregamento) e da área dos fluxos (página e painel), mais um teste de navegador da cópia e do download.
- `npm run build` e `npm run smoke`: o build ganha só as seções de modelo e os arquivos `modelo.md`. Conferido com `diff -rq` contra a `main`.
