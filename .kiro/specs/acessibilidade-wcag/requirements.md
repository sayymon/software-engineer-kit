# Requirements: acessibilidade e WCAG

Estado: rascunho, proposta de 2026-12-07 pedida pelo dono depois da conversa sobre técnicas e ferramentas para pessoas cegas e surdas (D06 da `correcoes-da-avaliacao`).

## Objetivo

Duas frentes, na ordem:

1. **Conteúdo do kit.** Quem constrói software encontra no kit como fazer acessibilidade: as técnicas (agnósticas), as ferramentas do catálogo que as executam e um guia prático de auditoria pela WCAG.
2. **O próprio site.** O kit passa por essa auditoria e corrige o que faltar para o nível AA da WCAG 2.2. O site vira o exemplo do guia.

## Situação medida (2026-12-07)

- Técnica `tec_teste_de_acessibilidade` existe em `content/guide/catalogos/tecnicas.yaml`, com `status: rascunho` e `publico: false`.
- No catálogo existem `axe_core` e `lighthouse`. Não há nota de leitor de tela, de Libras nem de controle por voz, e não há categoria de ferramenta de acessibilidade.
- No site: o diagrama de fluxo tem perspectiva em texto; o "Modo acessibilidade" das preferências e o `prefers-reduced-motion` param as animações (#193); D21 da `correcoes-da-avaliacao` (`aria-controls` no Filtros) segue aberto. Não houve auditoria WCAG completa nem teste com leitor de tela registrado.

## Requisitos

### 1. Técnicas (conteúdo abstrato)

- THE kit SHALL ter notas de técnica agnósticas, sem ferramenta, empresa nem versão, para: HTML semântico e marcos de página; texto alternativo; nome acessível e rótulos de formulário; navegação por teclado e gerência de foco; avisos dinâmicos (regiões vivas); legendas e transcrição; língua de sinais; linguagem simples; movimento reduzido e pausa de animação. Cada uma cita os critérios WCAG que atende.
- THE `tec_teste_de_acessibilidade` SHALL sair de rascunho, com o nível de conformidade adotado e a parte manual (teclado e leitor de tela) explícita.
- Nota de fundamento sobre a WCAG (princípios, níveis A, AA e AAA, como ler um critério) e sobre o marco legal brasileiro (Lei 13.146/2015, eMAG, ABNT NBR 17225). Data e número da norma ficam "não verificado" até leitura da fonte oficial.

### 2. Ferramentas (catálogo)

- THE catálogo SHALL ganhar uma categoria de ferramentas de acessibilidade, com subgrupos: verificação automática, leitores de tela, controle por voz, Libras e legendas.
- Cada ferramenta nova nasce com plano em `content/data/precos` ou com o motivo em `tools/precos/sem-plano.json`, e com `tecnicas` apontando para as técnicas que executa (regra do D22: a unidade menor aponta para a maior).
- Candidatas, a confirmar na página oficial de cada uma (nada abaixo foi conferido nesta proposta):

| Subgrupo | Candidatas | Já no catálogo |
|---|---|---|
| Verificação automática | axe-core, axe DevTools, Lighthouse, WAVE, Pa11y, Accessibility Insights, eslint-plugin-jsx-a11y, `@axe-core/playwright` | axe-core, Lighthouse |
| Leitores de tela | NVDA, JAWS, VoiceOver, TalkBack, Narrator | nenhuma |
| Controle por voz | Voice Control (Apple), Voice Access (Android e Windows), Dragon | nenhuma |
| Libras | VLibras, Hand Talk | nenhuma |
| Legendas | formato WebVTT (padrão, vira nota de padrão e não de ferramenta), ferramentas de legenda automática a levantar | nenhuma |

- Overlays de acessibilidade (widgets que prometem conformidade com uma linha de script) SHALL aparecer só com o alerta e a fonte da crítica, nunca como recomendação.

### 3. Guia prático de auditoria

- THE kit SHALL ter um guia prático "Auditar acessibilidade pela WCAG": escopo e nível, verificação automática na CI, roteiro manual por teclado, roteiro com leitor de tela, checagem de mídia (legendas, transcrição), relatório por critério e priorização. O guia aponta para as técnicas e ferramentas, sem copiar o conteúdo delas.

### 4. Auditoria do próprio site

- THE site SHALL ser auditado critério a critério da WCAG 2.2 nível AA, nas páginas modelo: Home, área de Fluxos com diagrama e painel, Catálogo com filtros, nota de ferramenta, Jornadas, busca e preferências.
- A parte automática entra na suíte (axe com Playwright) e falha em violação nova. A parte manual usa NVDA ou VoiceOver e fica registrada com data e o que foi feito.
- Cada falha vira um defeito com teste de regressão, como na `correcoes-da-avaliacao`.

### 5. Voz: o que é do site e o que é do navegador

Decisão proposta, a confirmar com o dono:

- O site **não** implementa assistente de voz próprio. Leitura em voz alta é do leitor de tela; navegação e comando por voz são do sistema (Voice Control, Voice Access, Dragon). Um assistente próprio duplicaria o que a pessoa já usa e tende a brigar com o leitor de tela dela.
- O que cabe ao site para essas ferramentas funcionarem: semântica correta, nome acessível em tudo que é clicável e o texto visível contido no nome acessível (WCAG 2.5.3, Label in Name), porque o controle por voz chama o botão pelo que está escrito nele.
- Busca por voz (Web Speech API) fica fora do escopo. Pode voltar como melhoria opcional, nunca como requisito de acessibilidade.

## Dependências

- `correcoes-da-avaliacao`: D21 e o lote de interface comum corrigem parte do que a auditoria acharia; a auditoria parte depois deles.
- `sessao-editorial`: as notas novas seguem a revisão editorial e a regra de conteúdo agnóstico (`.kiro/steering/conteudo-agnostico.md`).
- `precos-refinados`: plano ou motivo sem plano para cada ferramenta nova.

## Fora do escopo

- Assistente de voz ou chatbot de navegação no site (ver requisito 5).
- Tradução do site para Libras por intérprete; o avatar automático entra só se a auditoria mostrar necessidade e com a ressalva de que não substitui intérprete.
