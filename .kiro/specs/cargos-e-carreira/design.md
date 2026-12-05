# Design: cargos e carreira

## Decisões

| # | Decisão | Origem |
|---|---|---|
| D-C1 | Spec própria, no lugar da tarefa 6 de `novas-demandas`; a mentoria (tarefa 7 de lá) espera o PR do catálogo | Dono, 2026-12-05 |
| D-C2 | Um cargo por título de mercado, com níveis; o nível carrega escopo, papéis a mais, competência esperada, próximos passos e etapas de seleção a mais | Dono, 2026-12-05 |
| D-C3 | A empresa declara o cargo (campo `cargos` na nota da empresa, com fonte e data); o cargo não lista empresa | Dono, 2026-12-05; regra de conteúdo agnóstico |
| D-C4 | Nível de competência sem valor novo: staff e acima pedem `avancado` mais o escopo. Fecha a P3 da arquitetura | Dono, 2026-12-05 (fecha a P3 da arquitetura) |
| D-C5 | Ordem: PR1 spec; PR2 catálogo; PR3 empresas; PR4 carreira; PR5 seleção | Dono, 2026-12-05 |
| D-C6 | O cargo é conteúdo do contexto de jornadas (`content/pt-BR/journeys/cargos/<id>.yaml`), não catálogo do guia. Muda a D9 da `novas-demandas`, que previa `content/guide/catalogos/cargos.yaml` | Dono, 2026-12-05 |

### D-C6: por que o cargo sai do guia

O catálogo do guia (`content/guide/catalogos/`) existe para os fluxos: papéis, artefatos, técnicas e variáveis que as demandas usam. O cargo não entra no fluxo nem no RACI. Ele se liga a jornadas, competências e empresas, que são conteúdo (`content/pt-BR/journeys/`, `content/pt-BR/tools/companies/`). Como conteúdo, o cargo ganha de graça o overlay `en`, a busca, o "Referenciado por" e o check `nivel`. O link para o papel continua por wikilink (`[[tech_lead|Tech Lead]]`), que o conteúdo já usa hoje.

## Modelo

Implementado na tarefa 2 com nomes em camelCase, como o resto do contexto de jornadas (`nomesDeMercado`, `competenciaEsperada`, `referencias`), o nível `senior_staff` na escala e o sufixo `_cargo` nos ids que colidiam com papéis (`tech_lead_cargo`, `sre_cargo`, `rte_cargo`, `engenheiro_de_dados_cargo`, `engenheiro_de_ia_cargo`), como o kit faz com `seguranca_papel`. O esboço abaixo é o da revisão.

Schema Zod novo em `lib/journeys/schema/jornadas.ts`, ao lado de `Jornada` e `Competencia`:

```ts
const nivelDoCargo = z.strictObject({
  nivel: z.enum(['estagio', 'junior', 'pleno', 'senior', 'staff', 'principal', 'distinguished', 'fellow',
                 'coordenacao', 'gerencia', 'gerencia_senior', 'head', 'diretoria', 'vp', 'c_level']),
  escopo: z.enum(['tarefa', 'time', 'varios_times', 'area', 'organizacao', 'empresa', 'setor']),
  descricao: text,
  papeis: wikilinks.optional(),            // papéis a mais neste nível
  competencia_esperada: z.enum(['fundamental', 'intermediario', 'avancado']).optional(),
  proximos: wikilinks.optional(),          // PR4: [[staff_engineer]] ou [[engenheiro_de_software#senior]]
  selecao: wikilinks.optional(),           // PR5: etapas a mais neste nível
});

export const Cargo = z.strictObject({
  ...baseShape,
  tipo: z.literal('cargo'),
  trilha: z.enum(['engenharia', 'gestao_de_engenharia', 'qualidade', 'dados', 'infraestrutura',
                  'seguranca', 'produto', 'design', 'ia', 'suporte', 'agilidade']),
  nomes_de_mercado: z.array(text).min(1),
  cbo: z.array(z.string().regex(/^\d{4}-\d{2}$/)).optional(),
  papeis: wikilinks.min(1),
  niveis: z.array(nivelDoCargo).min(1),
  selecao: wikilinks.optional(),           // PR5
  verificacao: z.enum(['verificado', 'nao_verificado']),
  fontes: z.array(z.strictObject({ titulo: text, url: httpsUrl, acesso: z.string() })).min(1).optional(),
});
```

- Exemplo de arquivo, `content/pt-BR/journeys/cargos/staff_engineer.yaml`:

```yaml
id: staff_engineer
tipo: cargo
nome: Staff engineer
descricao: Multiplicador técnico de um ou mais times; lidera problemas complexos e pouco definidos e define a direção técnica de um domínio.
trilha: engenharia
nomes_de_mercado: [Staff Engineer, Engenheiro staff, Senior Staff Engineer]
papeis: ["[[dev|Dev]]", "[[tech_lead|Tech Lead]]", "[[arquiteto|Arquiteto de Software]]"]
niveis:
  - nivel: staff
    escopo: varios_times
    descricao: Lidera um problema técnico que atravessa times e deixa os times mais capazes depois dele.
    competencia_esperada: avancado
  - nivel: staff
    escopo: area
    descricao: Senior staff. Define a direção técnica de uma área e responde por decisões com efeito de anos.
verificacao: verificado
fontes:
  - { titulo: "StaffEng, Staff archetypes", url: "https://staffeng.com/guides/staff-archetypes/", acesso: "2026-12-05" }
```

- O nível agnóstico (`.kiro/steering/conteudo-agnostico.md`) ganha `cargo` e `etapa de seleção` na linha "Abstrato". O check `nivel` passa a recusar wikilink de cargo para empresa, ferramenta ou modelo.
- A fonte de um cargo abstrato pode ser a escada de uma empresa: `fontes` é exceção prevista na regra ("a citação identifica quem publicou").

## Empresa (PR3)

`lib/tools/schema` (nota `empresa`) ganha:

```ts
cargos: z.array(z.strictObject({
  cargo: wikilink,                       // [[staff_engineer|Staff engineer]]
  niveis_publicados: z.array(text),      // como a empresa chama: ["Staff", "Senior Staff"]
  fonte: httpsUrl,
  acesso: z.string(),
})).optional(),
processo_seletivo: z.strictObject({ fonte: httpsUrl, acesso: z.string() }).optional(), // PR5
```

Empresas do PR3, todas com escada pública lida na pesquisa: GitLab (nota existe), Dropbox, Etsy, Monzo, CircleCI, Spotify, Nubank e Kovi. Cada nota nova segue o molde de `content/pt-BR/tools/companies/` e entra no `public-terms` sem dado pessoal.

## Carreira (PR4)

- `proximos` no nível; `cargo_destino` na `Jornada` (wikilink para o cargo, com nível opcional).
- Página de trilha (`/journeys/carreira/<trilha>/`): os cargos da trilha em ordem de escopo, cada nível com papéis, competência esperada e as jornadas que levam ao próximo passo. Sem gráfico novo no PR4: lista ordenada com links; o desenho do roteiro (planetas, mapa) fica para depois, com decisão do dono.
- Coordenação com a spec da arquitetura que cria `jornada_primeiros_passos` (D21): o roteiro aponta para ela quando existir.

## Seleção (PR5)

- Tipo `etapa_de_selecao` (abstrato) em `content/pt-BR/journeys/selecao/<id>.yaml`: `formato`, `o_que_avalia`, `como_se_preparar`, `exemplos` (pergunta ou exercício original), `duracao_usual` com fonte quando houver.
- Dez etapas iniciais, do mapa de formatos da pesquisa: entrevista técnica, live coding, pair programming, take-home, revisão de código, system design, comportamental (STAR), case de produto, portfólio, entrevista de gestão.
- O cargo e o nível apontam para as etapas; a empresa aponta para a página oficial do processo dela.

## Riscos

- 85 cargos com níveis é muito texto. Mitigação: o PR2 gera o rascunho a partir da tabela da pesquisa (nome, sinônimos, trilha, descrição, papéis, CBO, fontes) e escreve só o escopo de cada nível à mão; o dono revisa por trilha.
- O check `nivel` pode pegar nome de empresa em texto simples na descrição. Mitigação: `npm run relatorio:nivel` em cada PR.
- A D-C6 muda a D9 da `novas-demandas`. Mitigação: as duas specs registram a mudança.
