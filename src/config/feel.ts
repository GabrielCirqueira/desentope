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
  shake: { radians: 0.008, seconds: 0.14, wavesPerSecond: 34 },
};

import.meta.hot?.accept((next) => {
  if (next) Object.assign(FEEL, next.FEEL);
});
