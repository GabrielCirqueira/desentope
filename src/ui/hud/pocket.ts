// O canto de baixo à direita: o dinheiro em cima das quatro melhorias.
import { UPGRADE_IDS } from '../../config/upgrades';
import type { GameState } from '../../sim/state';
import { createElement } from './dom';
import { createMoney } from './money';
import { createSlots } from './next-upgrade';

export function createPocket(parent: HTMLElement) {
  const box = createElement(parent, 'bolso');
  const money = createMoney(box);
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
      slots.update(state);
    },
  };
}
