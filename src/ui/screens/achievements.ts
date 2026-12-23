import type { AchievementCode } from '../../config/achievements';
import { t } from '../../locales';
import { createPanel } from './panel';
import '../styles/achievements.css';

export interface AchievementItem {
  code: AchievementCode;
  done: boolean;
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
        ...items.map(({ code, done }) => {
          const row = document.createElement('li');
          row.className = done ? 'done' : 'missing';
          row.textContent = `${done ? '★' : '☆'} ${t(`achievement.${code}`)}`;
          return row;
        }),
      );
      panel.show();
    },
  };
}
