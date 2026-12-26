// O que muda no uso do machado nos níveis 5, 10, 15 e 20.

import type { PorNivel } from '#configuracao/ferramentas/comum/marcos-de-nivel';

export const NIVEIS_DO_MACHADO = {
  /** Cada golpe derruba no mínimo esta parte do monte de madeira. */
  parteDoMonte: [
    [15, 0.5],
    [20, 1],
  ] as PorNivel,
} as const;
