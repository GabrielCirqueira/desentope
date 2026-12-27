// O que cada nível da marreta soma e o que muda no golpe dela.

import type { PorNivel } from '#configuracao/ferramentas/comum/marcos-de-nivel';

export const NIVEIS_DA_MARRETA = {
  /** Cada nível rende isto vezes o anterior: a compra cara se sente no primeiro golpe. */
  crescimentoPorNivel: 1.26,
  /** O chão racha em volta da batida. */
  racharChaoEm: 3,
  /** O monte vizinho mais próximo, neste raio, também solta peças. */
  abaloEm: 5,
  abaloEmMetros: 4,
  pecasDoAbalo: [
    [5, 1],
    [7, 2],
    [9, 3],
  ] as PorNivel,
  /** Uma onda de poeira corre em volta. */
  ondaEm: 7,
  /** Um monte com até tantas peças cai em um golpe. */
  monteCaiEm: 9,
  pecasDoMonteQueCai: 60,
  /** O golpe abre uma rachadura em linha, para a frente. */
  rachaduraEm: 20,
  rachaduraEmMetros: 4,
  meiaRachaduraEmMetros: 0.5,
} as const;
