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
    perModel: 8,
    maxPerPull: 6,
    seconds: 0.35,
    arcMeters: 0.9,
    stretch: 0.5,
    startScale: 0.8,
    endScale: 0.12,
    scatterMeters: 0.5,
    /** Onde a mochila fica, em relação aos olhos: direita, cima, frente negativa. */
    backpackOffset: [0.5, -1, -0.6],
  },
  shake: { radians: 0.008, seconds: 0.14, wavesPerSecond: 34 },
  tool: { seconds: 0.2, reachMeters: 0.14, dipMeters: 0.04 },
  layerColors: { leaves: 0x9a8a2f, bags: 0x5b83b5, other: 0x8a7a66 },
};

import.meta.hot?.accept((next) => {
  if (next) Object.assign(FEEL, next.FEEL);
});
