// A cena do fim: arrancar o tampão, a água girar e a praça secar.
export const FINALE = {
  /** Quanto tempo segurando para o tampão soltar. */
  holdSeconds: 5,
  /** Soltando, quanto do progresso volta por segundo segurado perdido. */
  releaseRate: 0.5,
  drainSeconds: 15,
  skipAfterSeconds: 3,
  /** Água que sobra para a cena depois da última peça. */
  waterReserveMeters: 0.25,
} as const;

export const FINALE_VIEW = {
  crackStages: 3,
  trembleMeters: 0.04,
  /** Quanto cada pedaço se afasta a cada estágio de rachadura. */
  splitMeters: 0.07,
  splitRadians: 0.12,
  burstSeconds: 1.6,
  burstOutMeters: 4.5,
  burstUpMeters: 3.5,
  burstSpinRadians: 6,
  camera: {
    position: [0, 15, 19],
    target: [0, 0.5, 0],
    riseSeconds: 2.5,
    returnSeconds: 1.5,
  },
  whirlpool: { radiusMeters: 9, depthMeters: 0.2, fadeSeconds: 2, segments: 72 },
} as const;
