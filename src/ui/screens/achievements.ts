import type { AchievementCode } from '../../config/achievements';
import { LAYERS } from '../../config/layers';
import { t } from '../../locales';
import { createPanel } from './panel';
import '../styles/achievements.css';

export interface AchievementItem {
  code: AchievementCode;
  done: boolean;
  icon: string;
}

export function createAchievements(parent: HTMLElement, onClose: () => void) {
  const panel = createPanel(parent, 'achievements', t('achievements.title'));
  const count = panel.addText('screen-info');
  const list = document.createElement('ul');
  list.className = 'achievements';
  panel.body.append(list);
  panel.addButton(t('shop.close'), onClose);

  return {
    hide: panel.hide,
    show(items: readonly AchievementItem[]): void {
      count.textContent = t('achievements.count', {
        done: items.filter((item) => item.done).length,
        total: items.length,
      });
      list.replaceChildren(
        ...items.map(({ code, done, icon }) => {
          const row = document.createElement('li');
          row.className = done ? 'done' : 'missing';
          // Camadas e ferramentas reaproveitam o desenho que já têm.
          if (code.startsWith('LAYER_')) row.dataset.layer = LAYERS[Number(code[6]) - 1]?.id;
          else if (code.startsWith('TOOL_')) row.dataset.tool = icon;
          else row.dataset.icon = icon;
          row.textContent = t(`achievement.${code}`);
          return row;
        }),
      );
      panel.show();
    },
  };
}
