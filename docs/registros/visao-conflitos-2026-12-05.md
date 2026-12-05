# Visão dos cinco conflitos possíveis com decisões do dono

Estado: rascunho, para revisão do dono. Data: 2026-12-05. Somente leitura sobre specs e conteúdo.

Fontes lidas: `docs/registros/decisoes-do-dono-2026-12-05.md`, `docs/registros/lote-de-decisoes-pendentes-2026-12-05.md`, as specs citadas em `.kiro/specs/`, `content/guide/catalogos/papeis.yaml` e `content/guide/catalogos/variaveis.yaml`. Regra: a decisão do dono vale acima da spec.

## 1. sessao-editorial, decisão 3 (`revisado`) e D16

**Conflito exato.** D16: "Conteúdo segue publicado, com selo de estado de curadoria: rascunho ou documento curado. O selo mostra se o conteúdo já foi revisado". A spec (`sessao-editorial/requirements.md`, decisão 3, opção B recomendada) define `revisado` como "passou na revisão com pendência registrada" e `publicado` como "sem pendência". O selo da spec (`design.md`, linha 66) mostra "Rascunho" ou "Revisado em <data>" para `revisado` e `publicado` igualmente. Dois problemas: (a) D16 tem dois estados visíveis, a spec tem três de dados; (b) o selo "Revisado em <data>" esconde a pendência de um item `revisado`, e quem lê acha que é curado sem ressalva. Isso contradiz o espírito de D16 ("mostra se já foi revisado") só em parte: o item foi revisado, mas não está limpo.

**Como harmonizar.** Manter os três estados nos dados e dois selos na tela, como D16 manda: "Rascunho" e "Curado". Mapeamento: `rascunho` mostra "Rascunho"; `revisado` e `publicado` mostram "Curado em <data>". Para `revisado`, acrescentar ao lado do selo uma nota curta "com pendência" (texto, não só cor, WCAG 1.4.1) que abre a pendência registrada no lote. Assim o selo não ganha um terceiro estado, e o leitor vê a ressalva. A opção A (passo intermediário) fica descartada porque o merge já é o aceite, como a spec argumenta.

**Recomendação.** Opção B da spec ajustada: `revisado` é curado com pendência, o selo é "Curado em <data>" com o aviso "com pendência" quando houver, e `publicado` é curado sem pendência.

**Impacto visível.** Duas etiquetas no topo da página de entidade e no painel da tarefa: "Rascunho" e "Curado em <data>", esta com marca "com pendência" quando cabível. A faceta "Estado editorial" do catálogo (tarefa 5 da spec) segue com os valores da spec ou reduz a dois, a definir. `index.json` mantém `status` e `revisadoEm`, sem campo novo de selo.

**Sobra para o dono.** Duas escolhas de rótulo: se "Curado" substitui "Revisado" no texto do selo (D16 usa "documento curado"), e se a faceta mostra dois ou três valores. Não verificado: o texto final das duas strings em `site/src/common/i18n/pt-BR.json`, que a spec ainda não traz.

## 2. glossario-de-engenharia, decisão 6 (ligar notas em rascunho) e D16

**Conflito exato.** D16 manda publicar com selo, o que já autoriza ligar nota em rascunho. A decisão 6 (opção A, `requirements.md`, linha 92) diz "O glossário liga mesmo assim, com o aviso de rascunho que a spec editorial definir". Não há conflito de fundo; há dois pontos soltos: (a) o "aviso de rascunho" da spec do glossário não aponta para o selo da D16, e (b) a frase "as notas novas desta spec nascem revisadas e com fonte" colide com a regra da spec editorial de que `revisado` exige lote e revisor por papel, e com D16 (selo só mostra revisão que existiu).

**Como harmonizar.** O aviso de rascunho do glossário é o próprio selo da D16, o mesmo componente de `entity.ts`, sem aviso paralelo. Para o link do glossário e a dica (popover), mostrar o selo "Rascunho" ao lado da definição curta quando a nota de destino estiver em rascunho. As notas novas só levam "Curado" se passarem por um lote da `sessao-editorial`; senão nascem em rascunho, com fonte.

**Recomendação.** Opção A da spec ajustada: ligar mesmo em rascunho, com o selo da D16 como único aviso, e as notas novas passam pelo lote editorial antes de se dizerem curadas.

**Impacto visível.** O termo continua clicável e a definição curta aparece. Rótulos densos mostram a dica com o selo "Rascunho" quando for o caso. Nenhum link some, o que preserva a utilidade imediata para o iniciante.

**Sobra para o dono.** Nada de decisão nova. Só confirmar que as notas novas do glossário não nascem como curadas sem lote. Não verificado: o tamanho do atraso, porque o ritmo dos lotes é medido na tarefa 2 da `sessao-editorial`, ainda aberta.

## 3. experiencia-por-papel, decisão 4 (pergunta do papel na Home) e D20

**Conflito exato.** D20: "manter a imersão da Home". A decisão 4 (opção A, `requirements.md`, linha 121) diz "A pergunta do papel abre a Home, antes da cena dos fluxos ... A cena 3D segue logo abaixo". Isso lê como um bloco novo acima das cenas, o que quebraria a imersão (cenas fixas, rolagem normal, ordem das quatro cenas da spec `experiencia-home-imersiva`, decisão 4 daquela spec). Porém o design da própria spec (`design.md`, seção 8, linha 111) já resolve: a pergunta e os cartões entram na cena `apresentacao` (cena 1, montada em `site/src/common/render/layers.ts`), como HTML estático. A cena 1 já vem antes da cena 2, "Fluxos por demanda". O requisito 93 também diz "na primeira cena". Então o conflito está só no texto da decisão 4, não no design.

**Como harmonizar.** Ler a opção A como "dentro da cena 1", sem bloco novo e sem mudar a ordem das quatro cenas. Os cartões ficam sobre a cena de apresentação, funcionam sem WebGL e sem JavaScript, e não sequestram a rolagem. Conferir só que a grade de cartões não empurra o título e a cena 3D para fora da primeira tela.

**Recomendação.** Opção A da spec ajustada: a pergunta do papel mora na cena de apresentação, mantendo as quatro cenas e a rolagem normal; reescrever a decisão 4 para dizer "na primeira cena" em vez de "antes da cena dos fluxos".

**Impacto visível.** A pessoa vê, na primeira cena, "Qual é o seu papel?" com os cartões e "Estou começando", e o 3D continua ao fundo. Nenhuma tela nova. Também D20 pede que o perfil decida o que aparece primeiro; a escolha do papel na cena 1 alimenta isso pela chave `software-engineer-kit:papel` do design.

**Sobra para o dono.** Quase nada: aceitar a leitura "dentro da cena 1". Se a grade de 12 cartões for pesada na primeira cena, ele escolhe entre mostrar menos cartões e um link "ver todos". Não verificado: o aspecto real da grade na primeira tela, que depende de teste visual com Playwright (a spec prevê o teste, mas a tela ainda não existe).

## 4. experiencia-por-papel, decisão 5 (quais papéis no seletor) e D15, D24

**Conflito exato.** A spec diz "16 papéis" (`requirements.md`, linha 17; `design.md`, linha 111: "os 16 de `papeis.yaml` menos stakeholder, times dependentes, gerente de engenharia e RTE" gera 12 cartões na Home). `papeis.yaml` tem hoje 16 papéis (conferido: pm, stakeholder, tech_lead, arquiteto, dev, qa, seguranca, sre, engenheiro_de_dados, designer, suporte, times_dependentes, devops, engenheiro_de_ia, gerente_de_engenharia, rte). D15 acrescenta o papel DPO, condicionado ao contexto, e D24 acrescenta quatro papéis humanos sem agente: Scrum Master, dono de negócio do programa, arquiteto do programa e time de sistema. O total vai a 21. Os números fixos (16, 12) e as contagens por demanda da tabela ficam velhos, e os papéis novos aparecem no grupo "Só consultado ou informado" ou nem aparecem, pois ainda não têm passo R ou A nas demandas.

**Como harmonizar.** A opção (b) já é derivada dos dados (`papeisComPasso(fluxo)`, design linha 17): o seletor do fluxo se ajusta sozinho a papéis novos, porque lê `fluxo.papeis` e `passosDoPapel` no build. O que precisa mudar é só texto e teste: trocar "16" por "todos os papéis de `papeis.yaml`" e não fixar 12 nem 16 em requisito ou teste. Na Home e no Catálogo (opção (a)), os papéis de escala entram só se tiverem passo; DPO aparece só quando a jurisdição ou o porte o ativar (D15), o que é uma condição de dados. Isso casa com D4 (filtro por papel, porte e demanda, com a condição nos dados).

**Recomendação.** Opção (b) no fluxo e (a) na Home e no Catálogo, ajustada: o número de papéis vem do catálogo em tempo de build, sem constante, e papel sem nenhum passo R ou A fica fora dos cartões da Home.

**Impacto visível.** No seletor do fluxo, o grupo "Só consultado ou informado" pode ganhar Scrum Master, time de sistema e outros, enquanto não houver passos para eles. Na Home, a grade de cartões cresce só quando um papel novo ganhar passos. O DPO, quando ativo para o contexto, aparece no seletor com seus passos.

**Sobra para o dono.** Como mostrar os papéis condicionados (DPO em freelance, em que o engenheiro assume as tarefas): aparece no seletor como papel ou só como tarefas do engenheiro? D15 diz que o engenheiro assume as tarefas, o que sugere a segunda leitura. Não verificado: se os papéis novos de D24 já foram criados em `papeis.yaml` (não estão lá hoje) e se o PR #152 muda `papeis`; a seção 3.1.1 do registro diz que o PR não foi lido.

## 5. lacunas-por-papel/areas/ia.md, IA-4 (variável de re-eval) e D14, D17

**Conflito exato.** D14: `usa_ia` não é variável de contexto; as variáveis de contexto são `porte`, `ponto_de_partida`, `jurisdicao` e `estrutura_do_time`; cada tarefa traz sempre manual e com IA. D17: a aplicabilidade de IA mora nas subtarefas, não em marcações por tarefa. A spec (`ia.md`, linhas 92, 162 e 188 a 190, IA-4 opção A) cria a variável `muda_modelo_ou_prompt` em `variaveis.yaml`, usada na feature e no chore, ligada a uma subtarefa de re-eval. Isso não é variável de contexto da D14, e sim variável de demanda, parecida com `usa_ia` hoje (`variaveis.yaml`, linha 318, booleano ativo em `feature.yaml`). O risco real é que a nova variável repita o padrão que D14 e D17 querem rever (IA como chave que liga ou desliga), e que `usa_ia` e `muda_modelo_ou_prompt` se somem em condições. Pelo comando de D14 (a variável `usa_ia` precisa de revisão), criar outra variável parecida agora duplica a revisão.

**Como harmonizar.** Separar duas coisas. Eventos do trabalho (a troca de modelo, de versão, de prompt ou de índice acontece nesta demanda) são fato da demanda, não contexto e não aplicabilidade de IA. Esse tipo de variável é aceitável, desde que seja a mudança concreta e não "usa IA". Mas só faz sentido se a feature realmente usa modelo. Duas formas compatíveis com D14 e D17: (1) manter a variável `muda_modelo_ou_prompt` como pergunta de refinamento, com subtarefa que só vale quando for `sim`, e não ligar a `usa_ia`, para a revisão de `usa_ia` não a carregar; (2) tirar a variável e deixar a subtarefa de re-eval na feature e no chore com a variação "com IA" e a pergunta-chave "esta demanda troca modelo, prompt ou índice?", como D17 manda (a IA mora nas subtarefas). A opção (2) segue D17 mais de perto e evita campo novo.

**Recomendação.** Opção A da spec ajustada: manter a variável, mas como evento da demanda e independente de `usa_ia`, e não declará-la contexto; se a revisão de D14 e D17 tirar `usa_ia`, a subtarefa passa a ser uma pergunta-chave.

**Impacto visível.** A pessoa que muda modelo ou prompt vê uma subtarefa de re-eval na feature e no chore, com o resultado em `resultado_dos_evals`. Quem não muda modelo não vê a subtarefa. O seletor de contexto do diagrama não ganha controle novo, pois a variável não é de contexto. Os snapshots de `guide:expected` mudam pouco (N5).

**Sobra para o dono.** Escolher entre manter a variável de evento (opção A ajustada) e removê-la em favor de pergunta-chave (forma 2). Isto toca modelo de dados, então pela D19 não entra no lote e volta ao dono. Não verificado: como o PR #152 trata `usa_ia` e se já renomeou ou removeu algo; a ordem da revisão de `usa_ia` também não está definida em spec.

## Resumo para o dono

| # | Decisão da spec | Conflito | Pede o dono? |
|---|---|---|---|
| 1 | sessao-editorial 3 | Três estados nos dados, dois no selo da D16 | Só o rótulo ("Curado") e a faceta |
| 2 | glossario 6 | Sem conflito de fundo; usar o selo da D16 como aviso | Não |
| 3 | por-papel 4 | Só o texto; o design já põe a pergunta na cena 1 | Aceitar a leitura |
| 4 | por-papel 5 | Total de 16 e 12 papéis fica velho | Como mostrar o DPO condicionado |
| 5 | IA-4 | Variável parecida com `usa_ia` | Sim, toca modelo de dados (fora do lote, D19) |
