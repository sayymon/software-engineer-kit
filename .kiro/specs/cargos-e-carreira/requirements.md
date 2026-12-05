# Cargos e carreira

Estado: concluída em 2026-12-05 (PRs #155 a #159 e o PR de fechamento). Spec, catálogo de 85 cargos em 11 trilhas, empresas com escada e processo seletivo públicos, roteiro de carreira por trilha e as dez etapas de seleção. Ficam para outras specs: a `jornada_primeiros_passos` (D21, a página da trilha aponta para ela quando existir), o overlay `en` do conteúdo e a revisão das transições de carreira e das etapas por cargo pelo dono, trilha a trilha. Seis decisões do dono tomadas em 2026-12-05 (spec própria, cargo com níveis, empresa declara o cargo, ordem catálogo, empresas, carreira e seleção, cargo como conteúdo de jornadas, competência sem nível novo acima de avançado). Substitui a tarefa 6 da spec `novas-demandas` e recebe os pontos que o registro de decisões de 2026-12-05 da sessão de arquitetura deixou para a "spec de cargos e papéis" (D7, D15, D21 com P3, N1).

## Contexto

- O kit tem papéis (`content/guide/catalogos/papeis.yaml`): o que alguém faz numa demanda (PM, tech lead, QA). Papel entra no RACI. Não tem cargo: o que a pessoa é na empresa e aparece na vaga (engenheiro de software sênior, staff engineer, analista de testes, coordenador de desenvolvimento).
- O dono quer os cargos com os termos do mercado, a ligação direta com os papéis que cada um exerce, uma descrição breve, exemplos de empresas que usam o cargo, a ligação com as jornadas e competências do kit (um roteiro para quem começa) e, depois, os artefatos do processo seletivo (entrevistas e testes).
- A pesquisa `docs/registros/pesquisas/cargos-de-mercado.md` (2026-12-05) levantou 84 cargos em 11 trilhas, com nomes em pt-BR e inglês, níveis, escopo, papéis do kit, CBO e fontes primárias (escadas públicas de GitLab, Dropbox, Etsy, Monzo, CircleCI, Spotify, Nubank e Kovi; StaffEng; CBO do MTE). Sete cargos não têm escada pública e ficam marcados "não verificado".
- As jornadas (`content/pt-BR/journeys/jornada_*.yaml`) são esqueletos de uma etapa. As competências têm `niveis` (`fundamental`, `intermediario`, `avancado`). A decisão D21 da sessão de arquitetura fez das jornadas e competências um checklist por nível, do iniciante ao topo da carreira técnica, e deixou para esta spec, junto com os cargos, os níveis acima de avançado (staff, e acima dele especialista ou principal).
- Regras que valem: conteúdo abstrato é agnóstico; a referência vai do concreto para o abstrato (`.kiro/steering/conteudo-agnostico.md`); dados com fonte e data, o resto "não verificado"; texto de `content/` sem travessões e sem emojis.

## Glossário

- **Cargo**: título de mercado que a pessoa ocupa na empresa (por exemplo, `engenheiro_de_software`, `staff_engineer`, `analista_de_testes`), com trilha, níveis e os papéis que pode exercer. Não entra no RACI.
- **Nível**: degrau do cargo (júnior, pleno, sênior; coordenação, gerência), com o escopo de impacto.
- **Escopo**: até onde vai o impacto esperado no nível, numa escala própria do kit: tarefa, time, vários times, área, organização, empresa, setor.
- **Trilha**: família de cargos (engenharia, gestão de engenharia, qualidade, dados, infraestrutura, segurança, produto, design, IA, suporte, agilidade).
- **Escada pública**: página ou documento em que a empresa publica os próprios cargos e níveis.
- **Etapa de seleção**: formato de avaliação do processo seletivo (entrevista técnica, live coding, take-home, revisão de código, system design, comportamental, case de produto, portfólio, entrevista de gestão).

## Requirements

### Requirement 1: Catálogo de cargos com os termos do mercado
**User Story:** Como pessoa que trabalha ou quer trabalhar com software, quero ver os cargos com os nomes que aparecem nas vagas, para saber o que cada um faz e onde me encaixo.

1. THE kit SHALL ter um tipo `cargo`, com `id`, `nome` (termo de mercado usado nas vagas no Brasil), `nomesDeMercado` (sinônimos usados em vagas, incluindo o termo em inglês e os sinônimos da CBO), `trilha`, `descricao` (uma ou duas frases), `niveis`, `papeis`, `cbo` (quando houver código oficial), `referencias` e `verificacao` (`verificado` ou `nao_verificado`).
2. THE catálogo SHALL nascer com os 84 cargos da pesquisa, mais o encarregado de proteção de dados (CBO 1421-35), pedido pela decisão D15. O cargo sem escada pública ou fonte primária SHALL entrar com `verificacao: nao_verificado`.
3. THE cargo SHALL ser abstrato: SHALL NOT citar empresa, ferramenta ou versão, nem no texto, nem em campo de relação. O termo de mercado (por exemplo, "Staff Engineer") não é nome de empresa e é aceito.
4. THE página do cargo SHALL mostrar nome, sinônimos, trilha, descrição, níveis com o escopo de cada um, papéis exercidos (com link), CBO, fontes e, em "Referenciado por", as empresas, jornadas e etapas de seleção que apontam para ele.
5. THE cargo SHALL ter os rótulos da página nas duas línguas e o termo em inglês em `nomesDeMercado`; o overlay `en` do texto segue a regra geral do conteúdo (hoje nenhum conteúdo tem overlay), com ids e campos estruturais fora dele.

### Requirement 2: Níveis com escopo, numa escala própria do kit
**User Story:** Como iniciante, quero entender o que muda de júnior a principal, para saber o que se espera de mim em cada degrau.

1. THE nível SHALL declarar `nivel` (estagio, junior, pleno, senior, staff, principal, distinguished, fellow; coordenacao, gerencia, gerencia_senior, head, diretoria, vp, c_level), `escopo` (tarefa, time, varios_times, area, organizacao, empresa, setor) e uma descrição curta do que muda.
2. THE nível SHALL poder declarar `competencia_esperada`: o nível de competência do kit (`fundamental`, `intermediario`, `avancado`) que ele pede. Staff e acima pedem `avancado` mais o que o escopo acrescenta (multiplicar, definir direção). Isso fecha a P3 sem criar nível de competência novo (D-C4, decisão do dono).
3. THE escala SHALL ser a do kit, não a de uma empresa: o texto não usa IC5, L60 ou E6. A equivalência com as escadas públicas fica na pesquisa e nas notas das empresas.

### Requirement 3: Papéis exercidos, sem RACI
**User Story:** Como pessoa que acumula funções, quero ver quais papéis do fluxo o meu cargo exerce, para saber em que passos das demandas eu atuo.

1. THE cargo SHALL listar `papeis` (ids de `papeis.yaml`); o nível MAY restringir ou acrescentar papéis (por exemplo, o sênior também exerce `tech_lead`).
2. THE papel SHALL NOT apontar para o cargo, e o cargo SHALL NOT aparecer no RACI (D9 da `novas-demandas`, D7 da arquitetura).
3. THE validação SHALL falhar quando um cargo apontar para um papel que não existe.
4. WHEN a spec de privacidade criar o papel de proteção de dados (D15), THE cargo `encarregado_de_dados` SHALL apontar para ele; até lá aponta para `seguranca` e `stakeholder`.

### Requirement 4: Empresas que usam o cargo, com fonte
**User Story:** Como pessoa que busca vaga, quero ver empresas que usam o cargo, para entender como ele aparece no mercado.

1. THE nota de empresa (`content/pt-BR/tools/companies/`) SHALL ganhar o campo `cargos`: lista de `{ cargo, niveis_publicados, fonte, acesso }`, em que `fonte` é a URL da escada ou da página de vagas da própria empresa e `acesso` a data.
2. THE empresa SHALL entrar só com fonte primária. As empresas com escada pública verificada na pesquisa são GitLab (já no kit), Dropbox, Etsy, Monzo, CircleCI, Spotify, Nubank e Kovi; as que faltam no kit ganham nota de empresa nova.
3. THE página do cargo SHALL mostrar as empresas pelo "Referenciado por", sem o cargo listar empresas.

### Requirement 5: Roteiro de carreira
**User Story:** Como iniciante, quero um roteiro do primeiro emprego até o cargo que quero, com as competências e as jornadas de cada passo.

1. THE nível SHALL poder declarar `proximos`: os próximos passos de carreira (o nível seguinte no mesmo cargo, ou outro cargo e nível, como sênior para staff ou para gerente de engenharia).
2. THE jornada SHALL poder declarar `cargo_destino` (cargo e nível); THE página do cargo SHALL mostrar as jornadas que levam a ele.
3. THE kit SHALL mostrar o roteiro por trilha: do estágio ao topo, com os papéis, o escopo e as competências de cada nível, e as jornadas que ligam um nível ao outro.
4. THE roteiro SHALL reaproveitar a `jornada_primeiros_passos` da D21 como ponto de partida, quando ela existir.

### Requirement 6: Processo seletivo
**User Story:** Como candidato, quero saber como costuma ser o processo seletivo do cargo e ver exemplos de entrevista e de teste.

1. THE kit SHALL ter as etapas de seleção como itens abstratos (formato, o que avalia, como se preparar, exemplo agnóstico de pergunta ou de exercício): entrevista técnica, live coding, pair programming, take-home, revisão de código, system design, comportamental (STAR), case de produto, portfólio, entrevista de gestão.
2. THE cargo SHALL listar as etapas de seleção usuais; o nível MAY acrescentar etapas (por exemplo, system design a partir de sênior).
3. THE nota de empresa MAY apontar para a página oficial do processo seletivo dela, com data; relato de candidato não é fonte primária e fica "não verificado".
4. THE exemplos de pergunta e de exercício SHALL ser originais e agnósticos: não reproduzem pergunta de uma empresa nem citam ferramenta.

### Requirement 7: Qualidade e entrega
1. THE `npm run validate` SHALL conferir as referências do cargo (papéis, níveis, próximos, etapas), o nível agnóstico (`nivel`), o estilo e o `ids.lock.json`.
2. THE teste novo SHALL entrar numa área de `tests/areas.ts`; a suíte completa SHALL rodar antes de cada PR.
3. THE entrega SHALL seguir um PR por etapa, na ordem do dono: catálogo, empresas, carreira, seleção.

## Fora de escopo

- Faixa salarial: as fontes salariais serviram só para confirmar títulos.
- Equivalência automática de níveis entre empresas.
- A variável "sustentação contratada" (N1): é variável de fluxo, não de cargo. Volta para a spec `novas-demandas` (variáveis de contexto), com decisão do dono.
- Papel novo de proteção de dados: fica com a spec de privacidade (D15).
