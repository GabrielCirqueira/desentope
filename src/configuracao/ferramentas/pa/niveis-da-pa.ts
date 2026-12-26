// O que muda no uso da pá nos níveis 5, 10, 15 e 20.

import type { PorNivel } from '#configuracao/ferramentas/comum/marcos-de-nivel';

export const NIVEIS_DA_PA = {
  /** A faixa clara cresce este tanto para cada lado. */
  maisLargoFaixa: [
    [1, 0],
    [5, 0.07],
  ] as PorNivel,
  /** Cheia, derruba no mínimo esta parte do monte. */
  parteDoMonte: [
    [10, 0.25],
    [20, 0.5],
  ] as PorNivel,
  /** Cheia na faixa certa, vai direto para a caçamba que estiver na mira. */
  arremessoEm: 15,
  arremessoEmMetros: 8,
  arremessoEmGraus: 15,
} as const;
