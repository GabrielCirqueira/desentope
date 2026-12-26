// A praça viva (lote 9, tópicos 165, 167 e 176): jato da fonte, pipoca, poste aceso, luz da vitrine,
// papel colorido e bandeirinhas. Tudo desenhado de uma vez, sem partícula nova.
export const PLAZA_LIFE = {
  fountain: {
    drops: 24,
    jetHeightMeters: 2.6,
    jetRadiusMeters: 0.25,
    dropRadiusMeters: 0.07,
    dropSpreadMeters: 0.9,
    dropSeconds: 1.4,
    baseHeightMeters: 0.9,
    color: 0xbfe8ff,
  },
  popcorn: {
    pieces: 14,
    hopMeters: 0.35,
    hopSeconds: 0.7,
    sizeMeters: 0.06,
    heightMeters: 1.5,
    color: 0xfff3c4,
  },
  lamp: { glowHeightMeters: 3.3, glowRadiusMeters: 0.32, color: 0xffd36b },
  window: {
    widthMeters: 2.2,
    heightMeters: 1.3,
    centerHeightMeters: 1.5,
    forwardMeters: 0.12,
    opacity: 0.35,
    color: 0xffc766,
  },
  confetti: {
    pieces: 60,
    seconds: 3,
    partySeconds: 10,
    partyPieces: 120,
    fallMeters: 4,
    spreadMeters: 2.5,
    sizeMeters: 0.18,
    colors: [0xff5a4d, 0xffc629, 0x2f6fe4, 0x4cc36b, 0xf5f0e0],
  },
  bunting: {
    flags: 24,
    heightMeters: 4.6,
    sagMeters: 0.6,
    /** Os fios: o da rua e dois em volta da fonte, onde é a festa. */
    lines: [
      { x: 0, z: 24.8, spanMeters: 34 },
      { x: 15.5, z: 7.5, spanMeters: 12 },
      { x: 15.5, z: 15.5, spanMeters: 12 },
    ],
    stringColor: 0x4a3a2a,
    flagMeters: 0.45,
    colors: [0xff5a4d, 0xffc629, 0x2f6fe4, 0x4cc36b],
  },
  /** O vapor do café na mesa consertada (tópico 165). */
  coffee: {
    puffs: 10,
    riseMeters: 0.8,
    riseSeconds: 2.2,
    sizeMeters: 0.07,
    heightMeters: 0.95,
    wanderMeters: 0.06,
    opacity: 0.5,
    color: 0xf2f2f2,
  },
  /** A árvore do canteiro cresce em 1,5 s. */
  sapling: { growSeconds: 1.5, fromShare: 0.2, fullScale: 0.85, baseMeters: 0.35 },
  /** O carro que passa pelo ponto de ônibus consertado. */
  car: { everySeconds: 240, driveSeconds: 7, laneMeters: -4.6, fromX: 23, toX: -23 },
  /** O cheiro da pipoca no ar. */
  smell: {
    puffs: 6,
    riseMeters: 1.1,
    riseSeconds: 2.6,
    sizeMeters: 0.09,
    heightMeters: 2.1,
    wanderMeters: 0.2,
    opacity: 0.28,
    color: 0xffe9b0,
  },
} as const;
