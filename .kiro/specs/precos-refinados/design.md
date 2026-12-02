# Design Document

## Decisões

| # | Decisão | Motivo |
|---|---|---|
| D1 | Ordem de trabalho por prioridade: primeiro o que já tem valor no campo antigo (71 notas, 16 linhas, 28 gratuitas sem fonte), depois modelos e assinaturas de IA, depois o resto por número de referências | Fecha o que já é conhecido antes de pesquisar o desconhecido |
| D2 | Classe nova `gratuito-com-pago` em `classificarPreco`, com menor plano pago | Hoje um produto com plano gratuito esconde os pagos (limite registrado na tarefa 9) |
| D3 | Unidades novas só quando um preço publicado não couber nas atuais (`vcpu-hora`, `usuario-30-dias` e semelhantes) | Mantém a lista fechada e comparável |
| D4 | Limites de uso do plano em campo estruturado opcional (`inclui`: lista de `{ chave, valor }`), sem comparação automática | Mostra o que o plano dá sem criar uma ordenação falsa |
| D5 | Frescor por data do plano: aviso após 180 dias, sem falhar | Preço muda; o aviso orienta a revisão sem travar o CI |
| D6 | Pesquisa em lotes pequenos por segmento, cada lote um PR, com a fonte oficial e a data em cada plano | Revisão viável e reversão simples |
| D8 | Decisões do mantenedor (2026-12-02): fonte só a página oficial do produto; `inclui` como lista `{ chave, valor }` para permitir filtro; nesta leva só os produtos mais referenciados, parando onde o relatório de prioridade deixar de render | Escopo fechado e dado filtrável |
| D7 | Antes de cada lote, um script confirma que nenhum plano existente se perde e que o campo antigo só sai com plano equivalente | Mesma prova de "sem perda" da spec anterior |

## Componentes

| Caminho | Mudança |
|---|---|
| `lib/schema/planos.ts` | unidades novas e `inclui` |
| `lib/content/classificacao-preco.ts` | classe `gratuito-com-pago` |
| `site/src/render/preco.ts` | grupo "Gratuitas com camada paga" e `inclui` na página da ferramenta |
| `tools/validate/checks/precos.ts` | aviso de frescor e divergência com o campo antigo |
| `tools/relatorio-precos/` | cobertura e prioridade |
| `content/data/precos/**` | os planos novos |

## Riscos
- Preço de página oficial muda e algumas páginas exigem login ou cotação. Esses casos ficam "sob consulta" ou "não verificado".
- Volume: cerca de 500 produtos sem plano. O relatório de prioridade define onde o esforço rende mais.
