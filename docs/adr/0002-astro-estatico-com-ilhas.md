# ADR 0002: Astro estático com ilhas

- Status: aceita
- Data da decisão: antes de 2026-11-24 (o primeiro commit público já tem Astro 5.18 com saída `static`). Registrada em 2026-12-02.
- Escrito por: dono do projeto, com o agente

## Contexto

O kit é um site para qualquer pessoa envolvida no desenvolvimento de software consultar ferramentas, fundamentos, técnicas e guias, com trade-offs, casos de uso e as perguntas-chave de cada tarefa. O conteúdo nasce em pt-BR, com overlay em inglês. Hoje são 5.108 páginas. A hospedagem precisa ser estática e sem custo (GitHub Pages).

A interação fica em poucos pontos isolados: o catálogo com filtros, os fluxos de demanda, o Ecossistema 3D, as jornadas e os diagramas Mermaid. O resto é texto para ler, buscar e linkar. O 3D e as animações existem para dar imersão ao conteúdo, sem transformar o kit numa aplicação.

Um produto futuro com área logada (contas, progresso) é possível, mas como aplicação à parte, para a qual o kit redireciona. O kit não precisa carregar a arquitetura de uma aplicação para estar pronto para ela.

A escolha aconteceu antes do primeiro commit público, e a comparação não ficou registrada. React e Angular foram lembrados pelo dono como alternativas. Ele conhecia os dois, e a escolha foi por adequação ao caso de uso, não por familiaridade.

## Decisão

O site é gerado pelo Astro em modo estático (`output: 'static'`) e publicado no GitHub Pages. Cada página sai do build como HTML pronto. A interação entra só por ilhas: um elemento com `data-island="<nome>"` que um script em TypeScript, sem framework de UI (decisão A1 de `experiencia-fluxos-catalogo`), ativa no navegador, carregado só nas páginas que têm aquela ilha. Os elementos imersivos (3D, termos animados) seguem a mesma regra: são ilhas sobre o conteúdo, e o texto das notas e dos fluxos continua sendo HTML gerado no build.

## Opções consideradas

React, Angular e Astro não são da mesma categoria. React é só a camada de UI e precisa de um meta-framework para gerar páginas. Angular é um framework de aplicação. Astro é um gerador de sites de conteúdo. A comparação justa é entre o que cada um entrega para um site estático.

Publicar no GitHub Pages e ter servidor local de desenvolvimento valem para as três opções. São restrições cumpridas por todas, não motivo de escolha.

| Opção | Resultado |
|---|---|
| A. React com um meta-framework (Next.js) | Descartada. O modelo padrão hidrata a página com o runtime do React, que pesa cerca de 45 kB gzip (medido na decisão A1 de `experiencia-fluxos-catalogo`), inclusive onde só há texto. |
| B. Angular com pré-render | Descartada. É um framework de aplicação (roteador, injeção de dependência, RxJS), feito para SPAs. Para um site de leitura, traz estrutura e runtime que o conteúdo não usa. Lembrada pelo dono, sem registro da época e sem medição. |
| C. Astro | Escolhida. Feito para entregar conteúdo: HTML estático por padrão e JavaScript só nas ilhas que precisam dele. Gera saída de servidor com adaptadores, se um dia for preciso. |

## Consequências

- Página de conteúdo leva cerca de 2 kB gzip de JavaScript na carga inicial (nota de ferramenta e home). A ilha de fluxo leva cerca de 51 kB e o Ecossistema cerca de 9 kB antes do 3D. Mermaid e three.js carregam sob demanda, só onde são usados (medido no build de 2026-12-02).
- Hospedagem sem custo no GitHub Pages, busca offline com o Pagefind sobre o HTML gerado e conteúdo indexável por buscadores e agentes.
- Custo aceito: sem reatividade declarativa. As ilhas escrevem o DOM e guardam o estado à mão (`flow-app`, `catalog-app`), e isso faz os arquivos de ilha crescerem. A divisão deles está na Fase 4 da spec `arquitetura-e-organizacao`.
- Sem servidor, nada é personalizado por pessoa. Uma área logada será outro produto, ligado ao kit pelos ids estáveis e pela API estática (ADR 0005).
- Regra: interação nova entra como ilha nova (`data-island`), com o script carregado só nas páginas que têm aquela ilha. Um framework de UI só entra por um ADR novo que substitua este. A regra `sem-framework-de-ui` do `.dependency-cruiser.cjs` falha o `validate` quando `lib/` ou `site/` importam React, Preact, Vue, Svelte, Solid, Angular ou a integração do Astro para eles. Os arquivos `.astro` ficam fora dessa checagem.
- Uma página que só funciona com JavaScript (o Ecossistema 3D) é aceita por ser visualização, desde que o mesmo conteúdo continue nas páginas de nota.
