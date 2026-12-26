// Quando e como cada alvo da praça é desenhado. Nenhum alvo some por distância: só muda o
// detalhe (modelo normal perto, leve longe). A distância do normal depende do nível (quality.ts).
export const DRAW = {
  /** Folga entre entrar e sair do modelo normal, para ele não piscar na borda. */
  hysteresisMeters: 2,
  /** Quantos alvos reavaliam perto ou longe a cada quadro. */
  sliceTargets: 60,
  /** Folga para nada surgir na beira da tela quando a câmera gira entre dois quadros. */
  frustumMarginMeters: 1,
  /** Altura do centro da esfera que representa o alvo, para o teste da vista. */
  sphereCenterMeters: 0.6,
  /** O monte murcha até isto da altura e da largura quando perde todas as peças. */
  pileMinHeightScale: 0.25,
  pileMinWidthScale: 0.6,
  /** A água só conta como mexida depois disto: evita refazer as boias a cada ondinha. */
  waterStepMeters: 0.005,
  /** A sujeira é fina: este deslocamento a puxa para a frente do piso e acaba com o pisca. */
  dirtPolygonOffsetFactor: -2,
  dirtPolygonOffsetUnits: -2,
  /** Camada do lixo solto e da sujeira: a câmera principal a vê, a do reflexo não. */
  unreflectedLayer: 1,
} as const;
