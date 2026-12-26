// Onde e como o lixo se espalha pela praça baixa. Os números da quantidade ficam em areas.ts.

import type { ModelName } from '#configuracao/cena/modelos';
import type { TargetKind } from '#configuracao/lixo/tipos-de-alvo';

/** Centro de cada área, na ordem de areas.ts: dá a volta pela praça, da caçamba para a esquerda. */
export const AREA_CENTERS: readonly (readonly [number, number])[] = [
  [0, 8],
  [-12, 8],
  [-12, -4],
  [-12, -16],
  [0, -16],
  [12, -16],
  [12, -4],
  [12, 8],
];

export const AREA_HALF_METERS = 6;

/** Raio de cada tipo, para não nascer um em cima do outro nem do cenário. */
export const TARGET_RADIUS_METERS: Record<TargetKind, number> = {
  loose: 0.25,
  pile: 1.1,
  big: 1,
  dirt: 0.7,
  drain: 0.5,
};

/** Quanto o centro fica longe da borda da área. Os soltos podem chegar mais perto. */
export const EDGE_MARGIN_METERS: Record<TargetKind, number> = {
  loose: 0.5,
  pile: 1.3,
  big: 1.3,
  dirt: 0.9,
  drain: 0,
};

/** Os primeiros soltos: uma fila reta à frente de quem começa, para catar já nos primeiros 10 s. */
export const START_PATH = {
  /** A área das Folhas: a primeira, ao lado da caçamba. */
  area: 0,
  count: 10,
  fromMeters: 2,
  toMeters: 10,
  /** Quanto cada um foge da linha, para não parecer régua. */
  jitterMeters: 0.35,
} as const;

/** A faixa livre na frente de quem começa. */
export const START_CLEAR = { lengthMeters: 10, halfWidthMeters: 1.5 } as const;

export const PLACEMENT = {
  /** Distância mínima entre montes e objetos grandes, de centro a centro. */
  pileSpacingMeters: 2.6,
  /** Distância mínima de um monte ou objeto grande até o ralo. */
  pileDrainMeters: 1.6,
  attempts: 200,
  /** A cada rodada sem espaço, as distâncias encolhem por este fator. */
  shrinkFactor: 0.9,
  /** Nenhum alvo fica a menos disto da linha entre a escada e o ralo. */
  pathClearMeters: 0.8,
  /** Um alvo precisa ter, a esta distância, um ponto onde a pessoa pisa. */
  reachMeters: 1.8,
  /** Quanto o monte `mixed` aparece: uma vez por área, a partir da área de número 3 (índice 2). */
  mixedFromArea: 2,
  /** Fração dos soltos que vai para um lugar de propósito. */
  spotShare: 0.2,
  /** Nas regiões de fora, esta parte dos modelos de cada área vem do segundo material. */
  secondMaterialShare: 0.3,
  /** Nas regiões de fora, nenhum objeto grande aparece mais vezes que isto. */
  bigMaxPerRegion: 2,
} as const;

/** Montes por material: um modelo próprio para cada área. */
export const PILE_MODELS: readonly (readonly ModelName[])[] = [
  ['leaves-large', 'leaves-medium', 'leaves-small'],
  ['bags'],
  ['bottles'],
  ['mud'],
  ['wood'],
  ['tires'],
  ['metal'],
  ['rubble'],
];

export const LOOSE_MODELS: readonly (readonly ModelName[])[] = [
  ['leaf-wide', 'leaf-thin', 'twig-leaves', 'apple-core', 'banana-peel'],
  ['bag-black', 'bag-white', 'bag-torn', 'snack-bag', 'newspaper'],
  ['bottle', 'bottle-crushed', 'can', 'jug', 'tin-can', 'paper-cup'],
  ['mud-small', 'mud-big', 'old-shoe', 'fish-bone'],
  ['plank', 'crate-broken', 'log', 'cardboard-box'],
  ['tire-motorcycle', 'hubcap', 'old-shoe', 'egg-carton'],
  ['metal-pipe', 'metal-sheet', 'gear', 'hubcap', 'tin-can'],
  ['concrete-block', 'concrete-rebar', 'stone', 'pizza-box'],
];

export const BIG_MODELS: readonly (readonly ModelName[])[] = [
  ['shopping-cart'],
  ['mattress'],
  ['old-tv', 'sofa'],
  ['toilet', 'bathtub'],
  ['wardrobe', 'sofa', 'stove'],
  ['tractor-tire'],
  ['fridge', 'washing-machine', 'stove'],
  ['bathtub', 'toilet', 'fridge', 'wardrobe'],
];

/**
 * Os objetos grandes da feira (lote 10, tópico 189), por material como a tabela da praça: os
 * novos (piano, máquina de refrigerante, mesa de sinuca, arquivo, betoneira, fliperama) entram
 * junto dos antigos. A praça fica como era.
 */
export const MARKET_BIG_MODELS: readonly (readonly ModelName[])[] = [
  ['shopping-cart'],
  ['vending-machine', 'mattress'],
  ['arcade', 'old-tv', 'sofa'],
  ['concrete-mixer', 'toilet', 'bathtub'],
  ['piano', 'pool-table', 'wardrobe', 'sofa'],
  ['tractor-tire'],
  ['filing-cabinet', 'fridge', 'washing-machine', 'stove'],
  ['concrete-mixer', 'bathtub', 'fridge', 'wardrobe'],
];

/** Os do parque (tópico 191): o barco, a piscininha e a caixa-d'água. */
export const PARK_BIG_MODELS: readonly (readonly ModelName[])[] = [
  ['rowboat', 'shopping-cart'],
  ['kiddie-pool', 'mattress'],
  ['water-tank', 'old-tv'],
  ['rowboat', 'toilet', 'bathtub'],
  ['water-tank', 'wardrobe', 'sofa'],
  ['kiddie-pool', 'tractor-tire'],
  ['water-tank', 'fridge', 'stove'],
  ['rowboat', 'bathtub', 'fridge', 'wardrobe'],
];

export const DIRT_MODELS: readonly (readonly ModelName[])[] = [
  ['weeds', 'moss-patch'],
  ['puddle', 'mud-splat-a'],
  ['puddle', 'mud-splat-b'],
  ['mud-splat-a', 'mud-splat-b', 'mud-splat-c'],
  ['moss-patch', 'mud-splat-c'],
  ['oil-stain', 'mud-splat-b'],
  ['oil-stain', 'puddle'],
  ['oil-stain', 'mud-splat-c', 'weeds'],
];

/** O ralo de cada área é sempre este, no centro. */
export const DRAIN_MODEL: ModelName = 'drain-small';

/** Soltos que boiam: a altura segue a água enquanto ela estiver acima do chão. */
export const FLOATING_MODELS: readonly ModelName[] = [
  'leaf-wide',
  'leaf-thin',
  'twig-leaves',
  'apple-core',
  'banana-peel',
  'bag-black',
  'bag-white',
  'bag-torn',
  'snack-bag',
  'newspaper',
  'paper-cup',
  'cardboard-box',
  'egg-carton',
  'pizza-box',
  'fruit-net',
  'milk-carton',
];

export interface PropSpot {
  /** O enfeite do mapa que dá o lugar. */
  prop: ModelName;
  kind: 'loose' | 'dirt';
  /** Posição no eixo do enfeite, antes do giro dele. */
  x: number;
  z: number;
  y: number;
  /** Para onde a sujeira aponta, no eixo do enfeite. Só a sujeira em pé usa. */
  facing?: number;
}

/** Lugares de propósito: embaixo do banco, atrás do carro e as sujeiras em pé. */
export const PROP_SPOTS: readonly PropSpot[] = [
  { prop: 'bench', kind: 'loose', x: 0, z: 0.05, y: 0 },
  { prop: 'bench', kind: 'loose', x: 0.5, z: 0.05, y: 0 },
  { prop: 'bench', kind: 'dirt', x: 0, z: 0.42, y: 0.55, facing: 0 },
  { prop: 'car', kind: 'loose', x: 0, z: -2.5, y: 0 },
  { prop: 'car', kind: 'loose', x: 1.3, z: -1.6, y: 0 },
  { prop: 'car', kind: 'dirt', x: 0.95, z: 0.2, y: 0.55, facing: Math.PI / 2 },
  { prop: 'newsstand', kind: 'dirt', x: 1.4, z: 0.3, y: 0.7, facing: Math.PI / 2 },
  { prop: 'newsstand', kind: 'loose', x: 0, z: -1.5, y: 0 },
  { prop: 'planter', kind: 'loose', x: 1.5, z: 0, y: 0 },
  { prop: 'bicycle', kind: 'loose', x: 0.6, z: 0, y: 0 },
];
