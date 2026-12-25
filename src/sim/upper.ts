// O que só os níveis altos fazem sozinhos: o abalo e a rachadura da marreta, o segundo objeto do
// gancho e o monte de garrafas que o pegador esvazia.
import { TARGET_RADIUS_METERS } from '../config/placement';
import { TARGET_RULES } from '../config/targets';
import { MILESTONES } from '../config/tool-milestones';
import { UPPER_USES } from '../config/tools';
import { areasToUnlock } from './area-lock';
import { bigTotal } from './big-objects';
import type { GameEvent } from './events';
import { upperMarks } from './gestures';
import { levelOf } from './milestones';
import { dataOf } from './region-data';
import type { GameState } from './state';
import { getStatsOf } from './stats';
import { applyDamage, type Power, type Target } from './targets';
import { materialOf, toolTakes } from './tool-rules';
import { useTarget } from './use-target';

const breakable = (state: GameState, target: Target): boolean =>
  target.piecesLeft > 0 &&
  (target.kind === 'pile' || target.kind === 'big') &&
  areasToUnlock(state, target) === 0;

/** Marreta nos marcos 15 e 20: a batida abala os montes e objetos grandes por perto. */
export function splashNeighbors(
  state: GameState,
  hit: Target,
  power: Power,
  events: GameEvent[],
): void {
  const marks = state.tools.held === 'sledgehammer' ? upperMarks(state) : 0;
  if (marks === 0) return;
  const radius = UPPER_USES.sledgeSplashMeters * marks;
  const share = { ...power, strength: power.strength * UPPER_USES.sledgeSplashShare };
  for (const other of state.targets) {
    if (other === hit || !breakable(state, other)) continue;
    if (Math.hypot(other.x - hit.x, other.z - hit.z) > radius) continue;
    useTarget(state, other, share, events);
  }
}

/** A força que acaba com o alvo de uma vez. */
function fullStrength(state: GameState, target: Target): number {
  if (target.kind === 'big') return bigTotal(dataOf(state), target);
  const area = dataOf(state).areas[target.area];
  if (!area) return 0;
  return target.piecesLeft * area.resistance * TARGET_RULES.pile.resistanceFactor;
}

/** Marreta 20: a rachadura corre em linha a partir do que foi batido e quebra o que está nela. */
export function runCrack(state: GameState, hit: Target, events: GameEvent[]): void {
  const { crackAt, crackMeters, crackHalfMeters } = MILESTONES.sledgehammer;
  if (state.tools.held !== 'sledgehammer' || levelOf(state, 'sledgehammer') < crackAt) return;
  const { yaw } = state.player;
  const [forwardX, forwardZ] = [-Math.sin(yaw), -Math.cos(yaw)];
  const { capacity, reachMeters } = getStatsOf(state);
  events.push({ type: 'crackRan', x: hit.x, y: hit.y, z: hit.z, yaw });
  for (const other of state.targets) {
    if (!breakable(state, other)) continue;
    const dx = other.x - hit.x;
    const dz = other.z - hit.z;
    const along = dx * forwardX + dz * forwardZ;
    const aside = Math.abs(dx * forwardZ - dz * forwardX);
    const radius = TARGET_RADIUS_METERS[other.kind];
    if (along < 0 || along > crackMeters + radius || aside > crackHalfMeters + radius) continue;
    useTarget(
      state,
      other,
      { strength: fullStrength(state, other), capacity, reachMeters },
      events,
    );
  }
}

/** Gancho 20: o outro objeto grande a até alguns metros do que foi preso, ou -1. */
export function partnerOf(state: GameState, index: number): number {
  const { pairAt, pairMeters } = MILESTONES.hook;
  const first = state.targets[index];
  if (first?.kind !== 'big' || levelOf(state, 'hook') < pairAt) return -1;
  let best = -1;
  let least: number = pairMeters;
  for (const other of state.targets) {
    if (other === first || other.kind !== 'big' || !breakable(state, other)) continue;
    const meters = Math.hypot(other.x - first.x, other.z - first.z);
    if (meters > least) continue;
    best = other.index;
    least = meters;
  }
  return best;
}

/** O pegador 20 está sobre um monte de garrafas? */
function overBottles(state: GameState): Target | null {
  const target = state.targets[state.aimTarget];
  if (state.tools.held !== 'grabber' || target?.kind !== 'pile') return null;
  if (levelOf(state, 'grabber') < MILESTONES.grabber.emptyAt) return null;
  if (materialOf(target) !== 'bottles' || !toolTakes('grabber', target)) return null;
  return target.piecesLeft > 0 && areasToUnlock(state, target) === 0 ? target : null;
}

/** Só de mirar, sem segurar, o monte de garrafas vai saindo. Devolve o monte se tirou agora. */
export function autoEmpty(state: GameState, dtSeconds: number, events: GameEvent[]): Target | null {
  const { gesture } = state;
  const target = overBottles(state);
  if (!target) {
    gesture.emptying = 0;
    return null;
  }
  gesture.emptying += dtSeconds * MILESTONES.grabber.emptyPerSecond;
  const most = Math.floor(gesture.emptying);
  if (most < 1) return null;
  gesture.emptying -= most;
  const { capacity, reachMeters } = getStatsOf(state);
  const power = { strength: fullStrength(state, target), capacity, reachMeters, most };
  const took = applyDamage(state, target.index, power, events);
  if (target.piecesLeft > 0) target.damage = 0;
  return took > 0 ? target : null;
}
