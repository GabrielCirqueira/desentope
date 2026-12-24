import { AREAS } from '../config/areas';
import { AIM } from '../config/interactions';
import { TARGET_RULES, WASH, WEAK_PAY } from '../config/targets';
import type { GameEvent } from './events';
import type { GameState } from './state';
import { getTool } from './stats';
import { finishTarget, isWeak, type Power, payWhole, type Target } from './targets';

/** Dano total que apaga a sujeira: a resistência de cada peça, para todas as peças. */
export function washTotal(target: Target): number {
  const area = AREAS[target.area];
  if (!area) return Number.POSITIVE_INFINITY;
  return area.resistance * TARGET_RULES.dirt.resistanceFactor * area.piecesPerDirt;
}

/** De 0 a 1: quanto da mancha já saiu. */
export const washProgress = (target: Target): number => target.damage / washTotal(target);

/** A mangueira esguicha de longe; esfregar com a vassoura exige chegar perto. */
export function washReachMeters(state: GameState): number {
  const tool = getTool(state.levels.strength);
  return tool === 'hose' ? WASH.hoseReachMeters : AIM.reachMeters;
}

/**
 * Um golpe de água ou de vassoura na sujeira. A mancha vai saindo aos poucos e o dinheiro entra
 * uma vez só, quando ela some. Devolve quantas peças saíram.
 */
export function applyWash(
  state: GameState,
  index: number,
  power: Power,
  events: GameEvent[],
): number {
  const target = state.targets[index];
  if (target?.kind !== 'dirt' || target.piecesLeft === 0) return 0;
  events.push({ type: 'targetHit', target: index });
  // Sem a Força da área, a mancha sai devagar: nunca trava.
  target.damage += isWeak(target, power.strength)
    ? power.strength / WEAK_PAY.dirtSlowFactor
    : power.strength;
  if (target.damage < washTotal(target)) return 0;
  const pieces = payWhole(state, target, power, events);
  finishTarget(state, target, events);
  return pieces;
}
