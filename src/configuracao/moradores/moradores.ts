// Os moradores (lote 9, tópico 162): quem são, quando chegam e por onde andam.
import type { NomeDoModelo } from '#configuracao/cena/modelos';

export type IdDoMorador = 'cida' | 'jorge' | 'manoel' | 'leo';

export interface RegrasDoMorador {
  id: IdDoMorador;
  model: NomeDoModelo;
  chaveDoNome: string;
  /** Duas paradas na calçada, entre as quais ele anda devagar. */
  paradas: readonly [readonly [number, number], readonly [number, number]];
}

export const MORADORES: readonly RegrasDoMorador[] = [
  {
    id: 'cida',
    model: 'grandma',
    chaveDoNome: 'resident.cida',
    paradas: [
      [-8, 17],
      [-14, 17],
    ],
  },
  {
    id: 'jorge',
    model: 'man',
    chaveDoNome: 'resident.jorge',
    paradas: [
      [20.5, 10],
      [20.5, 0],
    ],
  },
  {
    id: 'manoel',
    model: 'baker',
    chaveDoNome: 'resident.manoel',
    paradas: [
      [-2.5, 26.5],
      [2.5, 26.5],
    ],
  },
  {
    id: 'leo',
    model: 'kid',
    chaveDoNome: 'resident.leo',
    paradas: [
      [-20.5, 12],
      [-20.5, 2],
    ],
  },
];

export const MORADOR = {
  /** Cida chega no minuto 4. */
  chegadaDaCidaEmSegundos: 240,
  caminhadaEmMetrosPorSegundo: 0.9,
  /** Fica parado em cada ponta antes de ir à outra. */
  pausaEmSegundos: 25,
} as const;

/** Na feira cada um anda por um corredor entre as barracas (lote 10, tópico 190). */
export const PARADAS_DA_FEIRA: Record<IdDoMorador, RegrasDoMorador['paradas']> = {
  manoel: [
    [-8, -4],
    [8, -4],
  ],
  jorge: [
    [-14, -4],
    [-4, -4],
  ],
  cida: [
    [10, 8],
    [-10, 8],
  ],
  leo: [
    [14, -4],
    [4, -4],
  ],
};

/** No parque eles andam pelos caminhos de pedra entre o coreto e as mesas (tópico 194). */
export const PARADAS_DO_PARQUE: Record<IdDoMorador, RegrasDoMorador['paradas']> = {
  manoel: [
    [-6, 6],
    [6, 6],
  ],
  jorge: [
    [-10, -3],
    [-10, 5],
  ],
  cida: [
    [8, 6],
    [8, -2],
  ],
  leo: [
    [-14, 0],
    [14, 0],
  ],
};

/** Os moradores de uma região de fora, pelas paradas dela. */
export const PARADAS_POR_REGIAO = { market: PARADAS_DA_FEIRA, park: PARADAS_DO_PARQUE } as const;

/** No final (tópico 196) todos se juntam na praça, em volta da fonte: deslocamentos em metros. */
export const DESVIOS_DO_JUNTAR: Record<IdDoMorador, readonly [number, number]> = {
  manoel: [-2.4, -1.2],
  jorge: [2.4, -1.2],
  cida: [-1.2, 2.4],
  leo: [1.2, 2.4],
};

/** Quem vem passear quando as lojas reabrem (tópico 170): um a mais a cada duas lojas, até 8. */
export const PASSANTES: readonly {
  model: NomeDoModelo;
  lojas: number;
  paradas: RegrasDoMorador['paradas'];
}[] = [
  {
    model: 'man',
    lojas: 2,
    paradas: [
      [-18, 17],
      [-4, 15],
    ],
  },
  {
    model: 'grandma',
    lojas: 4,
    paradas: [
      [6, 17],
      [18, 16],
    ],
  },
  {
    model: 'kid',
    lojas: 6,
    paradas: [
      [-8, -22],
      [8, -22],
    ],
  },
  {
    model: 'baker',
    lojas: 8,
    paradas: [
      [20, -6],
      [20, -16],
    ],
  },
];

/** A festa das 8 lojas: todos em roda na fonte consertada, e a faixa na tela. */
export const FESTA = {
  segundosParaJuntar: 40,
  faixaEmSegundos: 10,
  raioEmMetros: 3.1,
  /** A linha do conserto da fonte em `REPAIRS`. */
  consertoDaFonte: 7,
} as const;
