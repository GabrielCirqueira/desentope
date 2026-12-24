export const PLAYER = {
  /** Folga entre o centro da pessoa e uma borda ou obstáculo. */
  radiusMeters: 0.3,
  maxPitchRadians: (85 * Math.PI) / 180,
  radiansPerMousePoint: 0.0022,
  /** Sem Botas. As Botas multiplicam as velocidades. */
  walkMetersPerSecond: 4.2,
  runMetersPerSecond: 6.8,
  crouchMetersPerSecond: 2.2,
  /** Nem com todas as Botas se passa disto. */
  maxMetersPerSecond: 9,
  /** Tempo para chegar a 90% da velocidade pedida: a pessoa responde na hora e para logo. */
  speedUpSeconds: 0.18,
  slowDownSeconds: 0.18,
  /** No ar o controle é menor. */
  airControl: 0.5,
  /** Com a água acima disto sobre o chão, a pessoa anda mais devagar. */
  slowWaterDepthMeters: 0.2,
  waterSpeedFactor: 0.92,
  /** Pulo: altura e gravidade. A velocidade de saída vem das duas. */
  jumpHeightMeters: 0.93,
  gravityMetersPerSecond2: 17,
  /** Ainda dá para pular logo depois de sair da borda. */
  coyoteSeconds: 0.12,
  /** Pulo apertado um pouco antes de cair vale ao pousar. */
  jumpBufferSeconds: 0.13,
  /** Degrau que se sobe andando, sem escada: a calçada tem 0,6 m. */
  maxStepUpMeters: 0.75,
  /** Diferença de altura a partir da qual a pessoa deixa de estar no chão. */
  groundToleranceMeters: 0.1,
  /** Deslizar: agachar correndo. Perde força até o fim. */
  slideMetersPerSecond: 8.6,
  slideSeconds: 0.65,
  slideEndFactor: 0.43,
  /** Só desliza se vier mais rápido que isto, em relação ao andar. */
  slideMinSpeedFactor: 1.15,
  /** Quanto os olhos descem ao agachar e quanto leva. */
  crouchEyeDropMeters: 0.55,
  crouchEyeSeconds: 0.12,
  /** Deslizando por cima de soltos, cata os que estiverem a esta distância. */
  slidePickMeters: 1.1,
  /** Os soltos só são verificados para a placa e a conferência do posicionamento (sim/placement). */
  reachStepUpMeters: 0.25,
  reachDropMeters: 0.7,
  /** A câmera leva isto para acompanhar uma queda. */
  dropSeconds: 0.2,
  /** Quanto o campo de visão abre ao correr, e quanto leva para abrir. */
  runFovDegrees: 8,
  runFovSeconds: 0.15,
} as const;

/** Na calçada, de frente para a caçamba, a uns 5 m dela. */
/** Na beira da área das Folhas, de frente para o centro, com a caçamba um pouco à direita. */
export const PLAYER_START = { x: -2.5, y: 0.6, z: 17.5, yaw: 0.45 } as const;
