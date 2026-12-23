export const WORLD = {
  plazaSizeMeters: 36,
  sidewalkHeightMeters: 4.5,
  initialWaterMeters: 4,
  waterDropMetersPerLayer: 0.5,
  dumpsterDistanceMeters: 18,
  clogDiameterMeters: 8,
  clogHeightMeters: 4,
  /** Comprimento horizontal da rampa, da plataforma até a calçada. */
  rampRunMeters: 11.1,
  /** Altura do tabuado sobre a base da plataforma. */
  platformDeckMeters: 0.24,
  platformMinHeightMeters: 0.36,
  /** O desenho persegue a altura das regras sem passar desta velocidade. */
  waterMaxDropMetersPerSecond: 0.25,
  platformSwayMeters: 0.015,
  platformSwayRadiansPerSecond: 1.3,
  waterColor: 0x3c5a50,
  waterOpacity: 0.92,
} as const;
