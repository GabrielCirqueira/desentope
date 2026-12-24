import { FINALE, FINALE_VIEW } from '../config/finale';
import { LAYERS } from '../config/layers';
import type { GameEvent } from './events';
import type { GameState } from './state';

export type FinaleStage = 'none' | 'plug' | 'draining' | 'done';

export interface Finale {
  stage: FinaleStage;
  /** No tampão, o quanto já foi puxado; escoando, há quanto tempo. */
  seconds: number;
}

/** A última camada saiu. Só a partida completa tem a cena. */
export function startFinale(state: GameState): void {
  if (state.layerCount === LAYERS.length) state.finale = { stage: 'plug', seconds: 0 };
  else {
    state.finale = { stage: 'done', seconds: 0 };
    state.finished = true;
  }
}

function finish(state: GameState, events: GameEvent[]): void {
  state.finale = { stage: 'done', seconds: 0 };
  state.finished = true;
  events.push({ type: 'finaleEnded' });
}

/** O tampão fica no bueiro do meio; só se solta de perto dele. */
export function isNearPlug({ player }: GameState): boolean {
  const { x, z } = FINALE_VIEW.center;
  return Math.hypot(player.x - x, player.z - z) <= FINALE.plugReachMeters;
}

export function updateFinale(
  state: GameState,
  held: boolean,
  dtSeconds: number,
  events: GameEvent[],
): void {
  const { finale } = state;
  if (finale.stage === 'plug') {
    const change = held ? dtSeconds : -dtSeconds * FINALE.releaseRate;
    finale.seconds = Math.max(0, finale.seconds + change);
    if (finale.seconds < FINALE.holdSeconds) return;
    state.finale = { stage: 'draining', seconds: 0 };
    events.push({ type: 'plugPulled' });
  } else if (finale.stage === 'draining') {
    finale.seconds += dtSeconds;
    if (finale.seconds >= FINALE.drainSeconds) finish(state, events);
  }
}

export function canSkipFinale({ finale }: GameState): boolean {
  return finale.stage === 'draining' && finale.seconds >= FINALE.skipAfterSeconds;
}

export function skipFinale(state: GameState, events: GameEvent[]): void {
  if (canSkipFinale(state)) finish(state, events);
}
