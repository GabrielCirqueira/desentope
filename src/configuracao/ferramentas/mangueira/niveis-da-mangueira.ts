// O que muda no uso da mangueira nos níveis 5, 10, 15 e 20.

import type { PorNivel } from '#configuracao/ferramentas/comum/marcos-de-nivel';
import { FERRAMENTAS_DO_CHAO } from '#configuracao/lodo/escovoes';

export const NIVEIS_DA_MANGUEIRA = {
  /** A partir daqui o jato se vê aberto em leque. */
  lequeEm: 5,
  /** A largura do risco no lodo. */
  linhaEmMetros: [
    [1, 0.4],
    [5, 1],
    // No 20, a largura do Escovão nível 5.
    [20, FERRAMENTAS_DO_CHAO[4]?.larguraEmMetros ?? 1],
  ] as PorNivel,
  /** O que está a até este tanto de onde a água bate também se molha. */
  respingoEmMetros: [
    [1, 0.7],
    [5, 1.1],
    [10, 2.4],
  ] as PorNivel,
  /** A partir daqui, os montes em volta são lavados junto. */
  emVoltaEm: 10,
  /** Lavando um monte, o lodo em volta dele sai junto, nesta largura. */
  chaoEm: 15,
  chaoEmMetros: 2.6,
} as const;
