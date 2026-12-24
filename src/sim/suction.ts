import { PICK_UP, REACH } from '../config/loose';
import type { GameEvent } from './events';
import { pickUp } from './pick-up';
import type { GameState } from './state';
import { collectNearby } from './target-grid';
import type { Power } from './targets';

const nearby: number[] = [];

/** Com Alcance 6 a sucção recolhe os soltos do raio sem a pessoa mirar. */
export const hasSuction = (state: GameState): boolean => state.levels.reach >= REACH.suctionLevel;

/** O solto mais perto dentro do raio, ou -1. */
function nearestLoose(state: GameState, radiusMeters: number): number {
  const { player } = state;
  collectNearby(state.targets, player.x, player.z, nearby);
  let best = -1;
  let bestDistance = radiusMeters;
  for (const index of nearby) {
    const target = state.targets[index];
    if (target?.kind !== 'loose' || target.piecesLeft === 0) continue;
    const distance = Math.hypot(target.x - player.x, target.z - player.z);
    if (distance <= bestDistance) {
      bestDistance = distance;
      best = index;
    }
  }
  return best;
}

/** Um ciclo da sucção: recolhe o solto mais perto (e o punhado dele). Falso se não há nenhum. */
export function suck(state: GameState, power: Power, events: GameEvent[]): boolean {
  const index = nearestLoose(state, power.reachMeters);
  if (index < 0) return false;
  pickUp(state, index, power, events);
  return true;
}

export const SUCTION_SECONDS = 1 / PICK_UP.suctionPerSecond;
