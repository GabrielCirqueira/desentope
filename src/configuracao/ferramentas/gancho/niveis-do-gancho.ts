// O que muda no uso do gancho nos níveis 5, 10, 15 e 20.

import type { PorNivel } from '#configuracao/ferramentas/comum/marcos-de-nivel';

export const NIVEIS_DO_GANCHO = {
  /** Quantas peças prende. */
  pecas: [
    [1, 1],
    [5, 2],
    [15, 4],
  ] as PorNivel,
  /** Preso num objeto grande, recuar por este tempo o arranca de uma vez. */
  arranqueEm: 10,
  arranqueEmSegundos: 0.35,
  /** Prende um segundo objeto grande a até este tanto do primeiro. */
  parEm: 20,
  parEmMetros: 5,
} as const;
