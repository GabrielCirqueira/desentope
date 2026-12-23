import { t } from '../../locales';
import { getCheapestUpgrade } from '../../sim/hints';
import type { GameState } from '../../sim/state';
import { getUpgradeCost } from '../../sim/upgrades';
import { formatMoney } from '../format';
import { createText } from './dom';

export function createNextUpgrade(parent: HTMLElement) {
  const text = createText(parent, 'hud-next');
  return {
    update(state: GameState): void {
      const id = getCheapestUpgrade(state);
      if (!id) {
        text.set('');
        return;
      }
      const missing = getUpgradeCost(id, state.levels[id]) - state.money;
      const name = t(`upgrade.${id}.name`);
      const status =
        missing > 0 ? t('shop.missing', { value: formatMoney(missing) }) : t('hud.nextReady');
      text.set(t('hud.next', { name, status }));
    },
  };
}
