import { PICK_UP } from '#configuracao/lixo/soltos';
import { cartRoom } from '#regras/feira/carrinho';
import { applyDamage, type Power } from '#regras/lixo/alvos/alvos';
import { collectNearby } from '#regras/lixo/alvos/grade-de-alvos';
import { getFreeSpace } from '#regras/lixo/mochila/mochila';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';

const nearby: number[] = [];
const batch: number[] = [];

/** Os soltos que saem juntos: o mirado e, se ele está num punhado, todo o punhado. */
function gather(state: GameState, index: number, radiusMeters: number): number[] {
  batch.length = 0;
  const target = state.targets[index];
  if (!target) return batch;
  collectNearby(state.targets, target.x, target.z, nearby);
  for (const other of nearby) {
    const candidate = state.targets[other];
    if (candidate?.kind !== 'loose' || candidate.piecesLeft === 0) continue;
    const near = Math.hypot(candidate.x - target.x, candidate.z - target.z) <= radiusMeters;
    if (near) batch.push(other);
  }
  // Só vale como punhado a partir de certo número; menos que isso, só o mirado.
  if (batch.length >= PICK_UP.clumpMinPieces) return batch;
  batch.length = 0;
  batch.push(index);
  return batch;
}

/**
 * Cata o solto mirado, ou todo o punhado em que ele está, até a mochila encher. Devolve quantas
 * peças saíram. Com a mochila cheia, avisa uma vez e não tira nada.
 */
export function pickUp(state: GameState, index: number, power: Power, events: GameEvent[]): number {
  let room = getFreeSpace(state, power.capacity) + cartRoom(state);
  if (room === 0) {
    events.push({ type: 'backpackFull' });
    return 0;
  }
  let taken = 0;
  const radius = Math.max(power.reachMeters, PICK_UP.clumpMinRadiusMeters);
  for (const other of gather(state, index, radius)) {
    if (room === 0) break;
    const count = applyDamage(state, other, power, events);
    room -= count;
    taken += count;
  }
  return taken;
}
