import { PLAYER } from '../config/player';
import type { Action } from './actions';
import { pickTarget } from './aim-target';
import { blocksAt, recoilBigObjects } from './big-objects';
import type { GameEvent } from './events';
import { isNearPlug, skipFinale, updateFinale } from './finale';
import { GROUND } from './ground';
import { rememberActions } from './hints';
import { getNearbyInteraction } from './interactions';
import { copyPose, turnPlayer, walkPlayer } from './player';
import { announceRares } from './rares';
import { recordActivity, recordMovement, recordRun } from './run-summary';
import { sellAll } from './selling';
import type { GameState } from './state';
import { getStats } from './stats';
import { updateSweep } from './sweep';
import { buyUpgrade } from './upgrades';
import { updateUse } from './use';
import { getPlazaWaterMeters, settleWater } from './water';

/** Com a água acima de 20 cm sobre o chão, a pessoa anda 20% mais devagar. */
function waterFactor(state: GameState): number {
  const ground = GROUND.heightAt(state.player.x, state.player.z) ?? 0;
  return getPlazaWaterMeters(state) - ground > PLAYER.slowWaterDepthMeters
    ? PLAYER.waterSpeedFactor
    : 1;
}

function updatePlayer(state: GameState, actions: readonly Action[], dt: number): void {
  copyPose(state.player, state.previousPlayer);
  state.running = false;
  for (const action of actions) {
    if (action.type === 'look') turnPlayer(state.player, action.x, action.y);
    if (action.type === 'move') {
      const stats = getStats(state.levels);
      const speed = action.run ? stats.runMetersPerSecond : stats.walkMetersPerSecond;
      walkPlayer(
        state.player,
        action.x,
        action.y,
        speed * waterFactor(state) * dt,
        blocksAt(state),
      );
      state.running ||= action.run === true;
    }
  }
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
  recordMovement(state, dtSeconds);
  state.sweeping = actions.some((action) => action.type === 'sweep');
  updateSweep(state, state.sweeping);
  const held = actions.some((action) => action.type === 'use');
  // Segurar o botão olhando para outro lado não usa nada.
  state.aimTarget = pickTarget(state, held);
  recordActivity(state, held, dtSeconds);
  updateUse(state, held, dtSeconds, events);
  recoilBigObjects(state, held, dtSeconds);
  announceRares(state, events);
  updateFinale(state, held && isNearPlug(state), dtSeconds, events);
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
