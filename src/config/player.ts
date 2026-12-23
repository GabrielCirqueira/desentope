export const PLAYER = {
  /** Folga entre o centro da pessoa e uma borda ou obstáculo. */
  radiusMeters: 0.3,
  maxPitchRadians: (85 * Math.PI) / 180,
  radiansPerMousePoint: 0.0022,
  /** Sem Botas. As Botas multiplicam as duas velocidades. */
  walkMetersPerSecond: 3.4,
  runMetersPerSecond: 5.4,
  /** Com a água acima disto sobre o chão, a pessoa anda mais devagar. */
  slowWaterDepthMeters: 0.2,
  waterSpeedFactor: 0.8,
  /** Maior degrau que se sobe andando. Desnível maior só por escada ou rampa. */
  maxStepUpMeters: 0.25,
  /** Maior queda que se desce andando: pular da calçada para a praça. */
  maxDropMeters: 0.7,
  /** A câmera leva isto para acompanhar uma queda. */
  dropSeconds: 0.2,
  /** Quanto o campo de visão abre ao correr, e quanto leva para abrir. */
  runFovDegrees: 4,
  runFovSeconds: 0.25,
} as const;

/** Na calçada, de frente para a caçamba, a uns 5 m dela. */
export const PLAYER_START = { x: 0, y: 0.6, z: 19.2, yaw: 0 } as const;
