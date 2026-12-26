// O canto de cima à direita: o dinheiro em cima das quatro melhorias.

import { UPGRADE_IDS } from '#configuracao/comercio/melhorias';
import { createMoney } from '#interface/painel/bolso/dinheiro';
import { createSlots } from '#interface/painel/bolso/proximas-melhorias';
import { createElement } from '#interface/pecas/escrever-no-html';
import type { GameState } from '#regras/partida/estado';
import { compostOf } from '#regras/reabertura/consertos';
import { t } from '../../../locales/index';

export function createPocket(parent: HTMLElement) {
  const box = createElement(parent, 'bolso');
  const money = createMoney(box);
  const compost = createElement(box, 'adubo');
  compost.hidden = true;
  const slots = createSlots(box);
  return {
    gain: money.gain,
    deny: slots.deny,
    /** Com os cartões abertos, as vagas saem: eles dizem o mesmo. */
    setCardsOpen(open: boolean): void {
      slots.element.hidden = open;
      box.classList.toggle('com-cartoes', open);
    },
    update(state: GameState): void {
      // Na partida nova, só aparece no primeiro ganho.
      const earned =
        state.money > 0 || state.stats.sales > 0 || UPGRADE_IDS.some((id) => state.levels[id] > 0);
      box.hidden = !earned;
      if (!earned) return;
      money.update(state);
      // O adubo só existe no parque.
      compost.hidden = state.region !== 'park';
      if (!compost.hidden) {
        compost.textContent = t('hud.compost', { count: compostOf(state) });
      }
      slots.update(state);
    },
  };
}
