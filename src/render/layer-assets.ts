import { LAYERS } from '../config/layers';
import type { ModelName } from '../config/models';
import { RARES } from '../config/rares';
import { TOOL_FEEL } from '../config/tool-feel';

/** Modelos das camadas em jogo. Todos carregam na abertura, para a troca não engasgar. */
export function getLayerModels(layerCount: number): ModelName[] {
  return LAYERS.slice(0, layerCount).flatMap((layer) => [layer.blockModel, ...layer.trashModels]);
}

export function getToolModels(): ModelName[] {
  return Object.values(TOOL_FEEL).map((feel) => feel.model);
}

export function getRareModels(): ModelName[] {
  // A prateleira entra junto: a praça precisa dela desde o começo.
  return ['final-plug', 'shelf', ...RARES.map((rare) => rare.id)];
}
