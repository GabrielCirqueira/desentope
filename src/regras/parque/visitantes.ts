// Onde está quem senta ou corre no parque.

import { TOY_MOTION } from '#configuracao/parque/movimento-dos-brinquedos';
import { PARK_LIFE, PARK_SEATS, type Seat, VISITORS } from '#configuracao/parque/visitantes';
import type { ResidentPose } from '#regras/moradores/moradores';
import { seesawLift, toyRule, toyWorld } from '#regras/parque/movimento-dos-brinquedos';
import type { GameState } from '#regras/partida/estado';
import { isCleanAround } from '#regras/reabertura/consertos';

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

/** Com a pessoa na gangorra, o Léo senta na outra ponta e sobe quando ela desce. */
export function seesawPartner(state: GameState): ResidentPose | null {
  const { ride } = state.toys;
  if (ride?.id !== TOY_MOTION.seesaw.id || !ride.partner) return null;
  const { id, seatX, partnerSeatMeters } = TOY_MOTION.seesaw;
  const seat = toyWorld(id, { x: -seatX, y: 0, z: 0 });
  return {
    x: seat.x,
    z: seat.z,
    moving: false,
    sitting: true,
    seatLift: partnerSeatMeters - seesawLift(ride.seconds),
    facing: (toyRule(id)?.rotationY ?? 0) + Math.PI / 2,
  };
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
