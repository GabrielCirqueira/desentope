// As 6 áreas do parque (lote 10, tópico 191): materiais do mapa `region-park.json`. O parque paga
// mais que a feira; o tópico 197 acerta os preços.
import { AREAS, type AreaRules } from '#configuracao/lixo/areas-da-praca';
import type { LayerId } from '#configuracao/lixo/resistencia';

export const PARK_MONEY_FACTOR = 2;

/** Peças a mais em cada monte do parque (tópico 197). */
export const PARK_PILE_FACTOR = 8;

interface ParkArea {
  material: LayerId;
  second: LayerId;
  piles: number;
  bigCount: number;
  dirtCount: number;
  /** Montes ainda maiores, para a área não acabar num instante com as ferramentas no 20. */
  pileFactor?: number;
}

/** Na ordem de `region-park.json`: noroeste, norte, nordeste, sudoeste, sul (deck) e sudeste. */
const PLAN: readonly ParkArea[] = [
  { material: 'leaves', second: 'mud', piles: 6, bigCount: 3, dirtCount: 6, pileFactor: 4 },
  { material: 'mud', second: 'leaves', piles: 7, bigCount: 4, dirtCount: 7 },
  { material: 'wood', second: 'leaves', piles: 7, bigCount: 4, dirtCount: 6 },
  { material: 'bottles', second: 'bags', piles: 7, bigCount: 4, dirtCount: 6 },
  { material: 'tires', second: 'wood', piles: 8, bigCount: 4, dirtCount: 7 },
  { material: 'leaves', second: 'metal', piles: 8, bigCount: 5, dirtCount: 8 },
];

function build(plan: ParkArea): AreaRules {
  const base = AREAS.find((area) => area.id === plan.material) ?? (AREAS[0] as AreaRules);
  return {
    ...base,
    second: plan.second,
    moneyPerPiece: base.moneyPerPiece * PARK_MONEY_FACTOR,
    piles: plan.piles,
    pilePieces: Math.round(
      ((base.pilePieces * plan.piles) / base.piles) * PARK_PILE_FACTOR * (plan.pileFactor ?? 1),
    ),
    bigCount: plan.bigCount,
    dirtCount: plan.dirtCount,
  };
}

export const PARK_AREAS: readonly AreaRules[] = PLAN.map(build);

export const PARK_AREA_TOTALS: readonly number[] = PARK_AREAS.map(
  (area) =>
    area.pilePieces +
    area.looseCount +
    area.bigCount * area.piecesPerBig +
    area.dirtCount * area.piecesPerDirt +
    area.piecesPerDrain,
);
