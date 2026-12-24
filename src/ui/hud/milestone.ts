import { REVIVAL } from '../../config/revival';
import { t } from '../../locales';
import { isAreaCleared } from '../../sim/areas';
import { getCleanPercent } from '../../sim/progress';
import { getLayerRares } from '../../sim/rares';
import type { GameState } from '../../sim/state';
import { createText } from './dom';

/** A faixa curta: a praça passou de um quarto, ou uma área ficou pronta. */
export function createMilestone(parent: HTMLElement) {
  const text = createText(parent, 'hud-milestone');
  text.element.hidden = true;
  let reached = -1;
  let closed: boolean[] | null = null;
  let hideAt = 0;
  const show = (message: string): void => {
    text.set(message);
    hideAt = performance.now() + REVIVAL.bannerSeconds * 1000;
  };
  /** "Raros 2 de 3" quando uma área acaba de ficar pronta. */
  const areaClosed = (state: GameState): void => {
    const now = state.areas.map((_, area) => isAreaCleared(state, area));
    const fresh = closed ? now.findIndex((done, area) => done && !closed?.[area]) : -1;
    closed = now;
    if (fresh < 0) return;
    const rares = getLayerRares(fresh);
    const found = rares.filter((id) => state.raresFound.includes(id)).length;
    show(t('banner.rares', { found: String(found), total: String(rares.length) }));
  };
  return {
    update(state: GameState): void {
      const share = getCleanPercent(state) / 100;
      const count = REVIVAL.milestones.filter((at) => share >= at).length;
      // Jogo aberto já adiantado não repete a faixa: a primeira leitura só anota onde está.
      if (reached >= 0 && count > reached) {
        const at = REVIVAL.milestones[count - 1] ?? 1;
        show(t('banner.milestone', { percent: String(Math.round(at * 100)) }));
      }
      reached = count;
      areaClosed(state);
      if (hideAt > 0 && performance.now() > hideAt) {
        hideAt = 0;
        text.set('');
      }
    },
  };
}
