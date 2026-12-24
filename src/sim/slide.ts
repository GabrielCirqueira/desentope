import { PLAYER } from '../config/player';
import { getFreeSpace } from './backpack';
import type { GameEvent } from './events';
import type { GameState } from './state';
import { getStats } from './stats';
import { collectNearby } from './target-grid';
import { useTargetOnce } from './use';

const nearby: number[] = [];

/** Deslizar por cima de soltos cata os que couberem na mochila, sem precisar mirar. */
export function collectWhileSliding(state: GameState, events: GameEvent[]): void {
  if (state.motion.slideSeconds <= 0) return;
  const { player, targets } = state;
  const { capacity } = getStats(state.levels);
  collectNearby(targets, player.x, player.z, nearby);
  for (const index of nearby) {
    if (getFreeSpace(state, capacity) === 0) return;
    const target = targets[index];
    if (target?.kind !== 'loose' || target.piecesLeft === 0) continue;
    const reach = Math.hypot(target.x - player.x, target.z - player.z);
    if (reach <= PLAYER.slidePickMeters) useTargetOnce(state, target, events);
  }
}
