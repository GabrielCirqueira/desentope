// Os cartões que abrem com E em qualquer lugar, por cima do jogo e sem pausar. Teclas 1 a 4.
import { UPGRADE_IDS, type UpgradeId } from '../../config/upgrades';
import { t } from '../../locales';
import type { GameState } from '../../sim/state';
import { createUpgradeCard } from '../components/upgrade-card';
import { getCardModel } from '../components/upgrade-card-model';
import '../styles/shop.css';
import { createElement } from './dom';

export function createQuickShop(parent: HTMLElement, onBuy: (upgrade: UpgradeId) => void) {
  const root = createElement(parent, 'quick-shop');
  root.hidden = true;
  const close = createElement(root, 'shop-chip quick-close');
  createElement(close, 'tecla', 'span').textContent = t('key.interact');
  createElement(close, '', 'span').textContent = t('shop.close');
  const row = createElement(root, 'quick-cards');
  const cards = UPGRADE_IDS.map((id, index) => ({
    id,
    card: createUpgradeCard(row, id, 'quick', index + 1, () => onBuy(id)),
  }));
  // Só o controle escolhe: o contorno aparece quando o direcional é usado.
  let chosen = -1;
  const mark = (): void => {
    for (const [index, element] of [...row.children].entries()) {
      element.classList.toggle('carta-escolhida', index === chosen);
    }
  };
  return {
    isOpen: (): boolean => !root.hidden,
    setOpen(open: boolean): void {
      root.hidden = !open;
      if (!open) chosen = -1;
      mark();
    },
    move(step: number): void {
      chosen = chosen < 0 ? 0 : (chosen + step + cards.length) % cards.length;
      mark();
    },
    buyChosen(): void {
      const card = cards[chosen];
      if (card) onBuy(card.id);
    },
    celebrate(bought: UpgradeId): void {
      cards.find((card) => card.id === bought)?.card.celebrate();
    },
    update(state: GameState): void {
      if (root.hidden) return;
      for (const { id, card } of cards) card.update(getCardModel(state, id));
    },
  };
}
