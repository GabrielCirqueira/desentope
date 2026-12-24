import { UPGRADE_IDS } from '../../config/upgrades';
import { t } from '../../locales';
import { getCheapestUpgrade } from '../../sim/hints';
import type { GameState } from '../../sim/state';
import { canBuy, getUpgradeCost } from '../../sim/upgrades';
import { formatMoney } from '../format';
import { createText } from './dom';

export function createNextUpgrade(parent: HTMLElement) {
  const text = createText(parent, 'hud-next');
  return {
    update(state: GameState): void {
      // Com dinheiro, o convite para comprar ali mesmo; o Tamanho vem na frente.
      const ready = UPGRADE_IDS.find((upgrade) => canBuy(state, upgrade));
      const id = ready ?? getCheapestUpgrade(state);
      if (!id) {
        text.set('');
        return;
      }
      const cost = getUpgradeCost(id, state.levels[id]);
      const missing = cost - state.money;
      const share = Math.min(1, state.money / cost);
      text.element.style.setProperty('--progress', `${Math.round(share * 100)}%`);
      const name = t(`upgrade.${id}.name`);
      if (ready) {
        text.set(t('hud.buy', { name, value: formatMoney(cost) }));
        return;
      }
      const status = t('shop.missing', { value: formatMoney(missing) });
      text.set(t('hud.next', { name, status }));
    },
  };
}
