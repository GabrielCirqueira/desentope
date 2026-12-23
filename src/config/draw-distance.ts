// Quando e como cada alvo da praça é desenhado. A distância do modelo normal e o corte dos
// soltos distantes dependem do nível e ficam em quality.ts.
export const DRAW = {
  /** Folga entre entrar e sair do modelo normal, para ele não piscar na borda. */
  hysteresisMeters: 1.5,
  /** Quantos alvos reavaliam perto ou longe a cada quadro. */
  sliceTargets: 60,
  /** Coberto pela água escura e mais longe que isto: não é desenhado. */
  underwaterCullMeters: 12,
  /** Folga para a vista não deixar buraco quando a câmera gira entre dois quadros. */
  frustumMarginMeters: 1.5,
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
} as const;
