// SPDX-License-Identifier: MIT
// Port of the reference `guias_diagrama.py` generator.
// Assembly, ids, colors (Okabe-Ito), escapes, flow order and views (`visao`, `raia:<id>`, `completo`)
// match the Python reference byte for byte. See tests/mermaid-parity.
// Public API of the diagrams, split by concern (task 4.5): texto.ts (text and ids), cores.ts (colors), pecas.ts
// (nodes, classes, legend, edges), montar.ts (one view), grafo.ts (views of a demand), expandido.ts (progressive
// expansion) and guia.ts (practical guides).
export type { Diagrama, Item } from './types';
export { GeracaoError, LETRA_TIPO } from '../graph/contexto';
export { chaveNatural, ordemFluxo, ordemRaias, ordenarNatural } from './order';
export { clarear, corTexto, corValida, escurecer } from './cores';
export { escaparRotulo, LIMITE_LINHA_GATEWAY, FONTE_GATEWAY_PX, limparTexto, quebrarRotulo, sanitizarId, semTravessoes, idSubgraph } from './texto';
export { COMPLETO, mostrarIdNoRotulo, PREFIXO_RAIA, subtarefasDoNo, VISAO } from './pecas';
export { gerarDiagrama, gerarDiagramaDoGrafo, gerarTodos, nomeArquivo, raiasOrdenadas, visoesDaDemanda } from './grafo';
export { gerarDiagramaExpandido } from './expandido';
export { guiaParaDoc, type VisaoDoGuia, visoesDoGuia } from './guia';
