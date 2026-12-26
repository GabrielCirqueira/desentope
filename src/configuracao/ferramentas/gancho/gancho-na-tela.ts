/** O gancho lançado (F03): a garra que voa, a corda e o que vem rolando. */
export const HOOK_VIEW = {
  /** Abaixo desta altura do modelo é a garra; acima, o cabo que fica na mão. */
  clawTopMeters: 0.42,
  clawScale: 1.25,
  /** Presas várias peças, as garras ficam lado a lado, a esta distância. */
  maxClaws: 4,
  clawGapMeters: 0.22,
  /** De onde a corda sai, em relação aos olhos: a ponta do cabo como aparece na tela. */
  rodTip: [0.4, -0.22, -1],
  /** A corda: uma linha de 12 pontos. */
  ropePoints: 12,
  ropeSides: 5,
  ropeRadiusMeters: 0.009,
  ropeColor: 0xc9a15e,
  /** Frouxa, ela cai e ondula este tanto no meio. */
  slackSagMeters: 0.38,
  slackWaveMeters: 0.12,
  waves: 2,
  waveRadiansPerSecond: 11,
  /** Esticada, só treme. */
  tremorMeters: 0.012,
  tremorRadiansPerSecond: 95,
  /** Parada, a corda puxa pouco: sobra este tanto da folga. */
  standingSlack: 0.45,
  slackSeconds: 0.12,
  /** Prende na face de cá do alvo: esta parte do raio dele. */
  surfaceShare: 0.7,
  /** Pneu e metal rolam do monte até a pessoa. */
  roll: {
    seconds: 0.6,
    staggerSeconds: 0.09,
    perModel: 8,
    maxPerPull: 4,
    /** Em relação ao tamanho natural, e no fim, ao entrar na mochila. */
    scale: 1,
    endScale: 0.3,
    shrinkFrom: 0.85,
    hopMeters: 0.12,
    hops: 3,
    spreadMeters: 0.5,
  },
} as const;
