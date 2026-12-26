// As moedas que saltam de um objeto grande que guardava dinheiro (lote 10, tópico 189).
export const COIN_BURST = {
  count: 18,
  radiusMeters: 0.07,
  thickMeters: 0.02,
  spinRadiansPerSecond: 9,
  /** A moeda mais fraca sobe com esta parte da força. */
  lowestLiftShare: 0.45,
  color: 0xffd23f,
  seconds: 1.1,
  upMetersPerSecond: 4.2,
  gravity: 9.8,
  spreadMeters: 1.2,
  startHeightMeters: 0.8,
} as const;
