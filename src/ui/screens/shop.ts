import { TOOLBAR, TOOLBAR_SLOTS } from '../../config/toolbar';
import { type GariToolId, TOOL_LEVEL_CAPS, TOOL_LEVELS } from '../../config/tools';
import { UPGRADE_IDS, type UpgradeId } from '../../config/upgrades';
import { type TextKey, t } from '../../locales';
import { dataOf } from '../../sim/region-data';
import type { GameState } from '../../sim/state';
import { getToolCost } from '../../sim/tool-rules';
import { createUpgradeCard } from '../components/upgrade-card';
import { getCardModel } from '../components/upgrade-card-model';
import { formatMoney } from '../format';
import { createElement } from '../hud/dom';
import '../styles/shop.css';

export interface ShopHandlers {
  onBuy(upgrade: UpgradeId): void;
  onBuyTool(tool: GariToolId): void;
  onClose(): void;
}

export interface Shop {
  open(state: GameState): void;
  hide(): void;
  /** Depois de uma compra. */
  update(state: GameState, bought?: UpgradeId): void;
}

/** As ferramentas à venda: as que têm preço e ícone. */
const SHOP_TOOLS = TOOLBAR_SLOTS.filter(
  (slot) =>
    slot.icon && slot.tool !== 'scrubber' && slot.tool !== 'axe' && slot.tool !== 'sledgehammer',
);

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

/** Sem preço: no limite de agora diz qual rua abre mais níveis; no máximo de tudo diz máx. */
function lockedText(state: GameState, level: number): string {
  if (level >= TOOL_LEVEL_CAPS.park) return t('shop.max');
  return t(state.regionsOpen.includes('market') ? 'shop.openPark' : 'shop.openMarket');
}

/** As vantagens das lojas já reabertas, numa linha só (tópico 168). */
function showPerks(box: HTMLElement, state: GameState): void {
  const lines = dataOf(state)
    .shops.filter((_, index) => state.revival.shopOpen[index])
    .map((shop) => t(`perk.${shop.perk}` as TextKey));
  box.textContent = lines.length > 0 ? `${t('shop.perks')}: ${lines.join(' · ')}` : '';
  box.hidden = lines.length === 0;
}

/** Embaixo: as ferramentas que se compram e sobem de nível aqui. */
function createToolRow(screen: HTMLElement, onBuy: (tool: GariToolId) => void) {
  const row = createElement(screen, 'shop-foot');
  const buttons = SHOP_TOOLS.map((slot) => {
    const button = createElement(row, 'shop-tool', 'button') as HTMLButtonElement;
    button.type = 'button';
    const icon = createElement(button, '', 'img') as HTMLImageElement;
    icon.src = `${TOOLBAR.iconFolder}/${slot.icon}.webp`;
    icon.alt = '';
    const text = createElement(button, '', 'span');
    button.addEventListener('click', () => onBuy(slot.tool));
    return { tool: slot.tool, button, text };
  });
  return (state: GameState): void => {
    for (const { tool, button, text } of buttons) {
      const level = state.tools.levels[tool] ?? 0;
      const cost = getToolCost(state, tool);
      const name = t(`tool.${tool}` as TextKey);
      const price =
        cost === null ? lockedText(state, level) : t('shop.buy', { value: formatMoney(cost) });
      const next = TOOL_LEVELS.milestones.find(
        (mark) => mark > level && (mark <= 10 || TOOL_LEVELS.upperMilestoneTools.includes(tool)),
      );
      const mark = next ? ` · ${t(`toolMilestone.${tool}.${next}` as TextKey)}` : '';
      text.textContent = `${name} · ${level > 0 ? t('shop.toolLevel', { level }) : t('shop.toolNew')} · ${price}${mark}`;
      button.classList.toggle('apagado', cost === null || state.money < cost);
    }
  };
}

export function createShop(parent: HTMLElement, handlers: ShopHandlers): Shop {
  const screen = createElement(parent, 'shop');
  screen.hidden = true;
  const { money, close } = createHeader(screen, handlers.onClose);
  const perks = createElement(screen, 'shop-perks');
  const list = createElement(screen, 'shop-cards');
  const cards = UPGRADE_IDS.map((id, index) => ({
    id,
    card: createUpgradeCard(list, id, 'shop', index + 1, () => handlers.onBuy(id)),
  }));
  const updateTools = createToolRow(screen, handlers.onBuyTool);

  const update = (state: GameState, bought?: UpgradeId): void => {
    money.textContent = t('hud.money', { value: formatMoney(state.money) });
    updateTools(state);
    showPerks(perks, state);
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
