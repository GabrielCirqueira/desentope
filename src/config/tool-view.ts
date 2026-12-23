import type { ModelName } from './models';
import type { ToolId } from './tools';

export interface ToolPose {
  model: ModelName;
  /** Posição em relação aos olhos: direita, cima, frente negativa. */
  position: readonly [number, number, number];
  rotation: readonly [number, number, number];
  scale: number;
}

const HAND: ToolPose = {
  model: 'hand',
  position: [0.24, -0.24, -0.55],
  rotation: [0.25, 0.3, 0],
  scale: 1,
};
const SHOVEL: ToolPose = {
  model: 'shovel',
  // A origem é a lâmina: ela vai longe, e o cabo vem na direção da pessoa.
  position: [0.3, -0.36, -1.2],
  rotation: [1.32, 0.22, 0],
  scale: 0.9,
};

// Gancho, mangueira e sucção entram com os modelos deles, no lote 2.
export const TOOL_POSES: Record<ToolId, ToolPose> = {
  hand: HAND,
  shovel: SHOVEL,
  hook: SHOVEL,
  hose: SHOVEL,
  suction: SHOVEL,
};
export const TOOL_FOV_DEGREES = 55;
