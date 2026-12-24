import { t } from '../../locales';
import { createPanel } from './panel';

export type SaveNotice = 'broken' | 'old' | 'changed' | null;

export interface MenuHandlers {
  onContinue(): void;
  onNewGame(): void;
  onOptions(): void;
  onAchievements(): void;
  onCredits(): void;
}

export function createMenu(parent: HTMLElement, handlers: MenuHandlers) {
  const panel = createPanel(parent, 'menu', t('game.title'));
  const notice = panel.addText('screen-info', '');
  const resume = panel.addButton(t('menu.continue'), handlers.onContinue);
  panel.addButton(t('menu.newGame'), handlers.onNewGame);
  panel.addButton(t('menu.options'), handlers.onOptions);
  panel.addButton(t('achievements.title'), handlers.onAchievements);
  panel.addButton(t('credits.title'), handlers.onCredits);
  return {
    hide: panel.hide,
    show(canContinue: boolean, saveNotice: SaveNotice): void {
      resume.hidden = !canContinue;
      notice.hidden = saveNotice === null;
      if (saveNotice) notice.textContent = t(`save.${saveNotice}`);
      panel.show();
    },
  };
}
