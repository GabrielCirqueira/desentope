export const WORLD = {
  initialWaterMeters: 4,
  waterDropMetersPerLayer: 0.5,
  /** O desenho persegue a altura das regras sem passar desta velocidade. */
  waterMaxDropMetersPerSecond: 0.25,
  /** A água da praça vai de `PLAZA_BASE.waterMeters` até aqui, quando as 8 áreas estão limpas. */
  plazaFinalWaterMeters: 0.05,
  waterColor: 0x3c5a50,
  waterOpacity: 0.92,
} as const;
