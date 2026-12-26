import type { ModelName } from '#configuracao/cena/modelos';
import { MARKET_LOOSE_MODELS, MARKET_PILE_MODELS } from '#configuracao/feira/areas-da-feira';
import { TOOL_FEEL } from '#configuracao/ferramentas/comum/sensacao-na-mao';
import {
  BIG_MODELS,
  DIRT_MODELS,
  DRAIN_MODEL,
  LOOSE_MODELS,
  MARKET_BIG_MODELS,
  PARK_BIG_MODELS,
  PILE_MODELS,
} from '#configuracao/lixo/espalhamento';
import { LAYERS } from '#configuracao/lixo/resistencia';
import { RARES } from '#configuracao/raros/raros';
import { getLayoutModels, PLAZA_BASE } from '#configuracao/regioes/mapa';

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
