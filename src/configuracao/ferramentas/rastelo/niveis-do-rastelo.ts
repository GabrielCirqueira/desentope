// O que muda no uso do rastelo nos níveis 5, 10, 15 e 20.

import type { PorNivel } from '#configuracao/ferramentas/comum/marcos-de-nivel';
import type { IdDoMaterial } from '#configuracao/lixo/resistencia';

export const NIVEIS_DO_RASTELO = {
  /** A partir daqui também varre estes soltos. */
  misturaEm: 5,
  mistura: ['bottles', 'bags'] as readonly IdDoMaterial[],
  /** Folha solta neste raio vem sozinha, em redemoinho. */
  puxadaEmMetros: [
    [10, 1.6],
    [15, 3],
  ] as PorNivel,
  puxadaEmMetrosPorSegundo: 4.5,
  /** O quanto ela gira em volta do rastelo enquanto chega, em relação ao que anda para ele. */
  parteDoRedemoinho: 1.4,
  /** Ao soltar, o monte mirado inteiro vem. */
  inteiroEm: 20,
} as const;
