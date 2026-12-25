// Como se anda em cada brinquedo do parque (F34, tópico 193). Posições nas medidas do modelo:
// x de lado, y do chão para cima, z para a frente.
export const TOY_MOTION = {
  swing: {
    id: 'swing-1',
    radians: 0.436,
    periodSeconds: 2.4,
    /** A barra de cima, o comprimento da corda e os olhos acima do assento. */
    pivotMeters: 2.3,
    ropeMeters: 1.7,
    eyeMeters: 0.65,
    seatX: -0.6,
  },
  seesaw: {
    id: 'seesaw-1',
    /** Sobe e desce 0,5 m: uma ida a cada 1,2 s. */
    swingMeters: 0.25,
    periodSeconds: 2.4,
    eyeMeters: 1.5,
    seatX: 1.25,
    /** O Léo vem para a outra ponta se o coreto estiver a esta distância. */
    partnerMeters: 15,
    partnerSeatMeters: 0.25,
  },
  slide: {
    id: 'slide-1',
    climbSeconds: 1,
    downSeconds: 1.2,
    /** Os olhos ao subir a escada, no alto e na ponta da rampa: [z, y]. */
    ladder: [-2, 1.6],
    ladderTop: [-1.7, 2.9],
    top: [-0.6, 2.85],
    end: [1.7, 1.35],
    /** Onde a pessoa sai e com que embalo. */
    exitMeters: 2.4,
    exitMetersPerSecond: 3.5,
  },
  /** Quanto a vista inclina junto com o balanço. */
  pitchShare: 0.3,
  seesawPitchRadians: -0.18,
  /** Subindo se olha a escada; descendo, a rampa. */
  slidePitchRadians: { climb: -0.45, down: -0.65 },
} as const;
