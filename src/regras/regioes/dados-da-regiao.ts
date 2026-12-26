// Os dados de cada região (lote 10, tópico 184): o que as regras leem pela região do estado, em
// vez de constantes da praça. A praça recebe exatamente os valores de sempre; a feira e o parque
// recebem o mapa próprio e ficam sem alvos, consertos e lojas até os tópicos 186 e 191.

import { MARKET_AREA_TOTALS, MARKET_AREAS } from '#configuracao/feira/areas-da-feira';
import { INTERACTIONS, STATION_USE } from '#configuracao/jogador/pontos-de-uso';
import { AREA_TOTALS, AREAS, type AreaRules } from '#configuracao/lixo/areas-da-praca';
import { AREA_CENTERS, AREA_HALF_METERS } from '#configuracao/lixo/espalhamento';
import { SLUDGE } from '#configuracao/lodo/lodo';
import { PARK_AREA_TOTALS, PARK_AREAS } from '#configuracao/parque/areas-do-parque';
import { REPAIRS, type RepairRules } from '#configuracao/reabertura/consertos';
import { SHOPS, type ShopRules } from '#configuracao/reabertura/lojas';
import { getLowArea, type Layout, modelOfPath, PLAZA_BASE } from '#configuracao/regioes/mapa';
import {
  type Gate,
  MARKET_LAYOUT,
  PARK_LAYOUT,
  REGION_IDS,
  type RegionId,
  type RegionLayout,
  SLOT_ACTIONS,
} from '#configuracao/regioes/regioes';
import { createGround, type Ground } from '#regras/jogador/chao';
import { createObstacles, type Obstacles } from '#regras/jogador/obstaculos';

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
  /** Onde se vende, se compra e se olha a prateleira nesta região. */
  stations: readonly Station[];
}

export interface Station {
  kind: 'dumpster' | 'shop' | 'shelf';
  x: number;
  z: number;
  radiusMeters: number;
}

/** Caçamba e barraca do mapa de uma região de fora, com o ponto onde a pessoa fica de frente. */
function stationsOf(layout: Layout): Station[] {
  const out: Station[] = [];
  for (const item of layout.items) {
    const name: string = item.model;
    const kind = name.endsWith('dumpster') ? 'dumpster' : name.endsWith('shop') ? 'shop' : null;
    if (kind === null) continue;
    out.push({
      kind,
      x: item.position[0] + Math.sin(item.rotationY) * STATION_USE.standMeters,
      z: item.position[2] + Math.cos(item.rotationY) * STATION_USE.standMeters,
      radiusMeters:
        kind === 'dumpster' ? STATION_USE.dumpsterRadiusMeters : STATION_USE.shopRadiusMeters,
    });
  }
  return out;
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
    stations: [
      { kind: 'dumpster', ...INTERACTIONS.dumpster },
      { kind: 'dumpster', ...INTERACTIONS.dumpsterNorth },
      { kind: 'shop', ...INTERACTIONS.shop },
      { kind: 'shelf', ...INTERACTIONS.shelf },
    ],
  };
}

/** Os lugares vazios do mapa com ação `assemble` viram consertos sem peça quebrada. */
function stallsOf(layout: RegionLayout): RepairRules[] {
  const out: RepairRules[] = [];
  for (const slot of layout.slots) {
    const action = SLOT_ACTIONS[slot.id];
    if (!action) continue;
    const whole = modelOfPath(slot.model) ?? 'stall-fruit';
    out.push({
      broken: whole,
      whole,
      nameKey: action.nameKey,
      x: slot.position[0],
      z: slot.position[2],
      rotationY: slot.rotationY,
      priceDollars: action.priceDollars,
      assemble: true,
      plant: action.plant === true,
      slotId: slot.id,
    });
  }
  return out;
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
    repairs: stallsOf(layout),
    shops: [],
    stations: stationsOf(layout),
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
  park: outside('park', PARK_LAYOUT, {
    areas: PARK_AREAS,
    totals: PARK_AREA_TOTALS,
    thickness: PARK_AREAS.map(
      (rules) => SLUDGE.thickness[AREAS.findIndex((a) => a.id === rules.id)] ?? 1,
    ),
  }),
};

export const regionData = (id: RegionId): RegionData => DATA[id];
export const regionIds = REGION_IDS;
/** A água da região, para quem desenha. */
export const regionLowArea = (id: RegionId) => getLowArea(DATA[id].layout);

/** Os dados da região em que a pessoa está. */
export const dataOf = (state: { region: RegionId }): RegionData => DATA[state.region];
