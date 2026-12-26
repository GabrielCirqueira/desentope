// Os moradores (lote 9, tópico 162): quem são, quando chegam e por onde andam.
import type { ModelName } from '#configuracao/cena/modelos';

export type ResidentId = 'cida' | 'jorge' | 'manoel' | 'leo';

export interface ResidentRules {
  id: ResidentId;
  model: ModelName;
  nameKey: string;
  /** Duas paradas na calçada, entre as quais ele anda devagar. */
  stops: readonly [readonly [number, number], readonly [number, number]];
}

export const RESIDENTS: readonly ResidentRules[] = [
  {
    id: 'cida',
    model: 'grandma',
    nameKey: 'resident.cida',
    stops: [
      [-8, 17],
      [-14, 17],
    ],
  },
  {
    id: 'jorge',
    model: 'man',
    nameKey: 'resident.jorge',
    stops: [
      [20.5, 10],
      [20.5, 0],
    ],
  },
  {
    id: 'manoel',
    model: 'baker',
    nameKey: 'resident.manoel',
    stops: [
      [-2.5, 26.5],
      [2.5, 26.5],
    ],
  },
  {
    id: 'leo',
    model: 'kid',
    nameKey: 'resident.leo',
    stops: [
      [-20.5, 12],
      [-20.5, 2],
    ],
  },
];

export const RESIDENT = {
  /** Cida chega no minuto 4. */
  cidaArrivalSeconds: 240,
  walkMetersPerSecond: 0.9,
  /** Fica parado em cada ponta antes de ir à outra. */
  pauseSeconds: 25,
} as const;

/** Na feira cada um anda por um corredor entre as barracas (lote 10, tópico 190). */
export const MARKET_STOPS: Record<ResidentId, ResidentRules['stops']> = {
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
export const PARK_STOPS: Record<ResidentId, ResidentRules['stops']> = {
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
export const STOPS_BY_REGION = { market: MARKET_STOPS, park: PARK_STOPS } as const;

/** No final (tópico 196) todos se juntam na praça, em volta da fonte: deslocamentos em metros. */
export const GATHER_OFFSETS: Record<ResidentId, readonly [number, number]> = {
  manoel: [-2.4, -1.2],
  jorge: [2.4, -1.2],
  cida: [-1.2, 2.4],
  leo: [1.2, 2.4],
};

/** Quem vem passear quando as lojas reabrem (tópico 170): um a mais a cada duas lojas, até 8. */
export const PASSERS: readonly {
  model: ModelName;
  shops: number;
  stops: ResidentRules['stops'];
}[] = [
  {
    model: 'man',
    shops: 2,
    stops: [
      [-18, 17],
      [-4, 15],
    ],
  },
  {
    model: 'grandma',
    shops: 4,
    stops: [
      [6, 17],
      [18, 16],
    ],
  },
  {
    model: 'kid',
    shops: 6,
    stops: [
      [-8, -22],
      [8, -22],
    ],
  },
  {
    model: 'baker',
    shops: 8,
    stops: [
      [20, -6],
      [20, -16],
    ],
  },
];

/** A festa das 8 lojas: todos em roda na fonte consertada, e a faixa na tela. */
export const PARTY = {
  gatherSeconds: 40,
  bannerSeconds: 10,
  radiusMeters: 3.1,
  /** A linha do conserto da fonte em `REPAIRS`. */
  fountainRepair: 7,
} as const;
