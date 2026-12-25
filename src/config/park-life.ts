// A vida do parque que cresce com as plantas (lote 10, tópico 192): borboletas e passarinhos.
export const PARK_LIFE = {
  /** Com todas as plantas, quantos pontos coloridos voam (até 12). */
  maxCritters: 12,
  /** Quantas plantas fazem a vida toda aparecer. */
  plantsForAll: 18,
  radiusMeters: 0.12,
  /** Cada ponto voa em volta de uma planta, neste raio (metros) e altura (metros). */
  orbitMeters: 2.2,
  heightMeters: 1.6,
  bobMeters: 0.35,
  /** Voltas por segundo (uns mais rápidos que outros). */
  turnsPerSecond: 0.12,
  colors: [0xffd23f, 0xff7aa8, 0x8fd3ff, 0xffffff, 0xff9f40, 0xc7a3ff],
} as const;

/** As lâmpadas do coreto, que acendem na primeira vez que a pessoa sobe nele (tópico 193). */
export const GAZEBO_LIGHTS = {
  count: 12,
  radiusMeters: 3.2,
  heightMeters: 3.1,
  bulbMeters: 0.16,
  colors: [0xffd23f, 0xff7aa8, 0x8fd3ff, 0xffffff],
  /** Quanto tempo o pisca de cada lâmpada leva, em segundos. */
  blinkSeconds: 1.2,
} as const;
