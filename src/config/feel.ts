// Tempos, forças e quantidades dos efeitos da puxada. Em desenvolvimento, salvar
// este arquivo muda o jogo na hora, sem recarregar.
export const FEEL = {
  particles: {
    pool: 240,
    perPull: 10,
    perHit: 4,
    sizeMeters: 0.07,
    speedMetersPerSecond: 2.2,
    gravityMetersPerSecond: 7,
    lifeSeconds: 0.5,
  },
  flying: {
    /** Tamanho da peça em voo, por camada (as folhas e garrafas são pequenas demais ao natural). */
    scaleByLayer: { leaves: 1.8, bags: 1.1, bottles: 1.3, concrete: 1.2 } as Record<string, number>,
    perModel: 8,
    maxPerPull: 6,
    startScale: 0.8,
    endScale: 0.12,
    scatterMeters: 0.5,
    /** Onde a mochila fica, em relação aos olhos: direita, cima, frente negativa. */
    backpackOffset: [0.5, -1, -0.6],
  },
  /** O monte que está sendo puxado balança, murcha aos poucos e, na última peça, estoura. */
  pile: {
    /** Tempo para a altura alcançar o que falta: o monte abaixa aos poucos, sem degrau. */
    smoothSeconds: 0.2,
    /** Quanto o monte se inclina na direção da puxada, no ponto mais forte do balanço. */
    swayRadians: 0.05,
    swayDecaySeconds: 0.25,
    swayWavesPerSecond: 7,
    /** Nas últimas peças o balanço cresce. */
    lastPieces: 5,
    lastSwayFactor: 2.5,
    /** O estouro da última peça, em partículas, e quanto o chão treme. */
    burstParticles: 36,
  },
  /** Ralo que abre: um jato de água de onde estava o entupimento. */
  drain: { burstParticles: 34, burstHeightMeters: 0.15 },
  /** Lavar: espuma da vassoura e o brilho de quando a sujeira acaba. */
  wash: {
    foamParticles: 6,
    foam: {
      color: 0xf4fbff,
      shape: [0.7, 0.7, 0.7] as const,
      gravityScale: 0.8,
      tumbleRadiansPerSecond: 0,
    },
    shineParticles: 16,
    shine: {
      color: 0xfff6c8,
      shape: [0.5, 0.5, 0.5] as const,
      gravityScale: -0.2,
      tumbleRadiansPerSecond: 3,
    },
    /** Altura da faísca, acima do chão da sujeira. */
    shineHeightMeters: 0.4,
  },
  /** Objeto grande: três estágios (treme, inclina, solta) e o voo até o caminhão. */
  big: {
    /** Quanto ele treme em cada terço do progresso, em metros. */
    trembleMeters: [0.015, 0.035, 0.05],
    trembleWavesPerSecond: 26,
    /** Quanto ele se inclina para quem puxa, em cada terço. */
    tiltRadians: [0, 0.07, 0.16],
    flightSeconds: 1.2,
    /** Altura do arco, acima da reta entre o ponto de saída e o caminhão. */
    arcMeters: 3,
    /** Onde ele pousa, acima da origem do caminhão. */
    landHeightMeters: 1.6,
    landParticles: 30,
  },
  shake: { radians: 0.008, seconds: 0.14, wavesPerSecond: 34 },
};

import.meta.hot?.accept((next) => {
  if (next) Object.assign(FEEL, next.FEEL);
});
