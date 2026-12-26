// As regiões nas regras (lote 10, tópico 182): em que região a pessoa está e quando as outras abrem.
// Por enquanto só a praça existe como lugar jogável; as outras duas têm mapa e regras de abertura,
// mas o estado delas (lodo, alvos, áreas) ainda não nasce (tópicos 186 e 191).
import { PLAYER_START } from '#configuracao/jogador/corpo';
import {
  getRegion,
  PLAZA_PORTALS,
  PORTAL,
  REGION_ENTRY,
  REGIONS,
  type RegionId,
} from '#configuracao/regioes/regioes';
import { cartAvailable, parkCartAtPlayer } from '#regras/feira/carrinho';
import { createTargets, type Target } from '#regras/lixo/alvos/alvos';
import { type AreaState, createAreas } from '#regras/lixo/areas/areas';
import { placeTargets } from '#regras/lixo/espalhamento/espalhar';
import { createSludge, recount, type Sludge } from '#regras/lodo/lodo';
import { decodeSludge, encodeSludge } from '#regras/lodo/lodo-compactado';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';
import { createRevival, type RevivalState } from '#regras/reabertura/reabertura';
import { regionData } from '#regras/regioes/dados-da-regiao';

/** Quantas áreas da região já estão prontas. Só a região atual tem estado vivo. */
export function areasDone(state: GameState, id: RegionId): number {
  if (id !== state.region) return state.regionProgress[id] ?? 0;
  return state.areas.filter((area) => area.done).length;
}

/** A região está aberta quando a pessoa já pagou a abertura (a praça abre no começo). */
export function isRegionOpen(state: GameState, id: RegionId): boolean {
  return getRegion(id).open === null || state.regionsOpen.includes(id);
}

export type GateStage = 'locked' | 'need' | 'ready' | 'enter';

/**
 * Quanto o portão cobra agora. Com a região anterior toda limpa não há mais de onde ganhar: ele
 * fica com o que a pessoa tem, para ninguém ficar sem saída (F41).
 */
export function gatePrice(state: GameState, id: RegionId): number {
  const rule = getRegion(id).open;
  if (!rule) return 0;
  const spent = areasDone(state, rule.from) >= getRegion(rule.from).areaCount;
  return spent ? Math.min(rule.moneyDollars, Math.floor(state.money)) : rule.moneyDollars;
}

/** Em que pé está o portão: falta limpar, falta dinheiro, pode pagar ou já dá para entrar. */
export function gateStage(state: GameState, id: RegionId): GateStage {
  if (isRegionOpen(state, id)) return 'enter';
  const rule = getRegion(id).open;
  if (!rule) return 'enter';
  if (areasDone(state, rule.from) < rule.areasDone) return 'locked';
  return state.money >= gatePrice(state, id) ? 'ready' : 'need';
}

/** Quantas áreas faltam limpar para a região poder abrir. */
export function areasMissing(state: GameState, id: RegionId): number {
  const rule = getRegion(id).open;
  return rule ? Math.max(0, rule.areasDone - areasDone(state, rule.from)) : 0;
}

/** Paga a abertura. Só vale com o portão pronto; o dinheiro sai uma vez. */
export function openRegion(state: GameState, id: RegionId, events: GameEvent[]): boolean {
  if (gateStage(state, id) !== 'ready') return false;
  state.money -= gatePrice(state, id);
  state.regionsOpen.push(id);
  events.push({ type: 'regionOpened', region: id });
  return true;
}

/** O portão ao alcance e para onde ele leva: na praça, os dois; fora dela, a volta. */
export function nearbyPortal(state: GameState): RegionId | null {
  const { player } = state;
  const near = (x: number, z: number): boolean =>
    Math.hypot(player.x - x, player.z - z) <= PORTAL.reachMeters;
  if (state.region === 'plaza') {
    return PLAZA_PORTALS.find((portal) => near(portal.x, portal.z))?.to ?? null;
  }
  const { gate } = regionData(state.region);
  if (gate === null) return null;
  return near(gate.position[0], gate.position[2]) ? gate.to : null;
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
  regionsOpen: RegionId[];
  regions: Partial<Record<RegionId, SavedRegion>>;
}

const takeSlot = (state: GameState): RegionSlot => ({
  areas: state.areas,
  targets: state.targets,
  sludge: state.sludge,
  revival: state.revival,
});

/** Região que ninguém visitou: sem alvos nem lodo até os tópicos 186 e 191 a encherem. */
function createSlot(id: RegionId, seed: number): RegionSlot {
  const data = regionData(id);
  const targets = createTargets(data);
  placeTargets(data, targets, seed);
  const sludge = createSludge(data, targets);
  // Uma região sem áreas nasce limpa.
  if (data.areas.length === 0) {
    sludge.cells.fill(0);
    recount(sludge);
  }
  return { areas: createAreas(data, targets), targets, sludge, revival: createRevival(data) };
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
  return {
    region: state.region,
    regionProgress: { ...state.regionProgress },
    regionsOpen: [...state.regionsOpen],
    regions,
  };
}

/** Devolve ao estado as regiões do arquivo e põe a pessoa de volta onde estava. */
export function loadRegions(
  state: GameState,
  saved: { [K in keyof SavedRegions]?: SavedRegions[K] | undefined },
): void {
  state.regionProgress = { ...saved.regionProgress };
  state.regionsOpen = [...(saved.regionsOpen ?? [])];
  for (const [id, region] of Object.entries(saved.regions ?? {}) as [RegionId, SavedRegion][]) {
    // Partida antiga não tem `wash` nem `material`: o material volta do mesmo sorteio.
    const fresh = createSlot(id, state.seed).targets;
    const targets = region.targets.map((target) => ({
      ...target,
      wash: target.wash ?? 0,
      material: target.material ?? fresh[target.index]?.material ?? 'leaves',
    }));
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
  const previousRate = state.revival.incomeRate;
  state.regionProgress[state.region] = areasDone(state, state.region);
  state.regionSlots[state.region] = takeSlot(state);
  Object.assign(state, state.regionSlots[id] ?? createSlot(id, state.seed));
  delete state.regionSlots[id];
  state.region = id;
  if (!restoring) {
    state.revival.lastMoney = state.money;
    if (state.revival.incomeRate === 0) state.revival.incomeRate = previousRate;
  }
  // Ao reabrir o jogo a pessoa fica onde o arquivo diz, não no portão.
  if (!restoring) placeAtGate(state, id);
  if (cartAvailable(state)) parkCartAtPlayer(state);
  else state.cart.held = false;
  state.aimTarget = -1;
  state.aimSeconds = 0;
  return true;
}
