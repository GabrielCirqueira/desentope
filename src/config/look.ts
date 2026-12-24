// O visual do céu e da luz. As cores que mudam com a partida ficam em weather.ts.
export const LOOK = {
  /** Raio da cúpula do céu: o desenho a põe no fundo, então o tamanho não importa. */
  skyDomeRadiusMeters: 10,
  skyDomeSegments: { width: 48, height: 24 },
  cloudColor: 0xffffff,
  cloudShadeColor: 0xa9b9d2,
  /** Velocidade com que as nuvens andam. */
  cloudDriftPerSecond: 0.004,
  /** Luz que o céu dá aos materiais com reflexo (a partir do tópico 64). */
  environmentIntensity: 0.62,
  /** Chão do ambiente, para o reflexo de baixo não ficar preto. */
  environmentGroundColor: 0xa99c86,
  environmentGroundRadiusMeters: 9,
  environmentGroundYMeters: -0.6,
  environmentBlurSigma: 0.02,
  toneMappingExposure: 0.9,
  shadow: {
    halfMeters: 40,
    nearMeters: 1,
    farMeters: 190,
    bias: -0.0009,
    normalBias: 0.06,
    radius: 2.2,
  },
} as const;
