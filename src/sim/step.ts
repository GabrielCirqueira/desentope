import { PLAYER } from '../config/player';
import type { Action } from './actions';
import { pickTarget } from './aim-target';
import { blocksAt, recoilBigObjects } from './big-objects';
import type { GameEvent } from './events';
import { isNearPlug, skipFinale, updateFinale } from './finale';
import { updateFloorTool } from './floor-tool';
import { GROUND } from './ground';
import { rememberActions } from './hints';
import { getNearbyInteraction } from './interactions';
import { type MoveInput, updateMotion } from './motion';
import { copyPose, turnPlayer } from './player';
import { announceRares } from './rares';
import { recordActivity, recordMovement, recordRun } from './run-summary';
import { sellAll } from './selling';
import { collectWhileSliding } from './slide';
import type { GameState } from './state';
import { getStats } from './stats';
import { updateSweep } from './sweep';
import { buyUpgrade } from './upgrades';
import { updateUse } from './use';
import { getPlazaWaterMeters, settleWater } from './water';

/** Com a água acima de 20 cm sobre o chão, a pessoa anda 8% mais devagar. */
function waterFactor(state: GameState): number {
  const ground = GROUND.heightAt(state.player.x, state.player.z) ?? 0;
  return getPlazaWaterMeters(state) - ground > PLAYER.slowWaterDepthMeters
    ? PLAYER.waterSpeedFactor
    : 1;
}

const input: MoveInput = { right: 0, forward: 0, run: false, crouch: false, jump: false };

/** O que a pessoa pediu neste passo: olhar vira na hora, o resto vai para o corpo. */
function readInput(state: GameState, actions: readonly Action[]): MoveInput {
  input.right = 0;
  input.forward = 0;
  input.run = false;
  input.crouch = false;
  input.jump = false;
  for (const action of actions) {
    if (action.type === 'look') turnPlayer(state.player, action.x, action.y);
    if (action.type === 'jump') input.jump = true;
    if (action.type !== 'move') continue;
    input.right = action.x;
    input.forward = action.y;
    input.run = action.run === true;
    input.crouch = action.crouch === true;
  }
  return input;
}

function updatePlayer(
  state: GameState,
  actions: readonly Action[],
  dt: number,
  events: GameEvent[],
): void {
  copyPose(state.player, state.previousPlayer);
  const wanted = readInput(state, actions);
  const stats = getStats(state.levels);
  const water = waterFactor(state);
  const speeds = { walk: stats.walkMetersPerSecond * water, run: stats.runMetersPerSecond * water };
  updateMotion(state.player, state.motion, wanted, speeds, dt, blocksAt(state));
  state.running = wanted.run && (wanted.right !== 0 || wanted.forward !== 0);
  collectWhileSliding(state, events);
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
  updatePlayer(state, actions, dtSeconds, events);
  recordMovement(state, dtSeconds);
  state.sweeping = actions.some((action) => action.type === 'sweep');
  updateSweep(state, state.sweeping);
  const held = actions.some((action) => action.type === 'use');
  // Segurar o botão olhando para outro lado não usa nada.
  state.aimTarget = pickTarget(state, held);
  recordActivity(state, held, dtSeconds);
  updateUse(state, held, dtSeconds, events);
  updateFloorTool(state, held, dtSeconds, getPlazaWaterMeters(state));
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
