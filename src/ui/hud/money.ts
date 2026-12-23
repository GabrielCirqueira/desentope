import { t } from '../../locales';
import type { GameState } from '../../sim/state';
import { formatMoney } from '../format';
import { createText } from './dom';

export function createMoney(parent: HTMLElement) {
  const text = createText(parent, 'hud-money');
  let last = -1;
  return {
    update(state: GameState): void {
      if (state.money === last) return;
      last = state.money;
      text.set(t('hud.money', { value: formatMoney(state.money) }));
    },
  };
}
