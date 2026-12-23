// As 19 conquistas. O código nunca muda depois de publicado: a Steam vai guardá-lo.
export type Condition =
  | { kind: 'pieces'; count: number }
  | { kind: 'layer'; number: number }
  | { kind: 'tool'; tool: 'shovel' | 'hook' | 'hose' | 'suction' }
  | { kind: 'allRares' }
  | { kind: 'maxUpgrade' }
  | { kind: 'fastFinish'; underSeconds: number };

export interface Achievement {
  code: string;
  condition: Condition;
  /** Nome do desenho; os ícones finais são do tópico 39. */
  icon: string;
}

const pieces = <const N extends number>(count: N) => ({
  code: `TRASH_${count}` as const,
  condition: { kind: 'pieces', count } as const,
  icon: 'trash',
});
const layer = <const N extends number>(number: N) => ({
  code: `LAYER_${number}_CLEARED` as const,
  condition: { kind: 'layer', number } as const,
  icon: 'layer',
});
const tool = <const Name extends string, T extends 'shovel' | 'hook' | 'hose' | 'suction'>(
  name: Name,
  id: T,
) => ({
  code: `TOOL_${name}` as const,
  condition: { kind: 'tool', tool: id } as const,
  icon: id,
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
  tool('SHOVEL', 'shovel'),
  tool('HOOK', 'hook'),
  tool('HOSE', 'hose'),
  tool('SUCTION', 'suction'),
  { code: 'ALL_RARES', condition: { kind: 'allRares' }, icon: 'star' },
  { code: 'MAX_UPGRADE', condition: { kind: 'maxUpgrade' }, icon: 'upgrade' },
  { code: 'FAST_FINISH', condition: { kind: 'fastFinish', underSeconds: 7200 }, icon: 'clock' },
] as const satisfies readonly Achievement[];

export type AchievementCode = (typeof ACHIEVEMENTS)[number]['code'];

export const ACHIEVEMENT_TOAST_SECONDS = 3;
