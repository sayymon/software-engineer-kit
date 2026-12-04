# ADR 0005: API estática como contrato

- Status: aceita. Os endpoints existem desde a fundação; o schema versionado foi feito na Fase 5 da spec `arquitetura-e-organizacao` (2026-12-04).
- Data da decisão: na fundação, antes de 2026-11-24 (o primeiro commit já publica `index.json`, `graph.json` e `flows/<id>.json`). Registrada em 2026-12-02, com a política de versões decidida pelo dono.
- Escrito por: o agente, revisado pelo dono

## Contexto

O kit tem três tipos de consumidor do mesmo conteúdo:

1. As ilhas do próprio site. O catálogo lê `catalog.json` e `facets.json`, os fluxos leem `flows/<id>.graph.json`, e o Ecossistema e a home leem os seus.
2. Agentes de IA que vão executar os fluxos e medir a qualidade do kit em projetos emulados (`docs/produto/prd.md` e o C4 em `docs/arquitetura/visao-geral.md`).
3. Produtos futuros, como a área logada, que serão aplicações à parte, ligadas ao kit (ADR 0002).

O site é estático e não tem servidor (ADR 0002). O repositório é público, mas o conteúdo bruto (Markdown e YAML) não traz o que o pipeline calcula: relações inversas, overlays aplicados, rotas, links resolvidos e os grafos dos fluxos (ADR 0003).

Hoje o build publica, por idioma, 50 arquivos JSON (9,4 MB sem compressão). Os principais, em gzip: `index.json` 101 kB (2.511 itens), `graph.json` 183 kB, `catalog.json` 317 kB e `facets.json` 11 kB. Nenhum tem schema nem versão.

## Decisão

O build publica, por idioma, endpoints JSON estáticos em `/{locale}/api/`, gerados do mesmo `SiteIndex` que monta as páginas. Eles são o contrato do kit com quem consome o conteúdo: as ilhas do site, agentes de IA e produtos futuros. A chave de tudo é o id estável (`content/ids.lock.json`); URLs e textos podem mudar sem quebrar o contrato. Cada endpoint tem um JSON Schema versionado (`schema/api/<endpoint>.v1.json`), e o smoke valida a saída do build contra ele. Uma mudança que quebra o formato exige uma nova versão, e a versão anterior continua publicada ao lado da nova até a próxima versão maior do kit, com a data de saída avisada em `docs/arquitetura/api.md`.

## Opções consideradas

| Opção | Resultado |
|---|---|
| A. Sem API: o consumidor lê o HTML | Descartada: frágil (qualquer mudança visual quebra quem lê) e caro para agentes. |
| B. O consumidor lê o repositório (Markdown e YAML) | Descartada: teria que reimplementar o pipeline (overlays, relações inversas, wikilinks, grafos) e acompanhar cada mudança dele. |
| C. JSON estático gerado no build | Escolhida: custo zero de hospedagem, as mesmas garantias do build (link quebrado falha) e a mesma fonte das páginas. |
| D. API com servidor (REST ou GraphQL) | Descartada por agora: exige servidor, que o kit não tem (ADR 0002). Um backend futuro pode servir os mesmos endpoints, porque o contrato é o formato e o id, não a hospedagem. |

## Consequências

- As ilhas do site são o primeiro consumidor: o contrato é exercitado a cada build pelos testes de navegador.
- O id é o que liga um consumidor ao kit. A mudança de URLs do ADR 0011 altera o valor dos campos `url`, não o formato, então não quebra o contrato.
- Agentes de IA são consumidores de primeira classe: nomes de campos estáveis e documentação legível por máquina.
- Conteúdo legível por modelos de linguagem (`llms.txt` e um servidor MCP que lê esta API) foi decidido no ADR 0012.
- Custo: arquivos grandes. O catálogo leva 317 kB gzip para a ilha. Dividir em partes, como o Ecossistema já faz com `detalhe/` e `fatos/`, é uma otimização possível.
- Custo: disciplina de versão. Renomear ou remover um campo passa a ser uma quebra, e cada quebra mantém duas versões publicadas até a próxima versão maior.
- Feito na Fase 5 (2026-12-04): os 10 endpoints têm schema em `schema/api/`, gerado do Zod e fechado; o smoke valida o build; o `docs/arquitetura/api.md` lista os endpoints, a política de versões e como as partes do guia no fluxo seguem o `schema/flows.schema.json`.
