import { type Material, Mesh, type Object3D, type Scene, ShaderMaterial } from 'three';
import type { ModelName } from '#configuracao/cena/modelos';
import {
  MARKET_AREAS,
  MARKET_LOOSE_MODELS,
  MARKET_PILE_MODELS,
} from '#configuracao/feira/areas-da-feira';
import { AREAS } from '#configuracao/lixo/areas-da-praca';
import {
  BIG_MODELS,
  DIRT_MODELS,
  DRAIN_MODEL,
  LOOSE_MODELS,
  MARKET_BIG_MODELS,
  PARK_BIG_MODELS,
  PILE_MODELS,
} from '#configuracao/lixo/espalhamento';
import type { TargetKind } from '#configuracao/lixo/tipos-de-alvo';
import { DRAW } from '#configuracao/qualidade/distancia-de-desenho';
import type { QualityPreset } from '#configuracao/qualidade/niveis';
import {
  createInstancePool,
  type InstancePool,
} from '#desenho/cena/instancias/reserva-de-instancias';
import type { ModelStore } from '#desenho/cena/modelos/carregador';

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
    ['loose', [...LOOSE_MODELS, ...MARKET_LOOSE_MODELS]],
    ['pile', [...PILE_MODELS, ...MARKET_PILE_MODELS]],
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

/** Uma cópia do material do modelo, para mudar só a dela. */
function copyMaterial(source: Object3D): Material | undefined {
  let material: Material | undefined;
  source.traverse((child) => {
    if (material || !(child instanceof Mesh)) return;
    const first = Array.isArray(child.material) ? child.material[0] : child.material;
    material = first?.clone();
  });
  return material;
}

/** Sujeira cola no piso: o material próprio a puxa para a frente, sem pisca. */
function dirtMaterial(source: Object3D): Material | undefined {
  const material = copyMaterial(source);
  if (material) {
    material.polygonOffset = true;
    material.polygonOffsetFactor = DRAW.dirtPolygonOffsetFactor;
    material.polygonOffsetUnits = DRAW.dirtPolygonOffsetUnits;
  }
  return material;
}

/** O monte coberto de lama, que a mangueira tira: um material só para todos. */
function coatedMaterial(source: Object3D): Material | undefined {
  const material = copyMaterial(source);
  if (!(material instanceof ShaderMaterial)) return undefined;
  material.defines = { ...material.defines, COATED: '' };
  return material;
}

/** As reservas de um modelo: a leve e, onde o nível pede, a normal. */
function createPair(
  scene: Scene,
  models: ModelStore,
  [kind, name]: [TargetKind, ModelName],
  preset: QualityPreset,
  owners: number,
  coat: Material | undefined,
): Pools {
  const capacity = KIND_TOTALS[kind];
  const lod = LOD_KINDS.includes(kind);
  const source = lod ? models.getLightModel(name) : models.getModel(name);
  const pile = kind === 'pile';
  const look = {
    castShadow: preset.shadows && preset.detailShadows && (pile || kind === 'big'),
    // No nível Leve, nada pequeno entra no reflexo da água (F42).
    layer: kind === 'loose' || kind === 'dirt' || !preset.detailShadows ? DRAW.unreflectedLayer : 0,
    coated: pile && coat !== undefined,
    material: pile ? coat : undefined,
  };
  const material = kind === 'dirt' ? dirtMaterial(source) : look.material;
  const far = createInstancePool(scene, source, capacity, owners, { ...look, material });
  const near =
    lod && preset.normalDrawMeters > 0
      ? createInstancePool(scene, models.getModel(name), capacity, owners, look)
      : null;
  return { far, near };
}

export function createPools(
  scene: Scene,
  models: ModelStore,
  preset: QualityPreset,
  owners: number,
): Map<string, Pools> {
  const pools = new Map<string, Pools>();
  const coat = coatedMaterial(models.getLightModel('mixed'));
  for (const entry of modelsByKind()) {
    const pair = createPair(scene, models, entry, preset, owners, coat);
    pools.set(`${entry[0]}:${entry[1]}`, pair);
  }
  return pools;
}
