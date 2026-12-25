// As três regiões do jogo (lote 10, tópicos 182 e 183). Cada uma é um lugar separado, com o
// próprio mapa; só uma fica carregada. Região é dado: nenhum `if` com nome de região fora daqui.

import { type Layout, parseLayout } from './layout';
import marketJson from './layouts/region-market.json';
import parkJson from './layouts/region-park.json';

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
    open: { from: 'plaza', areasDone: 4, moneyDollars: 6000 },
  },
  {
    id: 'park',
    nameKey: 'region.park',
    areaCount: 6,
    totalDirt: 800_000,
    open: { from: 'market', areasDone: 3, moneyDollars: 24_000 },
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
  market: [0.62, 0.5, 1.5],
  park: [0.8, 1.1, 0.7],
};

/** Onde a pessoa nasce ao entrar numa região: a esta distância do portão, para dentro do mapa. */
export const REGION_ENTRY = { stepMeters: 1.5 } as const;

/** O portão da praça para cada região: perto dele, o E abre (paga) ou entra. */
export const PORTAL = { reachMeters: 3, holdSeconds: 1.2 } as const;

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
