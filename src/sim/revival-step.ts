import { REPAIR } from '../config/repairs';
import type { GameEvent } from './events';
import { getNearbyInteraction } from './interactions';
import { finishRepair, nearbyRepair, repairPrice, repairStage } from './repairs';
import { acceptRequest, offerRequest, trackIncome, updateRequest } from './requests';
import { holdShop, nearbyShop, updateRent } from './shops';
import type { GameState } from './state';

/** Para o que o E segurado serve agora: conserto, porta de loja ou nada. */
function holdTarget(state: GameState): { kind: 'repair' | 'shop' | 'none'; index: number } {
  const repair = nearbyRepair(state);
  if (repair >= 0) return { kind: 'repair', index: repair };
  const shop = nearbyShop(state);
  if (shop >= 0) return { kind: 'shop', index: shop };
  return { kind: 'none', index: -1 };
}

function holdRepair(state: GameState, index: number, dt: number, events: GameEvent[]): void {
  const revival = state.revival;
  const ready = repairStage(state, index) === 'ready' && state.money >= repairPrice(state, index);
  if (!ready) {
    revival.holdSeconds = 0;
    return;
  }
  revival.holdSeconds += dt;
  if (revival.holdSeconds < REPAIR.holdSeconds) return;
  revival.holdSeconds = 0;
  finishRepair(state, index, events);
}

/** Único lugar do lote 9 que muda o estado a cada passo. `holdE`: E segurado. */
export function updateRevival(
  state: GameState,
  holdE: boolean,
  dtSeconds: number,
  events: GameEvent[],
): void {
  const revival = state.revival;
  const pressed = holdE && !revival.held;
  revival.held = holdE;
  trackIncome(state, dtSeconds);
  updateRent(state, dtSeconds, events);
  offerRequest(state, events);
  // Diante da caçamba, da barraca ou da prateleira o E é deles.
  const free = getNearbyInteraction(state) === null;
  const target = free && holdE ? holdTarget(state) : { kind: 'none' as const, index: -1 };
  if (pressed && free) acceptRequest(state, events);
  if (target.kind !== revival.holdKind || target.index !== revival.holdIndex) {
    revival.holdSeconds = 0;
    revival.holdKind = target.kind;
    revival.holdIndex = target.index;
  }
  if (target.kind === 'repair') holdRepair(state, target.index, dtSeconds, events);
  if (target.kind === 'shop') holdShop(state, target.index, dtSeconds, events);
  updateRequest(state, events);
}
