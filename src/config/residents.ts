// Os moradores (lote 9, tópico 162): quem são, quando chegam e por onde andam.
import type { ModelName } from './models';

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
