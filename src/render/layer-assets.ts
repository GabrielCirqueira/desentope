import { LAYERS } from '../config/layers';
import { getLayoutModels, PLAZA_BASE } from '../config/layout';
import { MARKET_LOOSE_MODELS, MARKET_PILE_MODELS } from '../config/market-areas';
import type { ModelName } from '../config/models';
import {
  BIG_MODELS,
  DIRT_MODELS,
  DRAIN_MODEL,
  LOOSE_MODELS,
  MARKET_BIG_MODELS,
  PARK_BIG_MODELS,
  PILE_MODELS,
} from '../config/placement';
import { RARES } from '../config/rares';
import { TOOL_FEEL } from '../config/tool-feel';

/** Os lixos de cada camada em jogo. Todos carregam na abertura, para a troca não engasgar. */
export function getLayerModels(layerCount: number): ModelName[] {
  return LAYERS.slice(0, layerCount).flatMap((layer) => layer.trashModels);
}

export function getToolModels(): ModelName[] {
  return Object.values(TOOL_FEEL).map((feel) => feel.model);
}

export function getRareModels(): ModelName[] {
  // A prateleira entra junto: a praça precisa dela desde o começo.
  return ['final-plug', 'shelf', ...RARES.map((rare) => rare.id)];
}

/** Tudo o que o mapa da praça pede: o kit, os enfeites e os pontos de uso. */
export function getPlazaModels(): ModelName[] {
  return getLayoutModels(PLAZA_BASE);
}

/** Todo modelo que um alvo pode usar, para carregar na abertura. */
export function getTargetModels(): ModelName[] {
  const lists = [
    LOOSE_MODELS,
    MARKET_LOOSE_MODELS,
    PILE_MODELS,
    MARKET_PILE_MODELS,
    BIG_MODELS,
    MARKET_BIG_MODELS,
    PARK_BIG_MODELS,
    DIRT_MODELS,
  ];
  return [...new Set([...lists.flatMap((list) => list.flat()), DRAIN_MODEL, 'mixed' as const])];
}

/** Os que têm versão leve e normal: soltos, montes e objetos grandes. */
export function getDetailedTargetModels(): ModelName[] {
  const lists = [
    LOOSE_MODELS,
    MARKET_LOOSE_MODELS,
    PILE_MODELS,
    MARKET_PILE_MODELS,
    BIG_MODELS,
    MARKET_BIG_MODELS,
    PARK_BIG_MODELS,
  ];
  return [...new Set([...lists.flatMap((list) => list.flat()), 'mixed' as const])];
}
