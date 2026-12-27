// O que muda no uso do machado nos níveis 5, 10, 15 e 20.

import type { PorNivel } from '#configuracao/ferramentas/comum/marcos-de-nivel';

export const NIVEIS_DO_MACHADO = {
  /** Cada nível rende isto vezes o anterior. */
  crescimentoPorNivel: 1.16,
  /** Cada golpe derruba no mínimo esta parte do monte de madeira. */
  parteDoMonte: [
    [15, 0.49],
    [16, 0.57],
    [17, 0.66],
    [18, 0.76],
    [19, 0.88],
    [20, 1],
  ] as PorNivel,
} as const;
