import type { ModelName } from './models';
import type { ToolId } from './tools';

/** Posição, tempos e força do movimento de cada ferramenta. */
export interface ToolFeel {
  model: ModelName;
  /** Posição em relação aos olhos: direita, cima, frente negativa. */
  position: readonly [number, number, number];
  rotation: readonly [number, number, number];
  scale: number;
  pull: { seconds: number; reachMeters: number; dipMeters: number; tiltRadians: number };
}

const HAND: ToolFeel = {
  model: 'hand',
  position: [0.24, -0.24, -0.55],
  rotation: [0.25, 0.3, 0],
  scale: 1,
  pull: { seconds: 0.2, reachMeters: 0.14, dipMeters: 0.04, tiltRadians: 0 },
};
const SHOVEL: ToolFeel = {
  model: 'shovel',
  // A origem é a lâmina: ela vai longe, e o cabo vem na direção da pessoa.
  position: [0.3, -0.36, -1.2],
  rotation: [1.32, 0.22, 0],
  scale: 0.9,
  // Enfia, abaixa e levanta a carga.
  pull: { seconds: 0.34, reachMeters: 0.16, dipMeters: 0.1, tiltRadians: 0.28 },
};
const HOOK: ToolFeel = {
  model: 'hook',
  position: [0.3, -0.34, -1.3],
  rotation: [1.3, 0.2, 0],
  scale: 0.9,
  // Crava na frente e puxa para trás.
  pull: { seconds: 0.45, reachMeters: 0.32, dipMeters: 0.08, tiltRadians: 0.22 },
};

// Mangueira e sucção ganham o movimento delas no tópico 29.
export const TOOL_FEEL: Record<ToolId, ToolFeel> = {
  hand: HAND,
  shovel: SHOVEL,
  hook: HOOK,
  hose: HOOK,
  suction: HOOK,
};

export const TOOL_VIEW = {
  fovDegrees: 55,
  /** Troca: a antiga desce e a nova sobe, brilhando. */
  swapSeconds: 0.8,
  swapDropMeters: 0.7,
  swapGlow: 2.5,
  /** Com Velocidade alta, o movimento encurta para caber entre duas puxadas. */
  maxPullShare: 0.85,
} as const;
