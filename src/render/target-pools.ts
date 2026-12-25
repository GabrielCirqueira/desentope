import { type Material, Mesh, type Object3D, type Scene } from 'three';
import { AREAS } from '../config/areas';
import { DRAW } from '../config/draw-distance';
import { MARKET_AREAS } from '../config/market-areas';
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
import type { QualityPreset } from '../config/quality';
import type { TargetKind } from '../config/targets';
import { createInstancePool, type InstancePool } from './instance-pool';
import type { ModelStore } from './model-loader';

/** Os tipos que têm versão normal e leve. Sujeira e ralo ficam sempre na versão do nível. */
const LOD_KINDS: readonly TargetKind[] = ['loose', 'pile', 'big'];
export interface Pools {
  far: InstancePool;
  /** Só onde há versão normal e o nível pede. */
  near: InstancePool | null;
}

/** Quantos alvos de cada tipo há na partida: o teto de qualquer modelo daquele tipo. */
const total = (key: 'looseCount' | 'piles' | 'bigCount' | 'dirtCount'): number =>
  Math.max(
    AREAS.reduce((sum, area) => sum + area[key], 0),
    MARKET_AREAS.reduce((sum, area) => sum + area[key], 0),
  );

const KIND_TOTALS: Record<TargetKind, number> = {
  loose: total('looseCount'),
  pile: total('piles'),
  big: total('bigCount'),
  dirt: total('dirtCount'),
  drain: Math.max(AREAS.length, MARKET_AREAS.length),
};

/** Cada modelo que algum alvo pode usar, com o tipo dele. */
function modelsByKind(): Array<[TargetKind, ModelName]> {
  const lists: Array<[TargetKind, readonly (readonly ModelName[])[]]> = [
    ['loose', LOOSE_MODELS],
    ['pile', PILE_MODELS],
    ['big', [...BIG_MODELS, ...MARKET_BIG_MODELS, ...PARK_BIG_MODELS]],
    ['dirt', DIRT_MODELS],
  ];
  const found: Array<[TargetKind, ModelName]> = [];
  for (const [kind, perArea] of lists) {
    for (const name of new Set(perArea.flat())) found.push([kind, name]);
  }
  // O monte misto entra a mais, uma vez por área, mesmo onde não é o do material.
  found.push(['pile', 'mixed'], ['drain', DRAIN_MODEL]);
  return found;
}

/** Sujeira cola no piso: o material próprio a puxa para a frente, sem pisca. */
function dirtMaterial(source: Object3D): Material | undefined {
  let material: Material | undefined;
  source.traverse((child) => {
    if (material || !(child instanceof Mesh)) return;
    const first = Array.isArray(child.material) ? child.material[0] : child.material;
    material = first?.clone();
  });
  if (material) {
    material.polygonOffset = true;
    material.polygonOffsetFactor = DRAW.dirtPolygonOffsetFactor;
    material.polygonOffsetUnits = DRAW.dirtPolygonOffsetUnits;
  }
  return material;
}

export function createPools(
  scene: Scene,
  models: ModelStore,
  preset: QualityPreset,
  owners: number,
): Map<string, Pools> {
  const pools = new Map<string, Pools>();
  for (const [kind, name] of modelsByKind()) {
    const capacity = KIND_TOTALS[kind];
    const lod = LOD_KINDS.includes(kind);
    const source = lod ? models.getLightModel(name) : models.getModel(name);
    const castShadow = preset.shadows && (kind === 'pile' || kind === 'big');
    const material = kind === 'dirt' ? dirtMaterial(source) : undefined;
    const layer = kind === 'loose' || kind === 'dirt' ? DRAW.unreflectedLayer : 0;
    const look = { castShadow, layer };
    const far = createInstancePool(scene, source, capacity, owners, { ...look, material });
    const near =
      lod && preset.normalDrawMeters > 0
        ? createInstancePool(scene, models.getModel(name), capacity, owners, look)
        : null;
    pools.set(`${kind}:${name}`, { far, near });
  }
  return pools;
}
