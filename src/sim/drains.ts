import { AREA_TOTALS, AREAS } from '../config/areas';
import { DRAIN } from '../config/targets';
import type { GameEvent } from './events';
import type { GameState } from './state';
import { applyDamage, type Power, type Target, warnTooWeak } from './targets';

/** O ralo da área, que é sempre um só. */
function drainOf(state: GameState, area: number): Target | undefined {
  return state.targets.find((target) => target.kind === 'drain' && target.area === area);
}

/**
 * Quantas peças ainda faltam limpar para o ralo liberar: o que resta na área, sem contar as do
 * próprio ralo, menos os 10% que podem ficar. Zero quer dizer liberado: assim o último papelzinho
 * perdido não trava ninguém.
 */
export function drainLeftToClean(state: GameState, area: number): number {
  const rules = AREAS[area];
  const areaState = state.areas[area];
  const drain = drainOf(state, area);
  if (!rules || !areaState || !drain) return 0;
  const others = areaState.piecesLeft - drain.piecesLeft;
  const total = (AREA_TOTALS[area] ?? 0) - rules.piecesPerDrain;
  return Math.max(0, others - Math.floor(total * DRAIN.openAtLeftShare));
}

/** Desentupir usa a regra do monte, mas só depois que a área está quase limpa. */
export function applyDrain(
  state: GameState,
  index: number,
  power: Power,
  events: GameEvent[],
): number {
  const target = state.targets[index];
  if (!target) return 0;
  if (drainLeftToClean(state, target.area) > 0) {
    warnTooWeak(state, target.area, events);
    return 0;
  }
  return applyDamage(state, index, power, events);
}
