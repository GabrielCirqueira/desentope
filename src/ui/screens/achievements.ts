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

/** Áreas e ferramentas usam os ícones 3D; o resto, o desenho que já tem. */
function setPicture(row: HTMLElement, code: AchievementCode, icon: string): void {
  let picture = '';
  if (code.startsWith('LAYER_')) picture = `areas/${LAYERS[Number(code[6]) - 1]?.id}`;
  else if (code.startsWith('TOOL_')) picture = `tools/${icon}`;
  if (picture) row.style.setProperty('--icon-url', `url("/icons/3d/${picture}.webp")`);
  else row.dataset.icon = icon;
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
          setPicture(row, code, icon);
          row.textContent = t(`achievement.${code}`);
          return row;
        }),
      );
      panel.show();
    },
  };
}
