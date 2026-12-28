// O que muda no uso do machado a partir do nível 8.

import type { PorNivel } from '#configuracao/ferramentas/comum/marcos-de-nivel';

export const NIVEIS_DO_MACHADO = {
  /** Cada nível rende isto vezes o anterior. */
  crescimentoPorNivel: 1.16,
  /** Cada golpe derruba no mínimo esta parte do monte de madeira. */
  parteDoMonte: [
    [8, 0.5],
    [9, 0.553],
    [10, 0.61],
    [11, 0.674],
    [12, 0.744],
    [13, 0.821],
    [14, 0.907],
    [15, 1],
  ] as PorNivel,
} as const;
