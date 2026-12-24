import { t } from '../../locales';
import { getBackpackCount } from '../../sim/backpack';
import type { GameState } from '../../sim/state';
import { getStats } from '../../sim/stats';
import { createText } from './dom';

/** A mochila, embaixo à esquerda. */
export function createBackpack(parent: HTMLElement) {
  const bag = createText(parent, 'hud-backpack');
  let levels = -1;
  let capacity = 0;
  let count = -1;
  return {
    update(state: GameState): void {
      const bagLevel = state.levels.backpack;
      const current = getBackpackCount(state);
      if (bagLevel === levels && current === count) return;
      if (bagLevel !== levels) capacity = getStats(state.levels).capacity;
      levels = bagLevel;
      count = current;
      bag.set(t('hud.backpack', { count, capacity }));
      bag.element.classList.toggle('hud-backpack-full', count >= capacity);
    },
  };
}
