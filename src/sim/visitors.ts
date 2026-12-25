// Onde está quem senta ou corre no parque.
import { PARK_LIFE, PARK_SEATS, type Seat, VISITORS } from '../config/visitors';
import { isCleanAround } from './repairs';
import type { ResidentPose } from './residents';
import type { GameState } from './state';

function seated(state: GameState, seat: Seat): ResidentPose | null {
  if (!isCleanAround(state, seat.table[0], seat.table[1], PARK_LIFE.cleanMeters)) return null;
  const { x, z, facing, liftMeters } = seat;
  return { x, z, facing, moving: false, sitting: true, seatLift: liftMeters };
}

/** O Seu Jorge no xadrez e a Dona Cida no piquenique, quando a mesa está limpa. */
export function seatedResident(state: GameState, id: string): ResidentPose | null {
  if (id === 'jorge') return seated(state, PARK_SEATS.jorge);
  return id === 'cida' ? seated(state, PARK_SEATS.cida) : null;
}

/** Quem veio passear no parque: vem quando a primeira árvore ou canteiro está plantado. */
export function visitorPose(state: GameState, index: number): ResidentPose | null {
  const visitor = VISITORS[index];
  if (!visitor || state.region !== 'park' || !state.revival.repaired.some(Boolean)) return null;
  return seated(state, visitor.seat);
}

/** O Léo dá voltas correndo no coreto. */
export function circlingPose(seconds: number): ResidentPose {
  const { radiusMeters, metersPerSecond } = PARK_LIFE.runner;
  const angle = (seconds * metersPerSecond) / radiusMeters;
  return {
    x: Math.sin(angle) * radiusMeters,
    z: Math.cos(angle) * radiusMeters,
    moving: true,
    running: true,
    facing: angle + Math.PI / 2,
  };
}
