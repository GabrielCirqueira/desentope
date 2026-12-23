import { t } from '../../locales';
import { getBackpackCount } from '../../sim/backpack';
import type { GameState } from '../../sim/state';
import { getStats, getTool } from '../../sim/stats';
import { createText } from './dom';

/** Mochila à esquerda, ferramenta à direita. */
export function createBackpack(parent: HTMLElement) {
  const bag = createText(parent, 'hud-backpack');
  const tool = createText(parent, 'hud-tool');
  let strength = -1;
  let levels = -1;
  let capacity = 0;
  let count = -1;
  return {
    update(state: GameState): void {
      if (state.levels.strength !== strength) {
        strength = state.levels.strength;
        const name = t(`tool.${getTool(strength)}`);
        tool.element.dataset.tool = getTool(strength);
        tool.set(t('hud.tool', { tool: name, level: strength }));
      }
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
