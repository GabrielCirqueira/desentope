// Câmera e mão de quem anda (tópico 69). Tudo vale a 100% no balanço padrão da opção; em 0 nada se mexe.
export const BODY_FEEL = {
  bob: {
    /** Balanço vertical, em metros, andando e correndo. */
    walkMeters: 0.028,
    runMeters: 0.05,
    /** Quanto a pessoa anda por ciclo completo (dois passos): o balanço segue o passo. */
    walkStrideMeters: 1.5,
    runStrideMeters: 2.1,
    /** O lado balança metade do vertical. */
    sideShare: 0.5,
  },
  /** Cair: a câmera afunda em proporção à velocidade do pouso e volta. */
  landing: {
    dipPerMetersPerSecond: 0.012,
    maxDipMeters: 0.12,
    minFallSpeedMetersPerSecond: 3,
    recoverSeconds: 0.18,
  },
  /** Inclina ao andar de lado. */
  strafeRollDegrees: 0.6,
  rollSeconds: 0.12,
  hand: {
    /** A mão fica para trás do olhar: quanto por radiano de giro, e quanto leva para voltar. */
    lagMetersPerRadian: 0.35,
    maxLagMeters: 0.08,
    lagSeconds: 0.1,
    bobMeters: 0.012,
    /** Correndo, recolhe (chega para trás e para baixo); no ar, abre para o lado. */
    runPullBackMeters: 0.05,
    runDropMeters: 0.03,
    airOpenMeters: 0.04,
    airLiftMeters: 0.02,
    blendSeconds: 0.12,
  },
} as const;
