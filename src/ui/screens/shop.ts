import { TOOLS } from '../../config/tools';
import { UPGRADE_IDS, type UpgradeId } from '../../config/upgrades';
import { t } from '../../locales';
import type { GameState } from '../../sim/state';
import { createUpgradeCard } from '../components/upgrade-card';
import { getCardModel } from '../components/upgrade-card-model';
import { formatMoney } from '../format';
import '../styles/shop.css';

export interface ShopHandlers {
  onBuy(upgrade: UpgradeId): void;
  onClose(): void;
}

export interface Shop {
  open(state: GameState): void;
  /** Depois de uma compra. */
  update(state: GameState, bought?: UpgradeId): void;
}

function element(parent: HTMLElement, tag: string, className: string): HTMLElement {
  const node = document.createElement(tag);
  node.className = className;
  parent.append(node);
  return node;
}

function nextToolText(strengthLevel: number): string {
  const next = TOOLS.find((tool) => tool.strengthLevel > strengthLevel);
  if (!next) return '';
  return t('shop.nextTool', { tool: t(`tool.${next.id}`), level: next.strengthLevel });
}

export function createShop(parent: HTMLElement, handlers: ShopHandlers): Shop {
  const screen = element(parent, 'div', 'shop');
  screen.hidden = true;
  const panel = element(screen, 'section', 'shop-panel');
  element(panel, 'h1', 'shop-title').textContent = t('shop.title');
  const money = element(panel, 'p', 'shop-money');
  const list = element(panel, 'div', 'shop-cards');
  const cards = UPGRADE_IDS.map((id) => ({
    id,
    card: createUpgradeCard(list, id, () => handlers.onBuy(id)),
  }));
  const tool = element(panel, 'p', 'shop-tool');
  const closeButton = element(panel, 'button', 'shop-close');
  closeButton.textContent = t('shop.close');

  const close = () => {
    screen.hidden = true;
    handlers.onClose();
  };
  closeButton.addEventListener('click', close);
  window.addEventListener('keydown', (event) => {
    if (event.code === 'Escape' && !screen.hidden) close();
  });

  const update = (state: GameState, bought?: UpgradeId): void => {
    money.textContent = t('shop.money', { value: formatMoney(state.money) });
    tool.textContent = nextToolText(state.levels.strength);
    for (const { id, card } of cards) {
      card.update(getCardModel(state, id));
      if (id === bought) card.celebrate();
    }
  };

  return {
    open(state) {
      update(state);
      screen.hidden = false;
    },
    update,
  };
}
