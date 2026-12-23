// Onde a pessoa precisa estar para usar cada ponto. São os nós `stand` dos modelos,
// já com o giro da praça; um teste confere.
export const INTERACTIONS = {
  dumpster: { x: 2.9, z: 19.3, radiusMeters: 1.8 },
  shop: { x: -5.6, z: 19.6, radiusMeters: 1.8 },
  shelf: { x: 8.6, z: 20.7, radiusMeters: 1.8 },
} as const;

/** A prateleira dos raros e as miniaturas da tela de coleção. */
export const SHELF = {
  nicheWidthMeters: 0.4,
  nicheHeightMeters: 0.43,
  silhouetteColor: 0x2b2b33,
  /** Longe disto, os 24 raros da prateleira nem são desenhados (somam uns 17 mil triângulos). */
  drawDistanceMeters: 12,
  thumbnails: { cellPixels: 128, columns: 6, rows: 4, fovDegrees: 30, margin: 1.05 },
} as const;

export const SALE_VIEW = {
  maxPieces: 40,
  /** Altura de onde as peças caem, acima do ponto `drop-point`. */
  fallMeters: 1.3,
  fallSeconds: 0.45,
  scatterMeters: { x: 1.1, z: 0.45 },
  pieceScale: 0.9,
  wobbleRadians: 0.02,
  wobblesPerSecond: 7,
  needleRadians: 1,
  displayUpdateSeconds: 0.1,
  display: { widthMeters: 0.5, heightMeters: 0.24, pixelWidth: 128, pixelHeight: 64 },
  displayBackground: '#23262b',
  displayText: '#f5b52e',
} as const;
