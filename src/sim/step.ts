import { TIMING } from '../config/timing';
import type { Action } from './actions';
import { aimAtPile } from './aim';
import { applyPull } from './clog';
import type { GameEvent } from './events';
import { skipFinale, updateFinale } from './finale';
import { rememberActions } from './hints';
import { getNearbyInteraction } from './interactions';
import { getPlatformHeight, settleWater } from './platform-height';
import { copyPose, settlePlayer, turnPlayer, walkPlayer } from './player';
import { recordRun } from './run-summary';
import { sellAll } from './selling';
import type { GameState } from './state';
import { getStats } from './stats';
import { buyUpgrade } from './upgrades';

function updatePull(state: GameState, held: boolean, dt: number, events: GameEvent[]): void {
  state.pullCooldownSeconds -= dt;
  if (!held) {
    state.pullCooldownSeconds = Math.max(state.pullCooldownSeconds, 0);
    return;
  }
  if (state.pullCooldownSeconds > 1e-9) return;
  const { strength, capacity, pullsPerSecond } = getStats(state.levels);
  applyPull(state, { strength, capacity }, events);
  // Guarda o atraso de até um passo, para o ritmo não cair por arredondamento.
  const carry = Math.max(state.pullCooldownSeconds, -TIMING.stepSeconds);
  state.pullCooldownSeconds = 1 / pullsPerSecond + carry;
}

function updatePlayer(state: GameState, actions: readonly Action[], dt: number): void {
  copyPose(state.player, state.previousPlayer);
  const ground = { platform: getPlatformHeight(state), dry: state.finale.stage === 'done' };
  for (const action of actions) {
    if (action.type === 'look') turnPlayer(state.player, action.x, action.y);
    if (action.type === 'move') {
      const meters = getStats(state.levels).walkMetersPerSecond * dt;
      walkPlayer(state.player, action.x, action.y, meters, ground);
    }
  }
  settlePlayer(state.player, ground);
}

/** Único lugar que muda o estado. `events` é esvaziada e devolvida, para ser reaproveitada. */
export function step(
  state: GameState,
  actions: readonly Action[],
  dtSeconds: number,
  events: GameEvent[] = [],
): GameEvent[] {
  events.length = 0;
  if (!state.finished) state.playSeconds += dtSeconds;
  settleWater(state, dtSeconds);
  updatePlayer(state, actions, dtSeconds);
  // Segurar o botão olhando para outro lado não puxa nada.
  const pulling = actions.some((action) => action.type === 'pull') && aimAtPile(state);
  updatePull(state, pulling, dtSeconds, events);
  updateFinale(state, pulling, dtSeconds, events);
  for (const action of actions) {
    // Vender só vale diante da coleta.
    if (action.type === 'sell' && getNearbyInteraction(state) === 'dumpster') {
      sellAll(state, events);
    }
    if (action.type === 'buyUpgrade') buyUpgrade(state, action.upgrade, events);
    if (action.type === 'openCollection') state.done.collection = true;
    if (action.type === 'skipFinale') skipFinale(state, events);
  }
  rememberActions(state, events);
  recordRun(state, events);
  return events;
}
