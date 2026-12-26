// As três regiões do jogo (lote 10, tópicos 182 e 183). Cada uma é um lugar separado, com o
// próprio mapa; só uma fica carregada. Região é dado: nenhum `if` com nome de região fora daqui.

import { type Layout, parseLayout } from '#configuracao/regioes/mapa';
import marketJson from './mapas/region-market.json';
import parkJson from './mapas/region-park.json';

export type RegionId = 'plaza' | 'market' | 'park';
export const REGION_IDS: readonly RegionId[] = ['plaza', 'market', 'park'];

/** O que a região pede para abrir: áreas prontas da região anterior e dinheiro. */
export interface OpenRule {
  from: RegionId;
  areasDone: number;
  moneyDollars: number;
}

export interface RegionRules {
  id: RegionId;
  nameKey: string;
  areaCount: number;
  /** Sujeira da região, na mesma unidade do contador grande da tela. */
  totalDirt: number;
  /** A praça abre no começo. */
  open: OpenRule | null;
}

/** Os preços de abertura são ponto de partida; o tópico 197 acerta. */
export const REGIONS: readonly RegionRules[] = [
  { id: 'plaza', nameKey: 'region.plaza', areaCount: 8, totalDirt: 1_000_000, open: null },
  {
    id: 'market',
    nameKey: 'region.market',
    areaCount: 6,
    totalDirt: 800_000,
    open: { from: 'plaza', areasDone: 6, moneyDollars: 15_000 },
  },
  {
    id: 'park',
    nameKey: 'region.park',
    areaCount: 6,
    totalDirt: 800_000,
    open: { from: 'market', areasDone: 5, moneyDollars: 60_000 },
  },
];

export const getRegion = (id: RegionId): RegionRules =>
  REGIONS.find((region) => region.id === id) ?? (REGIONS[0] as RegionRules);

/** Onde a pessoa chega e por onde volta. */
/** Fora da praça ainda não há alagamento (186 e 191): o chão não fica molhado nem escuro. */
export const REGION_VIEW = { dryWaterMeters: -10 } as const;

/** O quanto o lodo de cada região escurece e puxa de cor: a feira é roxa (tópico 186). */
export const SLUDGE_TINT: Record<RegionId, readonly [number, number, number]> = {
  plaza: [1, 1, 1],
  market: [0.82, 0.54, 2.65],
  park: [0.82, 1.38, 0.8],
};

/** Onde a pessoa nasce ao entrar numa região: a esta distância do portão, para dentro do mapa. */
export const REGION_ENTRY = { stepMeters: 1.5 } as const;

/** O portão da praça para cada região: perto dele, o E abre (paga) ou entra. */
export const PORTAL = { reachMeters: 3, holdSeconds: 1.2, preloadMeters: 15 } as const;

export interface Portal {
  to: RegionId;
  x: number;
  z: number;
  /** Para onde a grade olha: para fora da praça. */
  rotationY: number;
}

/** A feira fica a leste e o parque a oeste (tópico 185), no meio de cada calçada. */
export const PLAZA_PORTALS: readonly Portal[] = [
  { to: 'market', x: 23.5, z: 0, rotationY: Math.PI / 2 },
  { to: 'park', x: -23.5, z: 0, rotationY: -Math.PI / 2 },
];

export interface Gate {
  to: RegionId;
  position: readonly [number, number, number];
  rotationY: number;
}

/** Um lugar que nasce vazio (barraca, árvore, canteiro, balanço). */
export interface Slot {
  id: string;
  /** O modelo que aparece quando a pessoa monta ou planta ali. */
  model: string;
  position: readonly [number, number, number];
  rotationY: number;
}

/** Uma área da região: o quadrado em volta do centro e o material que cobre o chão. */
export interface RegionArea {
  id: string;
  center: readonly [number, number];
  sizeMeters: number;
  material: string;
  second: string;
}

export interface RegionLayout extends Layout {
  gate: Gate;
  slots: readonly Slot[];
  areas: readonly RegionArea[];
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isRegion = (value: unknown): value is RegionId =>
  typeof value === 'string' && (REGION_IDS as readonly string[]).includes(value);

function parseVector(value: unknown, where: string): readonly [number, number, number] {
  if (!Array.isArray(value) || value.length !== 3 || !value.every(Number.isFinite)) {
    throw new Error(`${where} tem posição inválida`);
  }
  const [x = 0, y = 0, z = 0] = value as number[];
  return [x, y, z];
}

function parseGate(raw: unknown): Gate {
  if (!isRecord(raw) || !isRegion(raw.to) || typeof raw.rotationY !== 'number') {
    throw new Error('O portão do mapa da região está incompleto');
  }
  return { to: raw.to, position: parseVector(raw.position, 'O portão'), rotationY: raw.rotationY };
}

function parseSlot(raw: unknown, index: number): Slot {
  if (
    !isRecord(raw) ||
    typeof raw.id !== 'string' ||
    typeof raw.model !== 'string' ||
    typeof raw.rotationY !== 'number'
  ) {
    throw new Error(`O lugar vazio ${index} do mapa está incompleto`);
  }
  return {
    id: raw.id,
    model: raw.model,
    position: parseVector(raw.position, `O lugar vazio ${index}`),
    rotationY: raw.rotationY,
  };
}

function parseArea(raw: unknown, index: number): RegionArea {
  if (
    !isRecord(raw) ||
    typeof raw.id !== 'string' ||
    !Array.isArray(raw.center) ||
    raw.center.length !== 2 ||
    typeof raw.sizeMeters !== 'number' ||
    typeof raw.material !== 'string' ||
    typeof raw.second !== 'string'
  ) {
    throw new Error(`A área ${index} do mapa da região está incompleta`);
  }
  const [x = 0, z = 0] = raw.center as number[];
  return {
    id: raw.id,
    center: [x, z],
    sizeMeters: raw.sizeMeters,
    material: raw.material,
    second: raw.second,
  };
}

/** Lê um mapa de região: o mesmo formato da praça, mais o portão e os lugares vazios. */
export function parseRegionLayout(raw: unknown): RegionLayout {
  const layout = parseLayout(raw);
  if (!isRecord(raw) || !Array.isArray(raw.slots)) {
    throw new Error('O mapa da região não tem a lista de lugares vazios');
  }
  if (!Array.isArray(raw.areas)) throw new Error('O mapa da região não tem a lista de áreas');
  return {
    ...layout,
    gate: parseGate(raw.gate),
    slots: raw.slots.map(parseSlot),
    areas: raw.areas.map(parseArea),
  };
}

export const MARKET_LAYOUT: RegionLayout = parseRegionLayout(marketJson);
export const PARK_LAYOUT: RegionLayout = parseRegionLayout(parkJson);

/** O que se faz em cada lugar vazio, pelo `id` dele no mapa (tópico 183). Não se deduz do modelo. */
export interface SlotAction {
  action: 'assemble';
  /** Chave de `locales` do nome mostrado na mira. */
  nameKey: string;
  priceDollars: number;
  /** A vantagem de ter montado: preço de venda de materiais, ou andar mais depressa. */
  perk?: { kind: 'sell'; materials: readonly string[] } | { kind: 'walk' };
  /** Plantar em vez de montar: texto e cor da marca no chão (terra). */
  plant?: boolean;
}

const FRUIT = { kind: 'sell', materials: ['wood', 'leaves'] } as const;
const FISH = { kind: 'sell', materials: ['bottles', 'metal'] } as const;
const PASTEL = { kind: 'walk' } as const;

/** As 10 árvores, os 8 canteiros e o balanço do parque (tópico 192): do mais barato ao mais caro. */
function plantings(): Record<string, SlotAction> {
  const out: Record<string, SlotAction> = {};
  for (let i = 0; i < 10; i++) {
    out[`tree-${i + 1}`] = {
      action: 'assemble',
      plant: true,
      nameKey: 'repair.tree',
      priceDollars: 800 + i * 400,
    };
  }
  for (let i = 0; i < 8; i++) {
    out[`flowers-${i + 1}`] = {
      action: 'assemble',
      plant: true,
      nameKey: 'repair.flowers',
      priceDollars: 500 + i * 250,
    };
  }
  out['swing-1'] = { action: 'assemble', nameKey: 'repair.swing', priceDollars: 6_000 };
  out['slide-1'] = { action: 'assemble', nameKey: 'repair.slide', priceDollars: 7_000 };
  out['seesaw-1'] = { action: 'assemble', nameKey: 'repair.seesaw', priceDollars: 5_500 };
  return out;
}

export const SLOT_ACTIONS: Readonly<Record<string, SlotAction>> = {
  ...plantings(),
  'stall-1': { action: 'assemble', nameKey: 'repair.stallFruit', priceDollars: 400, perk: FRUIT },
  'stall-2': { action: 'assemble', nameKey: 'repair.stallFish', priceDollars: 500, perk: FISH },
  'stall-3': { action: 'assemble', nameKey: 'repair.stallPastel', priceDollars: 700, perk: PASTEL },
  'stall-4': { action: 'assemble', nameKey: 'repair.stallFruit', priceDollars: 900, perk: FRUIT },
  'stall-5': { action: 'assemble', nameKey: 'repair.stallFish', priceDollars: 1_200, perk: FISH },
  'stall-6': {
    action: 'assemble',
    nameKey: 'repair.stallPastel',
    priceDollars: 1_500,
    perk: PASTEL,
  },
  'stall-7': { action: 'assemble', nameKey: 'repair.stallFruit', priceDollars: 2_000, perk: FRUIT },
  'stall-8': { action: 'assemble', nameKey: 'repair.stallFish', priceDollars: 2_600, perk: FISH },
};

/** O quanto cada barraca montada ajuda. */
export const STALL_PERK = {
  sellBonusShare: 0.08,
  walkBonusShare: 0.05,
  /** A barraca cresce de baixo para cima neste tempo. */
  growSeconds: 1.6,
} as const;
