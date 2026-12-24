import { HANDS } from '../config/tools';
import type { GameEvent } from './events';
import type { GameState } from './state';
import { collectNearby } from './target-grid';
import { useByTool } from './use';

const candidates: number[] = [];

/** O solto mais perto, até o alcance, à frente da pessoa; -1 se não há. */
function nearestLoose(state: GameState): number {
  const { x, z, yaw } = state.player;
  const forwardX = -Math.sin(yaw);
  const forwardZ = -Math.cos(yaw);
  collectNearby(state.targets, x, z, candidates);
  let best = -1;
  let bestDistance: number = HANDS.reachMeters;
  for (const index of candidates) {
    const target = state.targets[index];
    if (target?.kind !== 'loose' || target.piecesLeft === 0) continue;
    const dx = target.x - x;
    const dz = target.z - z;
    const distance = Math.hypot(dx, dz);
    const ahead =
      distance < 1e-6 || (dx * forwardX + dz * forwardZ) / distance >= HANDS.minForwardDot;
    if (ahead && distance <= bestDistance) {
      best = index;
      bestDistance = distance;
    }
  }
  return best;
}

/** Mãos vazias: pega um solto à frente. Devolve se pegou algo. */
export function useHands(state: GameState, dtSeconds: number, events: GameEvent[]): boolean {
  const target = state.targets[nearestLoose(state)];
  if (!target) return false;
  const from = events.length;
  useByTool(state, target, dtSeconds, events);
  return events.length > from;
}
