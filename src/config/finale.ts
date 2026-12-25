// A cena do fim: arrancar o tampão, a água girar e a praça secar.
export const FINALE = {
  /** Quanto tempo segurando para o tampão soltar. */
  holdSeconds: 5,
  /** Soltando, quanto do progresso volta por segundo segurado perdido. */
  releaseRate: 0.5,
  drainSeconds: 15,
  skipAfterSeconds: 3,
  /** Só vale segurar para soltar o tampão perto dele. */
  plugReachMeters: 4,
  /** A festa na fonte, antes da tela final. */
  celebrateSeconds: 10,
  /** Onde a pessoa chega para a festa: tantos metros atrás da fonte. */
  celebrateBackMeters: 10,
  /** Quanto tempo a foto da região limpa fica na tela. */
  photoSeconds: 7,
  /** Água que sobra para a cena depois da última peça. */
  waterReserveMeters: 0.25,
} as const;

export const FINALE_VIEW = {
  crackStages: 3,
  /** Cidade 100%: fogos durante estes segundos. */
  fireworksSeconds: 10,
  /** O troféu do Cidade 100%, ao lado da fonte da praça (tópico 196). */
  trophy: { dx: 3.2, dz: 0.6, scale: 2.2 },
  trembleMeters: 0.04,
  /** Quanto cada pedaço se afasta a cada estágio de rachadura. */
  splitMeters: 0.07,
  splitRadians: 0.12,
  burstSeconds: 1.6,
  burstOutMeters: 4.5,
  burstUpMeters: 3.5,
  burstSpinRadians: 6,
  /** O bueiro grande, no meio da praça: o tampão, o redemoinho e a câmera do final ficam nele. */
  center: { x: 0, z: -4 },
  camera: {
    // O mesmo ponto da abertura: é dele que se vê o quanto a praça mudou.
    position: [14, 52, 46],
    target: [0, 0, -4],
    riseSeconds: 2.5,
    returnSeconds: 1.5,
  },
  whirlpool: { radiusMeters: 9, depthMeters: 0.2, fadeSeconds: 2, segments: 72 },
} as const;

/** Os fogos do Cidade 100%: rajadas no céu da praça. */
export const FIREWORKS = {
  bursts: 6,
  sparks: 90,
  burstSeconds: 1.6,
  radiusMeters: 5,
  sparkMeters: 0.22,
  heightMeters: 13,
  spreadMeters: 14,
  dropMeters: 2.5,
  colors: [0xffd45c, 0xf2662b, 0x4fb8a8, 0x3d7dd8, 0xe8556d, 0xffffff],
} as const;

export const CONFETTI = {
  count: 260,
  sizeMeters: 0.22,
  radiusMeters: 11,
  heightMeters: 7,
  fallMetersPerSecond: 1.3,
  seconds: 10,
  colors: [0xffd45c, 0xf2662b, 0x4fb8a8, 0x3d7dd8, 0xe8556d, 0xffffff],
} as const;
