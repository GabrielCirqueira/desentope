// Quando e como cada alvo da praça é desenhado. Nenhum alvo some por distância: só muda o
// detalhe (modelo normal perto, leve longe). A distância do normal depende do nível (quality.ts).
export const DESENHO = {
  /** Folga entre entrar e sair do modelo normal, para ele não piscar na borda. */
  folgaDeTrocaEmMetros: 2,
  /** Quantos alvos reavaliam perto ou longe a cada quadro. */
  alvosDaFatia: 60,
  /** Folga para nada surgir na beira da tela quando a câmera gira entre dois quadros. */
  margemDoCampoEmMetros: 1,
  /** Altura do centro da esfera que representa o alvo, para o teste da vista. */
  centroDaEsferaEmMetros: 0.6,
  /** O monte murcha até isto da altura e da largura quando perde todas as peças. */
  escalaDaAlturaMinimaDoMonte: 0.25,
  escalaDaLarguraMinimaDoMonte: 0.6,
  /** A água só conta como mexida depois disto: evita refazer as boias a cada ondinha. */
  passoDaAguaEmMetros: 0.005,
  /** A sujeira é fina: este deslocamento a puxa para a frente do piso e acaba com o pisca. */
  fatorDoDesvioDoPoligonoDaSujeira: -2,
  unidadesDoDesvioDoPoligonoDaSujeira: -2,
  /** Camada do lixo solto e da sujeira: a câmera principal a vê, a do reflexo não. */
  semReflexoArea: 1,
} as const;
