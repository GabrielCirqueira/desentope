// As 6 áreas da feira (lote 10, tópico 186): cada uma tem um material principal e um segundo, e por
// isso pede duas ferramentas. Parte das regras de cada material vem da praça (`areas.ts`); o que
// muda aqui é a quantidade de montes, de objetos grandes e de sujeira, e o preço, que é maior.

import type { ModelName } from '#configuracao/cena/modelos';
import { AREAS, type AreaRules } from '#configuracao/lixo/areas-da-praca';
import type { LayerId } from '#configuracao/lixo/resistencia';

/** A feira paga mais por peça que a praça (o tópico 197 acerta os preços). */
export const MARKET_MONEY_FACTOR = 1.5;

/** Peças a mais em cada monte da feira: alonga a região sem pedir mais lugar no mapa (tópico 197). */
export const MARKET_PILE_FACTOR = 5;

/** A moeda antiga escondida em cada área da feira e do parque: paga 90 s de ganho (F25). */
export const REGION_COIN = {
  incomeSeconds: 90,
  minDollars: 250,
} as const;

/** Montes próprios da feira por índice de material da praça: paletes, engradados e sacos compridos. */
export const MARKET_PILE_MODELS: readonly (readonly ModelName[])[] = [
  ['leaves-large', 'leaves-medium'],
  ['bags-long'],
  ['bottles-crates'],
  ['mud'],
  ['wood-pallets'],
  ['tires'],
  ['metal'],
  ['rubble'],
];

/** Os 8 soltos próprios da feira (F25, tópico 186), distribuídos pelos materiais das áreas. */
export const MARKET_LOOSE_MODELS: readonly (readonly ModelName[])[] = [
  ['apple-core', 'banana-peel', 'fruit-net'],
  ['fruit-net', 'banana-peel', 'apple-core', 'egg-carton'],
  ['milk-carton', 'egg-carton', 'fruit-net'],
  ['fish-bone', 'banana-peel', 'apple-core'],
  ['crate-broken', 'cardboard-box', 'egg-carton'],
  ['cardboard-box', 'crate-broken'],
  ['fish-bone', 'milk-carton', 'crate-broken'],
  ['crate-broken', 'cardboard-box'],
];

interface MarketArea {
  material: LayerId;
  second: LayerId;
  piles: number;
  bigCount: number;
  dirtCount: number;
}

/** Na ordem de `region-market.json`: noroeste, norte, nordeste, sudoeste, sul e sudeste. */
const PLAN: readonly MarketArea[] = [
  { material: 'bags', second: 'bottles', piles: 6, bigCount: 4, dirtCount: 5 },
  { material: 'wood', second: 'bags', piles: 7, bigCount: 4, dirtCount: 6 },
  { material: 'mud', second: 'wood', piles: 7, bigCount: 4, dirtCount: 6 },
  { material: 'bottles', second: 'wood', piles: 6, bigCount: 4, dirtCount: 5 },
  { material: 'wood', second: 'metal', piles: 8, bigCount: 4, dirtCount: 7 },
  { material: 'metal', second: 'concrete', piles: 8, bigCount: 4, dirtCount: 8 },
];

function build(plan: MarketArea): AreaRules {
  const base = AREAS.find((area) => area.id === plan.material) ?? (AREAS[0] as AreaRules);
  return {
    ...base,
    second: plan.second,
    moneyPerPiece: base.moneyPerPiece * MARKET_MONEY_FACTOR,
    piles: plan.piles,
    pilePieces: Math.round(((base.pilePieces * plan.piles) / base.piles) * MARKET_PILE_FACTOR),
    bigCount: plan.bigCount,
    dirtCount: plan.dirtCount,
  };
}

export const MARKET_AREAS: readonly AreaRules[] = PLAN.map(build);

export const MARKET_AREA_TOTALS: readonly number[] = MARKET_AREAS.map(
  (area) =>
    area.pilePieces +
    area.looseCount +
    area.bigCount * area.piecesPerBig +
    area.dirtCount * area.piecesPerDirt +
    area.piecesPerDrain,
);
