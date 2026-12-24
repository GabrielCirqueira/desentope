import type { FloorToolKind } from './floor-tools';

// As 19 conquistas. O código nunca muda depois de publicado: a Steam vai guardá-lo.
export type Condition =
  | { kind: 'pieces'; count: number }
  | { kind: 'layer'; number: number }
  | { kind: 'tool'; tool: FloorToolKind }
  | { kind: 'allRares' }
  | { kind: 'maxUpgrade' }
  | { kind: 'fastFinish'; underSeconds: number };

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
] as const satisfies readonly Achievement[];

export type AchievementCode = (typeof ACHIEVEMENTS)[number]['code'];
