// Cada tipo de alvo tem a sua regra de uso.
import { applyBigDamage } from './big-objects';
import { applyDrain } from './drains';
import type { GameEvent } from './events';
import { pickUp } from './pick-up';
import type { GameState } from './state';
import { applyDamage, type Power, type Target } from './targets';
import { applyWash } from './washing';

export function useTarget(
  state: GameState,
  target: Target,
  power: Power,
  events: GameEvent[],
): void {
  const { index } = target;
  if (target.kind === 'loose') pickUp(state, index, power, events);
  else if (target.kind === 'big') applyBigDamage(state, index, power, events);
  else if (target.kind === 'dirt') applyWash(state, index, power, events);
  else if (target.kind === 'drain') applyDrain(state, index, power, events);
  else applyDamage(state, index, power, events);
}
