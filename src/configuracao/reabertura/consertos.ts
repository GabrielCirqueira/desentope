// Os 8 consertos da praça (lote 9, tópico 162): um por área, na ordem das áreas.
import type { ModelName } from '#configuracao/cena/modelos';

export interface RepairRules {
  /** Peça quebrada e peça inteira, como no registro de modelos. */
  broken: ModelName;
  whole: ModelName;
  /** O que a pessoa vê no texto (chave de `locales`). */
  nameKey: string;
  x: number;
  z: number;
  rotationY: number;
  priceDollars: number;
  /** Montar uma peça nova em vez de consertar uma quebrada (as barracas da feira). */
  assemble?: boolean;
  /** Plantar (árvore, canteiro): muda o texto e a marca no chão. */
  plant?: boolean;
  /** O `id` do lugar no mapa, quando a peça nasce de um (tópico 183). */
  slotId?: string;
}

export const REPAIRS: readonly RepairRules[] = [
  {
    broken: 'bench-broken',
    whole: 'bench',
    nameKey: 'repair.bench',
    x: 3.8,
    z: 11.2,
    rotationY: 0,
    priceDollars: 15,
  },
  {
    broken: 'cafe-table-broken',
    whole: 'cafe-table',
    nameKey: 'repair.cafeTable',
    x: -15.5,
    z: 11.5,
    rotationY: 0,
    priceDollars: 50,
  },
  {
    broken: 'popcorn-cart-broken',
    whole: 'popcorn-cart',
    nameKey: 'repair.popcornCart',
    x: -15.5,
    z: -0.5,
    rotationY: 1.57,
    priceDollars: 300,
  },
  {
    broken: 'planter-square-broken',
    whole: 'planter-square',
    nameKey: 'repair.planter',
    x: -15.5,
    z: -19.5,
    rotationY: 0,
    priceDollars: 1_200,
  },
  {
    broken: 'swing-broken',
    whole: 'swing',
    nameKey: 'repair.swing',
    x: 3.5,
    z: -19.5,
    rotationY: 0,
    priceDollars: 3_500,
  },
  {
    broken: 'bus-stop-broken',
    whole: 'bus-stop',
    nameKey: 'repair.busStop',
    x: 15.5,
    z: -19.5,
    rotationY: 3.14,
    priceDollars: 10_000,
  },
  {
    broken: 'lamp-post-broken',
    whole: 'lamp-post',
    nameKey: 'repair.lampPost',
    x: 15.5,
    z: -0.5,
    rotationY: 0,
    priceDollars: 20_000,
  },
  {
    broken: 'fountain-broken',
    whole: 'fountain',
    nameKey: 'repair.fountain',
    x: 15.5,
    z: 11.5,
    rotationY: 0,
    priceDollars: 45_000,
  },
];

/** Em volta do conserto não pode haver lodo nem monte (vale lodo e monte). */
export const REPAIR = {
  cleanRadiusMeters: 2.5,
  reachMeters: 2.5,
  holdSeconds: 1.2,
  /** Pedaço do dinheiro que volta como caixinha, se há morador perto. */
  refundShare: 0.1,
  residentThanksMeters: 12,
  swapSeconds: 0.5,
} as const;
