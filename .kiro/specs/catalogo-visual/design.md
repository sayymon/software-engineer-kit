# Design: experiência de decisão no Catálogo

## Direção visual

- Fundo palco `#04050b`; superfície `#171b25`; cartão `#202632`; borda `#2f3948`; texto `#eef1ff`; muted `#9aa5c8`; teal `#7fded0`.
- Faixas: verde-menta `#7fd9ad` (Mais barata), turquesa `#70ddd1` (Custo-benefício), lavanda `#a39cff` (Qualidade máxima). Cores diferenciam funções, não qualidade medida.
- Fonte e escala seguem os tokens e componentes do site; conteúdo alinhado à esquerda.

## Layout

```text
+------------------------------------------------------------------+
| Buscar ferramenta, empresa, categoria ou nota       [Filtros ▾] |
| Grupo ▾ Categoria ▾ Plataforma ▾ Linguagem ▾ ...                 |
+------------------------+-----------------------------------------+
| Sidebar recolhível     | Categoria / grupo / descrição            |
| grupos > categorias   | guias e relações relacionadas              |
|                        | Mais barata | Custo-benefício | Qualidade |
|                        | recomendações em cartões compactos         |
|                        | demais resultados filtrados                |
+------------------------+-----------------------------------------+
```

Desktop mantém a sidebar fixa à esquerda e as três faixas lado a lado. A sidebar recolhida libera a largura do conteúdo. No celular, a sidebar e os filtros são painéis sob demanda, e as faixas empilham.

## Dados e fluxo

- Reusar `CatalogoApi`, `FacetasApi`, `montarEngine`, `filtrar` e o fragmento atual.
- A UI lista todas as facetas publicadas no seletor de dimensões; uma dimensão só cria seu multiselect de valores quando ativada.
- `faixaPreco` é a única faceta derivada da UI: converte preço explicitamente declarado em faixas estáveis; valor ausente/qualquer marcador de não verificado fica em `nao_verificado`.
- A API enriquece itens de tipo `categoria` com faixa de referências resolvidas e guias práticos. Cards de ferramenta recebem atalhos canônicos derivados de `SiteIndex.inbound`, da empresa declarada e das categorias relacionadas.
- Referências `tabela:<id>` resolvem para dados da linha publicada; linha sem URL não recebe link inventado.
- Recomendações continuam na ordem editorial da categoria. Preço desconhecido fica como “não verificado”; sem estimativa automática.

## Verificação

- Vitest: dimensões disponíveis, multiselect combinável, categoria selecionada, faixas vazias/ordenadas, atalhos resolvidos e fallback de tabela.
- Playwright: busca/filtros, hash/Back, sidebar recolhida, faixa recomendada, atalhos contextuais, tema escuro e responsividade.
