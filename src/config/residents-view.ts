// Como os moradores e os bichos aparecem na praça (lote 9, tópicos 169 e 171).
export const RESIDENTS_VIEW = {
  /** Braços e pernas balançam neste ritmo e até este ângulo enquanto andam. */
  swingHertz: 1.8,
  swingRadians: 0.6,
  /** Quem espera respira: 1% da altura, devagar. */
  breatheShare: 0.01,
  idleBobHertz: 0.5,
  walkRiseMeters: 0.02,
  /** A cabeça vira para a pessoa até 50 graus, a menos de 5 m. */
  look: { meters: 5, radians: 0.87 },
  /** O aceno: braço direito a -150 graus, balançando 15. No máximo um a cada 30 s na praça. */
  wave: {
    armRadians: -2.62,
    swayRadians: 0.26,
    splayRadians: 0.6,
    hertz: 2,
    seconds: 2.5,
    meters: 9,
    everySeconds: 30,
  },
  /** A comemoração: braços para cima e pulinhos. */
  cheer: {
    armRadians: -3.14,
    splayRadians: 0.55,
    hopMeters: 0.22,
    hopHertz: 2.4,
    seconds: 3,
    meters: 40,
  },
  /** Quem chega vem andando desde o canto da rua. */
  arrival: { cornerX: 21, cornerZ: 21, metersPerSecond: 1.6 },
  /** Sentado: pernas a -85 graus e o corpo mais baixo. */
  sitLegRadians: -1.48,
  sitDropMeters: 0.32,
  sitters: ['jorge', 'cida'] as readonly string[],
  /** Caramelo anda atrás do Léo a esta distância depois de achado. */
  dogFollowMeters: 1.1,
  /** O gato dorme no canto; aparece depois do primeiro conserto. */
  catSpot: { x: -15.5, z: 9.5, rotationY: 2.2 },
  /** O sinal amarelo sobre quem tem um pedido para a pessoa. */
  marker: {
    heightMeters: 2.2,
    sizeMeters: 0.16,
    bobMeters: 0.08,
    bobHertz: 1.2,
    spinRadiansPerSecond: 2,
    color: 0xffc629,
  },
} as const;

/** A multidão desenhada por instâncias: lugares por modelo e os três tons de roupa. */
export const CROWD = {
  seats: 8,
  tones: [0xffffff, 0xdce6ff, 0xffe8d2],
} as const;

/** Quem vem usar o que foi consertado: `repair` é o índice em `REPAIRS`, a posição é em torno dele. */
export const COMPANY = [
  { repair: 0, model: 'grandma', dx: -0.55, dz: 0.05, facing: 0, sit: true },
  { repair: 1, model: 'man', dx: -0.85, dz: 0, facing: Math.PI / 2, sit: true },
  { repair: 1, model: 'grandma', dx: 0.85, dz: 0, facing: -Math.PI / 2, sit: true },
  { repair: 5, model: 'man', dx: -0.8, dz: -0.2, facing: Math.PI, sit: false },
  { repair: 5, model: 'kid', dx: 0.5, dz: -0.1, facing: Math.PI, sit: false },
] as const;
