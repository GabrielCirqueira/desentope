import type { FloorToolKind } from '#configuracao/lodo/escovoes';

// As 24 conquistas (5 delas do lote 9). O código nunca muda depois de publicado: a Steam vai guardá-lo.
export type Condition =
  | { kind: 'pieces'; count: number }
  | { kind: 'layer'; number: number }
  | { kind: 'tool'; tool: FloorToolKind }
  | { kind: 'allRares' }
  | { kind: 'maxUpgrade' }
  | { kind: 'fastFinish'; underSeconds: number }
  | { kind: 'repairs'; count: number }
  | { kind: 'shops'; count: number }
  | { kind: 'dog' }
  | { kind: 'requests'; count: number }
  | { kind: 'toys'; count: number }
  | { kind: 'stalls'; count: number }
  | { kind: 'plants'; count: number }
  | { kind: 'regionOpen'; region: 'market' | 'park' }
  | { kind: 'cityClean'; perfect: boolean };

export interface Achievement {
  code: string;
  condition: Condition;
}

const pieces = <const N extends number>(count: N) => ({
  code: `TRASH_${count}` as const,
  condition: { kind: 'pieces', count } as const,
});
const layer = <const N extends number>(number: N) => ({
  code: `LAYER_${number}_CLEARED` as const,
  condition: { kind: 'layer', number } as const,
});
const tool = <const Name extends string>(name: Name, kind: FloorToolKind) => ({
  code: `TOOL_${name}` as const,
  condition: { kind: 'tool', tool: kind } as const,
});

export const ACHIEVEMENTS = [
  pieces(100),
  pieces(1000),
  pieces(5000),
  pieces(10000),
  layer(1),
  layer(2),
  layer(3),
  layer(4),
  layer(5),
  layer(6),
  layer(7),
  layer(8),
  tool('BROOM', 'broom'),
  tool('SQUEEGEE', 'squeegee'),
  tool('WASHER', 'washer'),
  tool('MACHINE', 'machine'),
  { code: 'ALL_RARES', condition: { kind: 'allRares' } },
  { code: 'MAX_UPGRADE', condition: { kind: 'maxUpgrade' } },
  { code: 'FAST_FINISH', condition: { kind: 'fastFinish', underSeconds: 7200 } },
  { code: 'FIRST_REPAIR', condition: { kind: 'repairs', count: 1 } },
  { code: 'FIRST_SHOP', condition: { kind: 'shops', count: 1 } },
  { code: 'ALL_SHOPS', condition: { kind: 'shops', count: 8 } },
  { code: 'DOG_FOUND', condition: { kind: 'dog' } },
  { code: 'REQUESTS_20', condition: { kind: 'requests', count: 20 } },
  { code: 'ALL_TOYS', condition: { kind: 'toys', count: 4 } },
  { code: 'ALL_STALLS', condition: { kind: 'stalls', count: 8 } },
  { code: 'PLANTS_18', condition: { kind: 'plants', count: 18 } },
  { code: 'OPEN_MARKET', condition: { kind: 'regionOpen', region: 'market' } },
  { code: 'OPEN_PARK', condition: { kind: 'regionOpen', region: 'park' } },
  { code: 'CITY_CLEAN', condition: { kind: 'cityClean', perfect: false } },
  { code: 'CITY_PERFECT', condition: { kind: 'cityClean', perfect: true } },
] as const satisfies readonly Achievement[];

export type AchievementCode = (typeof ACHIEVEMENTS)[number]['code'];
