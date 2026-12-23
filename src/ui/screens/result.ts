import { UPGRADE_IDS } from '../../config/upgrades';
import { t } from '../../locales';
import type { GameState } from '../../sim/state';
import { formatTime } from '../format';
import { createPanel } from './panel';

export interface ResultHandlers {
  onWalk(): void;
  onNewGame(): void;
  onMenu(): void;
}

export function createResult(parent: HTMLElement, handlers: ResultHandlers) {
  const panel = createPanel(parent, 'result', t('result.title'));
  const time = panel.addText('screen-info');
  const bought = panel.addText('screen-info');
  panel.addButton(t('result.walk'), handlers.onWalk);
  panel.addButton(t('menu.newGame'), handlers.onNewGame);
  panel.addButton(t('menu.back'), handlers.onMenu);
  return {
    hide: panel.hide,
    show(state: GameState): void {
      time.textContent = t('result.time', { time: formatTime(state.playSeconds) });
      let count = 0;
      for (const id of UPGRADE_IDS) count += state.levels[id];
      bought.textContent = t('result.upgrades', { count });
      panel.show();
    },
  };
}
