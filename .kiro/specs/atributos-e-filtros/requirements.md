# Requirements Document

Estado: concluída em 2026-11-29 (PRs #13, #14 e #17).

## Introduction

As notas do kit têm 155 campos de front matter em 1.594 arquivos, e o Catálogo gera um filtro para quase todo campo: são 72 dimensões, mais 89 descartadas pelos dados. Há nomes parecidos com sentidos diferentes, o mesmo conceito com dois nomes e campos internos oferecidos como filtro. Esta spec convenciona os atributos, aplica a convenção nas notas e reduz os filtros a uma lista declarada.

### Recorte

- Entra: front matter das notas em `content/pt-BR` e o overlay `en`, esquemas de `lib/schema`, facetas do Catálogo, linhas de `content/data/tabela` que duplicam notas.
- Não entra: o modelo do guia em `content/guide`, textos das notas e mudança de ids.

## Requirements

### Requirement 1: Inventário com decisão por campo
**User Story:** Como mantenedor, quero cada campo com uma decisão registrada, para a migração não apagar informação sem eu saber.
1. THE `inventario.md` SHALL listar todo campo de front matter com contagem, tipos de nota e decisão: manter, renomear, fundir ou remover.
2. WHEN dois campos forem candidatos a fusão THE decisão SHALL citar a comparação dos valores, não só dos nomes.
3. IF um campo for removido THEN a spec SHALL dizer onde a informação continua ou por que pode ser descartada.

### Requirement 2: Convenção de nomes
**User Story:** Como quem escreve uma nota, quero saber o nome certo do campo, para não criar um quase igual.
1. THE `docs/arquitetura/contrato-de-conteudo.md` SHALL descrever a convenção: um nome por conceito; relação nomeada pelo tipo do alvo no plural; sufixo só quando o sentido muda (por exemplo, curadoria `Recomendadas`).
2. THE campo SHALL ter um só tipo de valor em todos os tipos de nota: relação com wikilink ou texto livre, nunca os dois sob o mesmo nome.
3. WHEN uma nota usar um nome antigo THEN `npm run validate` SHALL falhar indicando o nome novo.

### Requirement 3: Filtros declarados
**User Story:** Como visitante do Catálogo, quero poucos filtros úteis.
1. THE lista de dimensões SHALL ser declarada em um só lugar, e nenhum campo SHALL virar filtro por derivação automática.
2. THE dimensões SHALL ser: tipo, categorias, casos de uso, forma de entrega, plataformas, linguagens, porte, segmentos, contratação, faixa de preço, licença, empresa, e para skills papéis, técnicas e coleção.
3. WHEN uma dimensão tiver menos de dois valores no resultado atual THE painel SHALL ocultá-la.
4. THE valores SHALL ter rótulo legível em pt-BR e en.
5. WHEN um endereço salvo usar um nome de filtro antigo THE Catálogo SHALL aplicar o equivalente novo.

Emenda de 2026-12-03 (decisão do dono): casos de uso voltam como dimensão, logo depois de categorias. A lista do PR #13 os deixou de fora sem decisão registrada; é a pergunta "o que quero resolver?", central no kit.

### Requirement 4: Uma ferramenta, uma fonte
1. WHEN uma linha de tabela tiver nota equivalente THE linha SHALL ser removida e as referências `tabela:` SHALL apontar para a nota.
2. IF a linha e a nota divergirem em preço, plataforma ou empresa THEN a divergência SHALL ser listada para decisão antes da remoção.

### Requirement 5: Migração verificável
1. THE migração SHALL ser um script repetível, que pode rodar sem gravar e mostrar o que mudaria.
2. WHEN a migração terminar THE ids, rotas e o corpo das notas SHALL permanecer iguais.
3. THE `validate`, `test`, `build`, `smoke` e os specs de navegador SHALL passar.
