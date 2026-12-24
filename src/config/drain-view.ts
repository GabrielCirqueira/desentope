// O ralo liberado, o ralo abrindo e a água baixando (tópico 107).
export const DRAIN_VIEW = {
  /** A água da praça desce um degrau por ralo aberto, à vista, neste tempo. */
  stepMeters: 0.05,
  dropSeconds: 6,
  /** Diferença maior que isto é partida trocada: a água vai direto. */
  snapMeters: 0.08,
  beacon: {
    color: 0x6fe8ff,
    ringInnerMeters: 0.75,
    ringOuterMeters: 1,
    beamRadiusMeters: 0.3,
    beamHeightMeters: 3,
    /** Acima da água, para as ondas não passarem por cima. */
    liftMeters: 0.06,
    pulsesPerSecond: 0.9,
    opacity: 0.55,
    pulseOpacity: 0.3,
    /** Daqui para dentro se ouve a água presa. */
    hearMeters: 12,
  },
  grate: {
    turnSeconds: 1,
    turnRadians: Math.PI / 2,
    /** Depois de girar, sobe e encolhe até sumir. */
    leaveSeconds: 0.8,
    leaveHeightMeters: 0.9,
  },
  whirl: {
    seconds: 4,
    pieces: 70,
    radiusMeters: 2.4,
    turnsPerSecond: 0.8,
    sizeMeters: 0.08,
    foamColor: 0xf4fbff,
    leafColors: [0xb5802c, 0x6f8f2e, 0x8a5a22],
    /** Uma peça em cada tantas é folha; o resto é espuma. */
    leafEvery: 3,
  },
} as const;
