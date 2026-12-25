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
  arrival: {
    cornerX: 21,
    cornerZ: 21,
    metersPerSecond: 1.6,
    runMetersPerSecond: 5,
    /** A regra mudou o lugar de repente mais que isto: a pessoa vai andando. */
    jumpMeters: 1.5,
  },
  /** Quem corre mexe as pernas tantas vezes mais depressa. */
  runSwingFaster: 1.8,
  /** Sentado: pernas a -85 graus e o corpo mais baixo. */
  sitLegRadians: -1.48,
  sitDropMeters: 0.32,
  /** O sinal sobre quem tem um pedido sobe e desce. */
  marker: { bobMeters: 0.08, bobHertz: 1.2 },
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

/** O cachorro e o gato na tela (F18). */
export const PETS_VIEW = {
  stepHertz: 2.6,
  /** O osso atravessado na boca, no sistema do cachorro, em metros. */
  boneAt: [0, 0.56, 0.67],
  stepRadians: 0.6,
  wagHertz: 1.2,
  wagFastHertz: 5,
  wagRadians: 0.7,
  sit: { tiltRadians: 0.55, backRadians: -0.9, liftMeters: -0.04 },
  sleep: { dropMeters: 0.19, legRadians: 1.45, headRadians: 0.55 },
  /** Apontando, o focinho sobe. */
  pointHeadRadians: -0.35,
  heart: { color: 0xe8384f, sizeMeters: 0.07, heightMeters: 1.05, bobMeters: 0.06, beatHertz: 1.4 },
} as const;
