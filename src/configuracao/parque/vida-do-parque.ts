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

/** A luz do parque esquenta com as plantas (tópico 192): o sol vai para esta cor com todas feitas. */
export const PARK_WARMTH = {
  sunColor: 0xffc98a,
  /** Quanto da cor chega ao total (0 a 1) com as 18 plantas. */
  maxShare: 0.6,
  /** Quanto a luz anda por segundo em direção ao alvo, para não dar salto. */
  followPerSecond: 0.8,
} as const;

/** As crianças brincando nos brinquedos prontos (tópico 193): onde cada uma fica, em metros. */
export const KIDS_AT_PLAY = {
  model: 'kid',
  /** Vêm quando esta parte das áreas do parque está limpa. */
  fromCleanShare: 0.5,
  /** A criança do escorregador recomeça de tanto em tanto, com os pés abaixo dos olhos. */
  slideEverySeconds: 3.2,
  slideFeetMeters: 1,
  slideSitDropMeters: 1.5,
  /** A altura do quadril da criança no modelo e do assento da gangorra em repouso. */
  hipMeters: 0.5,
  seesawSeatMeters: 0.65,
} as const;
