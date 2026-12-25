// Os dados de cada região (lote 10, tópico 184): o que as regras leem pela região do estado, em
// vez de constantes da praça. A praça recebe exatamente os valores de sempre; a feira e o parque
// recebem o mapa próprio e ficam sem alvos, consertos e lojas até os tópicos 186 e 191.
import { AREA_TOTALS, AREAS, type AreaRules } from '../config/areas';
import { getLowArea, type Layout, PLAZA_BASE } from '../config/layout';
import { MARKET_AREA_TOTALS, MARKET_AREAS } from '../config/market-areas';
import { AREA_CENTERS, AREA_HALF_METERS } from '../config/placement';
import {
  type Gate,
  MARKET_LAYOUT,
  PARK_LAYOUT,
  REGION_IDS,
  type RegionId,
  type RegionLayout,
} from '../config/regions';
import { REPAIRS, type RepairRules } from '../config/repairs';
import { SHOPS, type ShopRules } from '../config/shops';
import { SLUDGE } from '../config/sludge';
import { createGround, type Ground } from './ground';
import { createObstacles, type Obstacles } from './obstacles';

export interface RegionData {
  id: RegionId;
  layout: Layout;
  /** Por onde se entra na região; a praça ainda não tem portão (tópico 185). */
  gate: Gate | null;
  ground: Ground;
  obstacles: Obstacles;
  /** O que cada área rende e quanto tem de cada alvo. */
  areas: readonly AreaRules[];
  /** Centro de cada área e meia-largura do quadrado dela. */
  areaCenters: readonly (readonly [number, number])[];
  areaHalfMeters: number;
  /** Peças de cada área ao começar. */
  areaTotals: readonly number[];
  /** As áreas mais o resto da região (calçada e centro). */
  sludgeZones: number;
  /** Quanto custa limpar uma casa da grade em cada zona, mais o resto por último. */
  sludgeThickness: readonly number[];
  repairs: readonly RepairRules[];
  shops: readonly ShopRules[];
}

/** O resto da região (calçada, centro) limpa com a mesma força em todas. */
const REST_THICKNESS = SLUDGE.thickness[SLUDGE.thickness.length - 1] ?? 1;

function plaza(): RegionData {
  return {
    id: 'plaza',
    layout: PLAZA_BASE,
    gate: null,
    ground: createGround(PLAZA_BASE),
    obstacles: createObstacles(PLAZA_BASE),
    areas: AREAS,
    areaCenters: AREA_CENTERS,
    areaHalfMeters: AREA_HALF_METERS,
    areaTotals: AREA_TOTALS,
    sludgeZones: SLUDGE.thickness.length,
    sludgeThickness: SLUDGE.thickness,
    repairs: REPAIRS,
    shops: SHOPS,
  };
}

/** Uma região de fora: o chão e as paredes vêm do mapa; o conteúdo entra nos tópicos 186 e 191. */
function outside(
  id: RegionId,
  layout: RegionLayout,
  content: {
    areas: readonly AreaRules[];
    totals: readonly number[];
    thickness: readonly number[];
  } = { areas: [], totals: [], thickness: [] },
): RegionData {
  const grid = layout.areas;
  return {
    id,
    layout,
    gate: layout.gate,
    ground: createGround(layout),
    obstacles: createObstacles(layout),
    areas: content.areas,
    areaCenters: grid.map((area) => area.center),
    areaHalfMeters: (grid[0]?.sizeMeters ?? 0) / 2,
    areaTotals: content.totals,
    sludgeZones: grid.length + 1,
    sludgeThickness: [...grid.map((_, i) => content.thickness[i] ?? 1), REST_THICKNESS],
    repairs: [],
    shops: [],
  };
}

const DATA: Readonly<Record<RegionId, RegionData>> = {
  plaza: plaza(),
  market: outside('market', MARKET_LAYOUT, {
    areas: MARKET_AREAS,
    totals: MARKET_AREA_TOTALS,
    thickness: MARKET_AREAS.map(
      (rules) => SLUDGE.thickness[AREAS.findIndex((a) => a.id === rules.id)] ?? 1,
    ),
  }),
  park: outside('park', PARK_LAYOUT),
};

export const regionData = (id: RegionId): RegionData => DATA[id];
export const regionIds = REGION_IDS;
/** A água da região, para quem desenha. */
export const regionLowArea = (id: RegionId) => getLowArea(DATA[id].layout);

/** Os dados da região em que a pessoa está. */
export const dataOf = (state: { region: RegionId }): RegionData => DATA[state.region];
