import { TARGET_RULES } from '#configuracao/lixo/tipos-de-alvo';
import { finishTarget, type Power, payWhole, type Target } from '#regras/lixo/alvos/alvos';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';
import { dataOf, type RegionData } from '#regras/regioes/dados-da-regiao';

/** Dano total que apaga a sujeira: a resistência de cada peça, para todas as peças. */
export function washTotal(data: RegionData, target: Target): number {
  const area = data.areas[target.area];
  if (!area) return Number.POSITIVE_INFINITY;
  return area.resistance * TARGET_RULES.dirt.resistanceFactor * area.piecesPerDirt;
}

/** De 0 a 1: quanto da mancha já saiu. */
export const washProgress = (data: RegionData, target: Target): number =>
  target.damage / washTotal(data, target);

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
  target.damage += amount;
  if (target.damage < washTotal(dataOf(state), target)) return 0;
  events.push({ type: 'targetHit', target: index });
  const pieces = payWhole(state, target, events);
  finishTarget(state, target, events);
  return pieces;
}
