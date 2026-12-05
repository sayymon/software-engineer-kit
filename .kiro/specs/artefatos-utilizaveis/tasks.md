# Implementation Plan

## Tasks

- [ ] 1. Decisões 1 a 4 respondidas pelo dono e registradas no `requirements.md`. Contagem de uso refeita com os ritos e lista de dores (`dores-de-artefato.yaml`) montada a partir dos registros de review. Primeira leva confirmada. _Requirements 6, 7_
- [ ] 2. Esquema `Modelo`, carregamento como atributo do artefato e check `modelos` com caso plantado. `nivel`, `estilo` e `public-terms` lendo `content/pt-BR/templates/`. Um modelo de prova (`post_mortem`) para os testes. _Requirements 1, 2, 5_
- [ ] 3. Seção "Modelo" na página do artefato: renderização, texto bruto, botão "Copiar" acessível, aviso de rascunho e rota `modelo.md`. Smoke conferindo o arquivo. Teste de navegador de cópia e download, com e sem JavaScript. _Requirement 3_
- [ ] 4. Sufixo "modelo" nas saídas do cartão da subtarefa. _Requirement 3_
- [ ] 5. Campo `artefatos` na ferramenta, check de existência e grupo "Gerado por" com skills, ferramentas e o recuo pelas categorias. Revisar as 8 skills que já declaram artefatos. _Requirement 4_
- [ ] 6. Matriz de severidade: artefato novo (se a decisão 2 for A, com `npm run ids:lock`) ligado aos gates de severidade de bug e incidente. Definição única de SEV1 a SEV3, sem SEV4 (D8, decidido em 2026-12-05; antes SEV1 a SEV4), acertada com o agente SRE, que corrige a divergência de SEV2. _Requirement 6_
- [ ] 7. Modelos do incidente: `linha_do_tempo_do_incidente`, `comunicado_do_incidente` (três fases), `comunicado_de_resolucao`, `post_mortem`. Escritos pelo agente SRE, revisados pelo Tech Lead e por uma pessoa. _Requirement 6_
- [ ] 8. Modelos de produto e entrega: `registro_da_necessidade` (três variantes), `definition_of_done`, `revisao_dos_prs`, `relato_do_bug`, `entrega_integrada`. Escritos pelos agentes PM, Tech Lead e QA, revisados por uma pessoa. _Requirement 6_
- [ ] 9. Relações "Gerado por" da primeira leva com evidência lida (skill ou ferramenta), ou o registro de que nada foi achado. _Requirement 4_
- [ ] 10. `npm run relatorio:modelos` com cobertura e fila. A próxima leva sai dele. _Requirements 5, 7_
- [ ] 11. No fim: `Estado: concluída`, `npm run specs`, `validate`, suíte completa, build e smoke. _Requirements 1 a 7_

A tarefa 1 vem antes de tudo. As tarefas 2 e 5 são independentes. A 3 e a 4 dependem da 2. As 7 e 8 podem começar com a 2 pronta e dependem da 6 só no que cita severidade.
