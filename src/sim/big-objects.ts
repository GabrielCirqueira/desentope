import { TARGET_RADIUS_METERS } from '../config/placement';
import { BIG, TARGET_RULES } from '../config/targets';
import type { GameEvent } from './events';
import { dataOf, type RegionData } from './region-data';
import type { GameState } from './state';
import { finishTarget, type Power, payWhole, type Target } from './targets';

const EPSILON = 1e-6;

/** Dano total que solta o objeto: a resistência de cada peça, para todas as peças. */
export function bigTotal(data: RegionData, target: Target): number {
  const area = data.areas[target.area];
  if (!area) return Number.POSITIVE_INFINITY;
  return area.resistance * TARGET_RULES.big.resistanceFactor * area.piecesPerBig;
}

/** De 0 a 1: quanto do objeto grande já cedeu. */
export const bigProgress = (data: RegionData, target: Target): number =>
  target.damage / bigTotal(data, target);

/**
 * Um golpe no objeto grande. O progresso é o dano do próprio alvo: ele só se solta quando chega
 * ao total, e aí paga todas as peças de uma vez. Devolve quantas peças saíram.
 */
export function applyBigDamage(
  state: GameState,
  index: number,
  power: Power,
  events: GameEvent[],
): number {
  const target = state.targets[index];
  const area = dataOf(state).areas[target?.area ?? -1];
  if (target?.kind !== 'big' || !area || target.piecesLeft === 0) return 0;
  events.push({ type: 'targetHit', target: index });
  target.damage += power.strength;
  if (target.damage < bigTotal(dataOf(state), target)) return 0;
  // O dinheiro entra agora, ao soltar, e não quando o objeto termina de voar.
  const pieces = payWhole(state, target, events);
  events.push({ type: 'bigReleased', target: index });
  finishTarget(state, target, events);
  return pieces;
}

/** Sem segurar, o objeto recua, mas nunca abaixo do último terço completo. */
function recoil(data: RegionData, target: Target, dtSeconds: number): void {
  const total = bigTotal(data, target);
  const floor = (Math.floor((target.damage / total) * BIG.stages + EPSILON) / BIG.stages) * total;
  target.damage = Math.max(floor, target.damage - total * BIG.recoilPerSecond * dtSeconds);
}

/** Todo objeto grande que não está sendo usado agora cede um pouco de volta. */
export function recoilBigObjects(state: GameState, held: boolean, dtSeconds: number): void {
  for (const target of state.targets) {
    if (target.kind !== 'big' || target.piecesLeft === 0 || target.damage <= 0) continue;
    if (held && target.index === state.aimTarget) continue;
    recoil(dataOf(state), target, dtSeconds);
  }
}

const blockers = new WeakMap<readonly Target[], (x: number, z: number) => boolean>();

/**
 * Enquanto preso, o objeto grande é obstáculo (pessoa e soltos varridos não passam por ele).
 * Solto, ele some da lista sem empurrar ninguém.
 */
export function blocksAt(state: GameState): (x: number, z: number) => boolean {
  let blocks = blockers.get(state.targets);
  if (!blocks) {
    const { targets } = state;
    blocks = (x, z) => {
      for (const target of targets) {
        if (target.kind !== 'big' || target.piecesLeft === 0) continue;
        if (Math.hypot(x - target.x, z - target.z) < TARGET_RADIUS_METERS.big) return true;
      }
      return false;
    };
    blockers.set(targets, blocks);
  }
  return blocks;
}
