/** O monte de folhas que o rastelo arrasta (F02). */
export const RAKE_VIEW = {
  leafModel: 'leaf-wide',
  /** Do nível 5 em diante, a garrafa e o papel soltos aparecem no meio das folhas. */
  bottleModel: 'bottle',
  /** Do 10 em diante, um funil de folhas gira em cima dos dentes. */
  whirl: {
    fromLevel: 10,
    heightMeters: 0.55,
    footMeters: 0.12,
    topMeters: 0.42,
    turnsPerSecond: 0.9,
    riseSeconds: 1.4,
  },
  heapModel: 'leaves-small',
  /** Folhas soltas desenhadas, no máximo, todas numa malha só. */
  maxLeaves: 24,
  /** Onde os dentes aparecem na tela, de -1 a 1: o monte fica no chão embaixo desse ponto. */
  screenPoint: [0.17, -0.5],
  /** Olhando para o horizonte, o monte não passa desta distância. */
  maxMeters: 2.2,
  /** O monte segue o rastelo com este atraso. */
  lagSeconds: 0.1,
  /** Tamanho do volume com o rastelo cheio, em relação ao modelo. */
  heapScale: 0.85,
  heapGrowSeconds: 0.12,
  leafScale: 0.62,
  /** As folhas se espalham em volta e por cima do volume, com ele cheio. */
  spreadMeters: 0.42,
  stackMeters: 0.24,
  liftMeters: 0.03,
  /** Soltou: rodopiam para a mochila neste tempo; a última sai um pouco depois da primeira. */
  flightSeconds: 0.5,
  flightStaggerShare: 0.35,
  flightArcMeters: 0.55,
  swirlMeters: 0.35,
  swirlTurns: 1.5,
  spinRadians: 9,
  endScale: 0.25,
  goldenAngleRadians: 2.4,
} as const;
