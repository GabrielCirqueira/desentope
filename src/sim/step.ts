import { TIMING } from '../config/timing';
import { UPGRADES } from '../config/upgrades';
import type { Action } from './actions';
import { applyPull } from './clog';
import type { GameEvent } from './events';
import type { GameState } from './state';

function updatePull(state: GameState, held: boolean, dt: number, events: GameEvent[]): void {
  state.pullCooldownSeconds -= dt;
  if (!held) {
    state.pullCooldownSeconds = Math.max(state.pullCooldownSeconds, 0);
    return;
  }
  if (state.pullCooldownSeconds > 1e-9) return;
  applyPull(
    state,
    { strength: UPGRADES.strength.baseValue, capacity: UPGRADES.backpack.baseValue },
    events,
  );
  // Guarda o atraso de até um passo, para o ritmo não cair por arredondamento.
  const carry = Math.max(state.pullCooldownSeconds, -TIMING.stepSeconds);
  state.pullCooldownSeconds = 1 / UPGRADES.speed.baseValue + carry;
}

/** Único lugar que muda o estado. `events` é esvaziada e devolvida, para ser reaproveitada. */
export function step(
  state: GameState,
  actions: readonly Action[],
  dtSeconds: number,
  events: GameEvent[] = [],
): GameEvent[] {
  events.length = 0;
  const pulling = actions.some((action) => action.type === 'pull');
  updatePull(state, pulling, dtSeconds, events);
  return events;
}
