# Design: IA e carreira por papel

Decisões do dono respondidas em 2026-12-08; o esquema fecha depois da pesquisa.

- Um tipo de nota por perspectiva de papel, ligado ao papel; a página do papel monta as quatro seções.
- Cada afirmação carrega `nivel_de_evidencia` (medido, projecao, leitura_do_kit), fonte e data; o `validate` falha em "medido" ou "projecao" sem fonte.
- Caminhos de migração reusam cargos, competências, jornadas e certificações que já existem.
- Pesquisa em fontes primárias (organismos internacionais, órgãos de estatística e estudos com método publicado), registrada em `docs/registros/pesquisas/`.

## Enriquecimento aprovado em 2026-12-08

| Dado | Forma | Check |
|---|---|---|
| Marca por tarefa | `efeito_da_ia`: `substitui`, `complementa`, `segue_humana`, apontando o id da tarefa do fluxo | id existe; papel tem a tarefa |
| Momento | `momento`: `comecando`, `experiente` ou ambos | valor da lista |
| Evidência | `nivel_de_evidencia`, `fonte`, `verificado_em`; projeção leva `metodo` e `recorte` | "medido" e "projecao" sem fonte falham |
| Divergência | lista de leituras no mesmo item, cada uma com a sua fonte | pelo menos duas |
| Fonte secundária | `fonte_secundaria: true` | não publica |

Na página do papel, cada item mostra o selo em texto (não só por cor) e a data de verificação.

Base atual por papel: há dado específico para Dev, QA e Suporte (o piloto); para os demais, nenhum foi encontrado, e o conteúdo nasce como leitura do kit.
