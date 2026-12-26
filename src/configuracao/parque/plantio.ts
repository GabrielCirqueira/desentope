// O plantio no parque (F33, tópico 192).
export const PLANTING = {
  /** Segurar o E para plantar, e quando a pá bate na terra. */
  holdSeconds: 1,
  strikeSeconds: [0.15, 0.45, 0.75],
  /** Puxadas por segundo da animação de cada batida. */
  strikesPerSecond: 3.5,
  /** A muda cresce neste tempo: sobe até `riseSeconds` e depois passa do tamanho e volta. */
  growSeconds: 2,
  riseSeconds: 1.55,
  overshoot: 0.08,
  leaves: {
    count: 12,
    seconds: 2,
    sizeMeters: 0.14,
    color: 0x6cbf4a,
    spreadMeters: 0.9,
    fallMetersPerSecond: 1.1,
    swayMeters: 0.2,
    swayHertz: 1.3,
    floorMeters: 0.04,
  },
} as const;
