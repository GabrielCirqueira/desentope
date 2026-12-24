// Os cartões que abrem com E em qualquer lugar, por cima do jogo e sem pausar. Teclas 1 a 4.
import { UPGRADE_IDS, type UpgradeId } from '../../config/upgrades';
import type { GameState } from '../../sim/state';
import { createUpgradeCard } from '../components/upgrade-card';
import { getCardModel } from '../components/upgrade-card-model';
import '../styles/shop.css';

export function createQuickShop(parent: HTMLElement, onBuy: (upgrade: UpgradeId) => void) {
  const root = document.createElement('div');
  root.className = 'quick-shop';
  root.hidden = true;
  parent.append(root);
  const cards = UPGRADE_IDS.map((id) => ({
    id,
    card: createUpgradeCard(root, id, () => onBuy(id)),
  }));
  // Só o controle escolhe: o contorno aparece quando o direcional é usado.
  let chosen = -1;
  const mark = (): void => {
    for (const [index, element] of [...root.children].entries()) {
      element.classList.toggle('card-chosen', index === chosen);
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
