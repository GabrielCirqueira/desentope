import { REVIVAL } from '../../config/revival';
import { t } from '../../locales';
import { getCleanPercent } from '../../sim/progress';
import type { GameState } from '../../sim/state';
import { createText } from './dom';

/** A faixa curta de quando a praça passa de um quarto. */
export function createMilestone(parent: HTMLElement) {
  const text = createText(parent, 'hud-milestone');
  text.element.hidden = true;
  let reached = -1;
  let hideAt = 0;
  return {
    update(state: GameState): void {
      const share = getCleanPercent(state) / 100;
      const count = REVIVAL.milestones.filter((at) => share >= at).length;
      // Jogo aberto já adiantado não repete a faixa: a primeira leitura só anota onde está.
      if (reached >= 0 && count > reached) {
        const at = REVIVAL.milestones[count - 1] ?? 1;
        text.set('');
        text.set(t('banner.milestone', { percent: String(Math.round(at * 100)) }));
        hideAt = performance.now() + REVIVAL.bannerSeconds * 1000;
      }
      reached = count;
      if (hideAt > 0 && performance.now() > hideAt) {
        hideAt = 0;
        text.set('');
      }
    },
  };
}
