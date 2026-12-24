import { FLOOR_TOOLS } from '../../config/floor-tools';
import { UPGRADE_IDS, type UpgradeId } from '../../config/upgrades';
import { t } from '../../locales';
import type { GameState } from '../../sim/state';
import { createUpgradeCard } from '../components/upgrade-card';
import { getCardModel } from '../components/upgrade-card-model';
import { formatMoney } from '../format';
import { createElement } from '../hud/dom';
import '../styles/shop.css';

export interface ShopHandlers {
  onBuy(upgrade: UpgradeId): void;
  onClose(): void;
}

export interface Shop {
  open(state: GameState): void;
  hide(): void;
  /** Depois de uma compra. */
  update(state: GameState, bought?: UpgradeId): void;
}

function nextToolText(sizeLevel: number): string {
  const current = FLOOR_TOOLS[sizeLevel]?.kind;
  const next = FLOOR_TOOLS.findIndex((tool, level) => level > sizeLevel && tool.kind !== current);
  const tool = FLOOR_TOOLS[next];
  return tool ? t('shop.nextTool', { tool: t(`floorTool.${tool.kind}`), level: next }) : '';
}

/** No alto: o título de um lado, o dinheiro e o Fechar do outro. */
function createHeader(screen: HTMLElement, onClose: () => void) {
  createElement(screen, 'titulo shop-title', 'h1').textContent = t('shop.title');
  const side = createElement(screen, 'shop-side');
  const money = createElement(side, 'shop-money');
  const close = createElement(side, 'placa fixa shop-close', 'button') as HTMLButtonElement;
  close.type = 'button';
  createElement(close, '', 'span').textContent = t('shop.close');
  close.addEventListener('click', onClose);
  return { money, close };
}

/** Embaixo: as teclas que compram sem abrir nada e a próxima ferramenta. */
function createFooter(screen: HTMLElement): HTMLElement {
  const foot = createElement(screen, 'shop-foot');
  const keys = createElement(foot, 'shop-chip');
  for (const [index] of UPGRADE_IDS.entries()) {
    createElement(keys, 'tecla on-keyboard', 'span').textContent = String(index + 1);
  }
  createElement(keys, '', 'span').textContent = t('shop.keys');
  return createElement(foot, 'shop-tool');
}

export function createShop(parent: HTMLElement, handlers: ShopHandlers): Shop {
  const screen = createElement(parent, 'shop');
  screen.hidden = true;
  const { money, close } = createHeader(screen, handlers.onClose);
  const list = createElement(screen, 'shop-cards');
  const cards = UPGRADE_IDS.map((id, index) => ({
    id,
    card: createUpgradeCard(list, id, 'shop', index + 1, () => handlers.onBuy(id)),
  }));
  const tool = createFooter(screen);

  const update = (state: GameState, bought?: UpgradeId): void => {
    money.textContent = t('hud.money', { value: formatMoney(state.money) });
    tool.textContent = nextToolText(state.levels.size);
    tool.hidden = !tool.textContent;
    for (const { id, card } of cards) {
      card.update(getCardModel(state, id));
      if (id === bought) card.celebrate();
    }
  };

  return {
    open(state) {
      update(state);
      screen.hidden = false;
      close.focus();
    },
    hide() {
      screen.hidden = true;
    },
    update,
  };
}
