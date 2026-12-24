import { AREAS } from '../config/areas';
import { TARGET_RULES, WEAK_PAY } from '../config/targets';
import type { GameEvent } from './events';
import type { GameState } from './state';
import { finishTarget, isWeak, type Power, payWhole, type Target } from './targets';

/** Dano total que apaga a sujeira: a resistência de cada peça, para todas as peças. */
export function washTotal(target: Target): number {
  const area = AREAS[target.area];
  if (!area) return Number.POSITIVE_INFINITY;
  return area.resistance * TARGET_RULES.dirt.resistanceFactor * area.piecesPerDirt;
}

/** De 0 a 1: quanto da mancha já saiu. */
export const washProgress = (target: Target): number => target.damage / washTotal(target);

/**
 * A ferramenta passando na mancha: ela vai saindo com o tempo em cima, e o dinheiro entra uma vez
 * só, quando some. `amount` é o quanto de dano este passo faz. Devolve quantas peças saíram.
 */
export function applyWash(
  state: GameState,
  index: number,
  power: Power,
  events: GameEvent[],
  amount: number = power.strength,
): number {
  const target = state.targets[index];
  if (target?.kind !== 'dirt' || target.piecesLeft === 0) return 0;
  // Sem a Força da área, a mancha sai devagar: nunca trava.
  target.damage += isWeak(target, power.strength) ? amount / WEAK_PAY.dirtSlowFactor : amount;
  if (target.damage < washTotal(target)) return 0;
  events.push({ type: 'targetHit', target: index });
  const pieces = payWhole(state, target, power, events);
  finishTarget(state, target, events);
  return pieces;
}
