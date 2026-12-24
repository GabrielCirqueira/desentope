import { LAYERS, type LayerId } from '../../config/layers';
import { t } from '../../locales';
import type { GameState } from '../../sim/state';
import { formatTime } from '../format';
import { createPanel } from './panel';
import { createPlazaMap } from './plaza-map';

export interface PauseHandlers {
  onResume(): void;
  onOptions(): void;
  onAchievements(): void;
  onMenu(): void;
}

export function createPauseScreen(parent: HTMLElement, handlers: PauseHandlers) {
  const panel = createPanel(parent, 'pause', t('pause.title'));
  const info = panel.addText('screen-info');
  const map = createPlazaMap(panel.body);
  panel.addButton(t('menu.continue'), handlers.onResume);
  panel.addButton(t('menu.options'), handlers.onOptions);
  panel.addButton(t('achievements.title'), handlers.onAchievements);
  panel.addButton(t('menu.back'), handlers.onMenu);
  return {
    hide: panel.hide,
    show(state: GameState): void {
      const layer = LAYERS[state.layerIndex]?.id as LayerId;
      info.textContent = t('pause.info', {
        time: formatTime(state.playSeconds),
        layer: t(`layer.${layer}`),
      });
      map.update(state);
      panel.show();
    },
  };
}
