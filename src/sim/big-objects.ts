import { AREAS } from '../config/areas';
import { TARGET_RADIUS_METERS } from '../config/placement';
import { BIG, TARGET_RULES } from '../config/targets';
import type { GameEvent } from './events';
import type { GameState } from './state';
import { finishTarget, type Power, pieceMoney, type Target, warnTooWeak } from './targets';

const EPSILON = 1e-6;

/** Dano total que solta o objeto: a resistência de cada peça, para todas as peças. */
export function bigTotal(target: Target): number {
  const area = AREAS[target.area];
  if (!area) return Number.POSITIVE_INFINITY;
  return area.resistance * TARGET_RULES.big.resistanceFactor * area.piecesPerBig;
}

/** De 0 a 1: quanto do objeto grande já cedeu. */
export const bigProgress = (target: Target): number => target.damage / bigTotal(target);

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
  const area = AREAS[target?.area ?? -1];
  if (target?.kind !== 'big' || !area || target.piecesLeft === 0) return 0;
  if (power.strength < area.minStrength) {
    warnTooWeak(state, target.area, events);
    return 0;
  }
  events.push({ type: 'targetHit', target: index });
  target.damage += power.strength;
  if (target.damage < bigTotal(target)) return 0;
  const pieces = target.piecesLeft;
  target.piecesLeft = 0;
  target.damage = 0;
  // O dinheiro entra agora, ao soltar, e não quando o objeto termina de voar.
  state.money += Math.round(pieces * pieceMoney(target, power.priceMultiplier));
  const areaState = state.areas[target.area];
  if (areaState) areaState.piecesLeft -= pieces * TARGET_RULES.big.weight;
  events.push({ type: 'pieceTaken', target: index, area: target.area, count: pieces });
  events.push({ type: 'bigReleased', target: index });
  finishTarget(state, target, events);
  return pieces;
}

/** Sem segurar, o objeto recua, mas nunca abaixo do último terço completo. */
function recoil(target: Target, dtSeconds: number): void {
  const total = bigTotal(target);
  const floor = (Math.floor((target.damage / total) * BIG.stages + EPSILON) / BIG.stages) * total;
  target.damage = Math.max(floor, target.damage - total * BIG.recoilPerSecond * dtSeconds);
}

/** Todo objeto grande que não está sendo usado agora cede um pouco de volta. */
export function recoilBigObjects(state: GameState, held: boolean, dtSeconds: number): void {
  for (const target of state.targets) {
    if (target.kind !== 'big' || target.piecesLeft === 0 || target.damage <= 0) continue;
    if (held && target.index === state.aimTarget) continue;
    recoil(target, dtSeconds);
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
