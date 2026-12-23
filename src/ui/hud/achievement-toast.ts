import { ACHIEVEMENT_TOAST_SECONDS, type AchievementCode } from '../../config/achievements';
import { t } from '../../locales';
import { createElement } from './dom';
import '../styles/achievements.css';

/** Avisos em fila: um de cada vez. */
export function createAchievementToast(parent: HTMLElement) {
  const element = createElement(parent, 'achievement-toast');
  element.hidden = true;
  element.setAttribute('role', 'status');
  const queue: AchievementCode[] = [];

  const next = (): void => {
    const code = queue.shift();
    element.hidden = code === undefined;
    if (code === undefined) return;
    element.textContent = t('achievement.unlocked', { name: t(`achievement.${code}`) });
    setTimeout(next, ACHIEVEMENT_TOAST_SECONDS * 1000);
  };

  return {
    push(code: AchievementCode): void {
      queue.push(code);
      if (element.hidden) next();
    },
  };
}
