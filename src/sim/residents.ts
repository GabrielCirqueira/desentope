import {
  GATHER_OFFSETS,
  RESIDENT,
  RESIDENTS,
  type ResidentId,
  STOPS_BY_REGION,
} from '../config/residents';
import { REVIVAL } from '../config/revival';
import type { GameState } from './state';

export interface ResidentPose {
  x: number;
  z: number;
  moving: boolean;
  /** Para onde olha, em radianos (0 = para +z). */
  facing: number;
}

/** Quem já chegou à praça, pela regra de cada um (tópico 170). */
export function residentArrived(state: GameState, id: ResidentId): boolean {
  const { revival } = state;
  // Na feira todos vêm quando a primeira barraca é montada.
  if (state.region !== 'plaza') return revival.repaired.some(Boolean);
  switch (id) {
    case 'cida':
      return state.playSeconds >= RESIDENT.cidaArrivalSeconds;
    case 'jorge':
      return revival.repaired.some(Boolean);
    case 'manoel':
      return revival.shopOpen[0] === true;
    case 'leo':
      return state.areas[1]?.done === true;
  }
}

const SEGMENT = (state: GameState, index: number) => {
  const rules = RESIDENTS[index];
  if (!rules) return { ax: 0, az: 0, bx: 0, bz: 0, length: 1 };
  const [[ax, az], [bx, bz]] =
    state.region === 'plaza' ? rules.stops : STOPS_BY_REGION[state.region][rules.id];
  return { ax, az, bx, bz, length: Math.max(0.1, Math.hypot(bx - ax, bz - az)) };
};

/** O final: parado em volta da fonte, olhando para ela. */
function gathered(id: ResidentId): ResidentPose {
  const [dx, dz] = GATHER_OFFSETS[id];
  const { x, z } = REVIVAL.fountain;
  return { x: x + dx, z: z + dz, moving: false, facing: Math.atan2(-dx, -dz) };
}

/** Onde o morador está agora: anda entre as duas paradas e espera em cada uma. */
export function residentPose(state: GameState, id: ResidentId): ResidentPose | null {
  if (state.finished && state.region === 'plaza') return gathered(id);
  if (!residentArrived(state, id)) return null;
  const index = RESIDENTS.findIndex((rules) => rules.id === id);
  const { ax, az, bx, bz, length } = SEGMENT(state, index);
  const walk = length / RESIDENT.walkMetersPerSecond;
  const { request } = state.revival;
  const frozen = request.stage !== 'none' && request.giver === id;
  const cycle = 2 * (RESIDENT.pauseSeconds + walk);
  const t = frozen ? 0 : (state.playSeconds + index * 17) % cycle;
  let along: number;
  let moving = false;
  let forward = true;
  if (t < RESIDENT.pauseSeconds) along = 0;
  else if (t < RESIDENT.pauseSeconds + walk) {
    along = (t - RESIDENT.pauseSeconds) / walk;
    moving = true;
  } else if (t < 2 * RESIDENT.pauseSeconds + walk) along = 1;
  else {
    along = 1 - (t - 2 * RESIDENT.pauseSeconds - walk) / walk;
    moving = true;
    forward = false;
  }
  const dir = Math.atan2(bx - ax, bz - az);
  return {
    x: ax + (bx - ax) * along,
    z: az + (bz - az) * along,
    moving,
    facing: forward ? dir : dir + Math.PI,
  };
}

/** Quem está pedindo ou já pediu o chamado de agora. */
export const requestGiver = (state: GameState): ResidentId | null => state.revival.request.giver;
