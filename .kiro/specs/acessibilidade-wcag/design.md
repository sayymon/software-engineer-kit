# Design: acessibilidade e WCAG

Rascunho de 2026-12-07. Caminhos conferidos com `grep` no mesmo dia; quem executa confere de novo antes de mudar.

## Conteúdo

- Técnicas em `content/guide/catalogos/tecnicas.yaml`, ao lado de `tec_teste_de_acessibilidade`. Ids propostos: `tec_html_semantico`, `tec_texto_alternativo`, `tec_nome_acessivel`, `tec_navegacao_por_teclado`, `tec_regioes_vivas`, `tec_legendas_e_transcricao`, `tec_lingua_de_sinais`, `tec_linguagem_simples`, `tec_movimento_reduzido`. Cada uma com `quando_usar`, `como_aplicar`, `resultado_esperado` e os critérios WCAG no texto.
- Fundamento WCAG e marco legal como notas em `content/pt-BR/fundamentals/`, conferidas no `nivel` do `npm run validate`.
- Categoria nova em `content/pt-BR/tools/categories/`, com `categoria_catalogo` ligada a uma `categorias_ferramenta` do guia, para o painel do fluxo sugerir as ferramentas.
- Notas de ferramenta em `content/pt-BR/tools/catalog/` com o campo `tecnicas` (D22). `axe_core` e `lighthouse` ganham `tecnicas: [tec_teste_de_acessibilidade]`.
- Guia prático em `content/pt-BR/guides/`, no formato dos guias com diagrama.

## Site

- Auditoria automática: `@axe-core/playwright` numa spec nova da área `common`, nas páginas modelo, com regras WCAG 2.2 A e AA. Violação conhecida e aceita fica numa lista com motivo e data, e a lista só encolhe.
- Auditoria manual: roteiro em `docs/registros/`, com leitor de tela e sistema usados, data e achados.
- Relatório por critério (atende, não atende, não se aplica) no mesmo registro, que o guia prático usa como exemplo.

## Voz

Nenhum código. O requisito 2.5.3 (Label in Name) entra na auditoria automática quando o axe cobrir e no roteiro manual com Voice Control ou Voice Access.
