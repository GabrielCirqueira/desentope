// As regiões nas regras (lote 10, tópico 182): em que região a pessoa está e quando as outras abrem.
// Por enquanto só a praça existe como lugar jogável; as outras duas têm mapa e regras de abertura,
// mas o estado delas (lodo, alvos, áreas) ainda não nasce (tópicos 186 e 191).
import { PLAYER_START } from '../config/player';
import { getRegion, REGION_ENTRY, REGIONS, type RegionId } from '../config/regions';
import type { AreaState } from './areas';
import { regionData } from './region-data';
import { createRevival, type RevivalState } from './revival';
import { createSludge, recount, type Sludge } from './sludge';
import { decodeSludge, encodeSludge } from './sludge-code';
import type { GameState } from './state';
import type { Target } from './targets';

/** Quantas áreas da região já estão prontas. Só a região atual tem estado vivo. */
export function areasDone(state: GameState, id: RegionId): number {
  if (id !== state.region) return state.regionProgress[id] ?? 0;
  return state.areas.filter((area) => area.done).length;
}

/** A região abre quando a anterior tem áreas prontas o bastante e o dinheiro cobre a abertura. */
export function isRegionOpen(state: GameState, id: RegionId): boolean {
  const rule = getRegion(id).open;
  if (!rule) return true;
  return areasDone(state, rule.from) >= rule.areasDone && state.money >= rule.moneyDollars;
}

export const openRegions = (state: GameState): RegionId[] =>
  REGIONS.filter((region) => isRegionOpen(state, region.id)).map((region) => region.id);

/** O que pertence a uma região e fica guardado enquanto a pessoa está em outra (tópico 184). */
export interface RegionSlot {
  areas: AreaState[];
  targets: Target[];
  sludge: Sludge;
  revival: RevivalState;
}

/** O que cada região guarda no arquivo salvo: o mesmo, com o lodo comprimido. */
export interface SavedRegion {
  areas: AreaState[];
  // TODO(186): com alvos de verdade, guardar só peças e dano, como a praça.
  targets: Target[];
  sludge: string;
  revival: RevivalState;
}

/** Tudo que o arquivo salvo leva sobre regiões. A praça fica nos campos de sempre. */
export interface SavedRegions {
  region: RegionId;
  regionProgress: Partial<Record<RegionId, number>>;
  regions: Partial<Record<RegionId, SavedRegion>>;
}

const takeSlot = (state: GameState): RegionSlot => ({
  areas: state.areas,
  targets: state.targets,
  sludge: state.sludge,
  revival: state.revival,
});

/** Região que ninguém visitou: sem alvos nem lodo até os tópicos 186 e 191 a encherem. */
function createEmptySlot(id: RegionId): RegionSlot {
  const sludge = createSludge(regionData(id), []);
  // TODO(186): sem lodo até a feira ganhar o dela, e o parque no 191.
  sludge.cells.fill(0);
  recount(sludge);
  return { areas: [], targets: [], sludge, revival: createRevival(regionData(id)) };
}

/**
 * Guarda a região de agora e põe a outra no lugar. Devolve falso se a região não está aberta ou
 * é a mesma. O resto do jogo (dinheiro, mochila, ferramentas, níveis) não muda de lugar.
 */
/** O portão da região onde se entra; a praça não tem portão ainda (185), então volta ao começo. */
function placeAtGate(state: GameState, id: RegionId): void {
  const { gate } = regionData(id);
  const player = state.player;
  if (gate) {
    // O portão olha para dentro do mapa; a pessoa nasce um pouco à frente dele, olhando para lá.
    const yaw = -gate.rotationY;
    const [x, y, z] = gate.position;
    const step = REGION_ENTRY.stepMeters;
    Object.assign(player, {
      x: x - Math.sin(yaw) * step,
      y,
      z: z - Math.cos(yaw) * step,
      yaw,
      pitch: 0,
    });
  } else {
    Object.assign(player, { ...PLAYER_START, pitch: 0 });
  }
  state.previousPlayer = { ...player };
}

/** O estado de uma região, viva ou guardada; nada fora daqui mexe nas guardadas. */
export function slotOf(state: GameState, id: RegionId): RegionSlot | undefined {
  return id === state.region ? takeSlot(state) : state.regionSlots[id];
}

/** A região de agora e as outras, para o arquivo salvo. A praça vai nos campos de sempre. */
export function saveRegions(state: GameState): SavedRegions {
  const regions: SavedRegions['regions'] = {};
  for (const { id } of REGIONS) {
    const slot = id === 'plaza' ? undefined : slotOf(state, id);
    if (!slot) continue;
    regions[id] = {
      areas: structuredClone(slot.areas),
      targets: structuredClone(slot.targets),
      sludge: encodeSludge(slot.sludge),
      revival: structuredClone(slot.revival),
    };
  }
  return { region: state.region, regionProgress: { ...state.regionProgress }, regions };
}

/** Devolve ao estado as regiões do arquivo e põe a pessoa de volta onde estava. */
export function loadRegions(
  state: GameState,
  saved: { [K in keyof SavedRegions]?: SavedRegions[K] | undefined },
): void {
  state.regionProgress = { ...saved.regionProgress };
  for (const [id, region] of Object.entries(saved.regions ?? {}) as [RegionId, SavedRegion][]) {
    const targets = structuredClone(region.targets);
    state.regionSlots[id] = {
      areas: structuredClone(region.areas),
      targets,
      sludge: decodeSludge(regionData(id), region.sludge, targets),
      revival: structuredClone(region.revival),
    };
  }
  if (saved.region && saved.region !== 'plaza') enterRegion(state, saved.region, true);
}

export function enterRegion(state: GameState, id: RegionId, restoring = false): boolean {
  if (id === state.region || !(restoring || isRegionOpen(state, id))) return false;
  state.regionProgress[state.region] = areasDone(state, state.region);
  state.regionSlots[state.region] = takeSlot(state);
  Object.assign(state, state.regionSlots[id] ?? createEmptySlot(id));
  delete state.regionSlots[id];
  state.region = id;
  // Ao reabrir o jogo a pessoa fica onde o arquivo diz, não no portão.
  if (!restoring) placeAtGate(state, id);
  state.aimTarget = -1;
  state.aimSeconds = 0;
  return true;
}
