import type { UpgradeLevels } from '#configuracao/comercio/melhorias';
import { SAVE } from '#configuracao/partida/salvamento';
import type { RareId } from '#configuracao/raros/raros';
import { getWaterLevel } from '#regras/agua/agua';
import type { RunStats } from '#regras/conquistas/resumo-da-partida';
import type { CartState } from '#regras/feira/carrinho';
import type { ToolsState } from '#regras/ferramentas/comum/posse-e-troca';
import type { RakeLoad } from '#regras/ferramentas/rastelo/rastelo';
import { type FinaleStage, startFinale } from '#regras/final/final';
import { canStandAt, createPlayerPose, type PlayerPose } from '#regras/jogador/jogador';
import type { Target } from '#regras/lixo/alvos/alvos';
import { followFocus } from '#regras/lixo/alvos/usar';
import { wasTouched } from '#regras/lixo/areas/area-presa';
import { allAreasDone, isAreaReady } from '#regras/lixo/areas/area-pronta';
import { createAreas } from '#regras/lixo/areas/areas';
import { decodeSludge, encodeSludge } from '#regras/lodo/lodo-compactado';
import { createInitialState, createPlacedTargets, type GameState } from '#regras/partida/estado';
import type { RevivalState } from '#regras/reabertura/reabertura';
import { dataOf } from '#regras/regioes/dados-da-regiao';
import { loadRegions, type SavedRegions, saveRegions, slotOf } from '#regras/regioes/regioes';

/** O que falta de cada alvo: peças, o dano da peça da vez e, no monte lavado, o quanto. */
export type SavedTarget = [piecesLeft: number, damage: number, wash?: number];
/** Um solto que saiu do lugar (varrido): índice, x, y e z. */
export type MovedTarget = [index: number, x: number, y: number, z: number];

/** Só o necessário para retomar a partida. O que é calculado ou sorteado pela semente não entra. */
export interface Snapshot {
  seed: number;
  bigSwapped?: boolean;
  /** As mudas regadas, pelo índice do conserto do parque. */
  watered?: number[];
  /** Mapa em que a semente vale; outro mapa sorteia alvos em outros lugares. */
  mapVersion: number;
  targets: SavedTarget[];
  /** A grade do lodo, comprimida; vazio: praça toda suja. */
  sludge: string;
  moved: MovedTarget[];
  money: number;
  levels: UpgradeLevels;
  /** As ferramentas de gari: nível de cada uma e a que está na mão. */
  tools: ToolsState;
  /** Consertos, lojas, chamado em andamento e Caramelo. */
  revival: RevivalState;
  backpack: number[];
  /** As folhas presas no rastelo; partida antiga não tem. */
  rakeLoad?: RakeLoad;
  /** O carrinho da feira com o que leva; partida antiga não tem. */
  cart?: Pick<CartState, 'x' | 'z' | 'yaw' | 'load'>;
  raresFound: RareId[];
  /** Só a etapa: fechar no meio volta ao começo dela. */
  finaleStage: FinaleStage;
  stats: RunStats;
  player: PlayerPose;
  playSeconds: number;
  done: GameState['done'];
  /** A região de agora e as outras; partida antiga não tem e abre na praça. */
  region?: SavedRegions['region'];
  regionProgress?: SavedRegions['regionProgress'];
  regionsOpen?: SavedRegions['regionsOpen'];
  regions?: SavedRegions['regions'];
}

const round = (value: number, places: number): number => {
  const scale = 10 ** places;
  return Math.round(value * scale) / scale;
};

function saveTarget({ piecesLeft, damage, wash }: Target): SavedTarget {
  const kept = round(damage, 3);
  return wash > 0 ? [piecesLeft, kept, round(wash, 2)] : [piecesLeft, kept];
}

const saveCart = ({ x, z, yaw, load }: CartState): NonNullable<Snapshot['cart']> => ({
  x: round(x, 2),
  z: round(z, 2),
  yaw: round(yaw, 3),
  load: [...load],
});

export function takeSnapshot(state: GameState): Snapshot {
  const start = createPlacedTargets(state.seed);
  const moved: MovedTarget[] = [];
  // A praça vai nos campos de sempre, esteja a pessoa nela ou em outra região.
  const plaza = slotOf(state, 'plaza') ?? {
    targets: state.targets,
    sludge: state.sludge,
    revival: state.revival,
  };
  for (const target of plaza.targets) {
    const origin = start[target.index];
    if (target.kind !== 'loose' || !origin) continue;
    if (origin.x !== target.x || origin.z !== target.z) {
      moved.push([target.index, round(target.x, 2), round(target.y, 2), round(target.z, 2)]);
    }
  }
  return {
    seed: state.seed,
    bigSwapped: state.bigSwapped === true,
    watered: Object.keys(state.watering.watered).map(Number),
    mapVersion: SAVE.mapVersion,
    targets: plaza.targets.map(saveTarget),
    moved,
    sludge: encodeSludge(plaza.sludge),
    money: state.money,
    levels: { ...state.levels },
    tools: structuredClone(state.tools),
    revival: structuredClone(plaza.revival),
    backpack: [...state.backpack],
    rakeLoad: structuredClone(state.rakeLoad),
    cart: saveCart(state.cart),
    raresFound: [...state.raresFound],
    finaleStage: state.finale.stage,
    stats: structuredClone(state.stats),
    player: { ...state.player },
    playSeconds: state.playSeconds,
    done: { ...state.done },
    ...saveRegions(state),
  };
}

/** Tudo limpo e sem etapa: partida salva antes de o final começar, que ganha a cena. */
function resumeFinale(state: GameState): void {
  for (const [index, area] of state.areas.entries()) area.done = isAreaReady(state, index);
  if (allAreasDone(state) && state.finale.stage === 'none') startFinale(state);
  state.finished = false;
}

function applyTargets(state: GameState, snapshot: Snapshot): void {
  for (const [index, [piecesLeft, damage, wash = 0]] of snapshot.targets.entries()) {
    const target = state.targets[index];
    if (target) Object.assign(target, { piecesLeft, damage, wash });
  }
  for (const [index, x, y, z] of snapshot.moved) {
    const target = state.targets[index];
    if (target) Object.assign(target, { x, y, z });
  }
  state.areas = createAreas(dataOf(state), state.targets);
  state.lockLifted = wasTouched(state.targets);
}

export function restoreState(snapshot: Snapshot): GameState {
  const state = createInitialState(snapshot.seed);
  for (const index of snapshot.watered ?? []) state.watering.watered[index] = true;
  // Partida de antes da troca continua com os objetos que tinha.
  if (!snapshot.bigSwapped) {
    const before = createPlacedTargets(snapshot.seed);
    for (const target of state.targets) target.model = before[target.index]?.model ?? target.model;
    state.bigSwapped = false;
  }
  const {
    finaleStage,
    done,
    targets: _targets,
    moved: _moved,
    sludge,
    watered: _watered,
    region,
    regionProgress,
    regionsOpen,
    regions,
    cart,
    ...saved
  } = structuredClone(snapshot);
  Object.assign(state, saved);
  Object.assign(state.cart, cart);
  state.done = { ...state.done, ...done };
  state.finale = { stage: finaleStage, seconds: 0 };
  applyTargets(state, snapshot);
  state.sludge = decodeSludge(dataOf(state), sludge, state.targets);
  const first = Math.max(
    0,
    state.areas.findIndex((area) => !area.done),
  );
  followFocus(state, first, 0);
  resumeFinale(state);
  state.waterMeters = getWaterLevel(state);
  loadRegions(state, { region, regionProgress, regionsOpen, regions });
  // Uma posição onde não dá para ficar volta ao ponto de partida.
  if (!canStandAt(dataOf(state), state.player.x, state.player.z)) state.player = createPlayerPose();
  state.previousPlayer = { ...state.player };
  return state;
}
