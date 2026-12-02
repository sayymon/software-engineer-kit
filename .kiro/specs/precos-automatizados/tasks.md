# Implementation Plan

- [x] 1. Mapa de escopo único (`IDS_SEM_PRECO` e segmentos) citado no relatório `precos:relatorio` _(R6)_
- [x] 2. `precos:frescor`: relatório por segmento com 90, 180 e 365 dias _(R4.1)_
- [ ] 3. `tools/precos/mapeamento.yaml` e `precos:importar` para AWS e Azure, com os 11 produtos já gravados como prova de que o resultado é o mesmo _(R1)_
- [ ] 4. `precos:propor` para SaaS: extração, descarte por moeda e promoção, proposta fora de `content/` _(R2)_
- [x] 5. Check `precos` falha para nota ou linha nova sem plano e sem motivo (só o que entra no PR; o legado fica no relatório) _(R3)_
- [ ] 6. Atualização dos planos vencidos reusando 3 e 4, com conferência _(R4.2)_
- [ ] 7. Consulta de sinais (ComparEdge e PricePulse) e workflow agendado que abre PR em rascunho _(R6, R7)_
- [ ] 8. Fontes de apoio (modelos e licença do GitHub) no importador, sempre marcadas _(R5)_
- [ ] 9. `precos:propor --navegador` com o Playwright, para páginas com JavaScript (fase 2) _(R2, D5)_
