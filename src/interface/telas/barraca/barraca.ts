// A barraca (art/design/telas/Barraca.html): à esquerda o que há, à direita o escolhido.

import type { UpgradeId } from '#configuracao/comercio/melhorias';
import type { GariToolId } from '#configuracao/ferramentas/comum/ferramentas';
import { createElement } from '#interface/pecas/escrever-no-html';
import { formatMoney } from '#interface/pecas/formatar';
import type { GameState } from '#regras/partida/estado';
import { dataOf } from '#regras/regioes/dados-da-regiao';
import { type TextKey, t } from '../../../locales/index';
import '../../estilos/telas/barraca.css';
import { createShopDetail } from '#interface/telas/barraca/artigo-escolhido';
import {
  getShopItem,
  type ItemId,
  PERSON_ITEMS,
  TOOL_ITEMS,
} from '#interface/telas/barraca/artigos';

export interface ShopHandlers {
  onBuy(upgrade: UpgradeId): void;
  onBuyTool(tool: GariToolId): void;
  onClose(): void;
}

export interface Shop {
  open(state: GameState): void;
  hide(): void;
  /** Depois de uma compra. */
  update(state: GameState): void;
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
  return money;
}

/** As vantagens das lojas já reabertas, numa linha só (tópico 168). */
function showPerks(box: HTMLElement, state: GameState): void {
  const lines = dataOf(state)
    .shops.filter((_, index) => state.revival.shopOpen[index])
    .map((shop) => t(`perk.${shop.perk}` as TextKey));
  box.textContent = lines.length > 0 ? `${t('shop.perks')}: ${lines.join(' · ')}` : '';
  box.hidden = lines.length === 0;
}

/** Um quadradinho da esquerda: desenho, nome e preço. */
function createTile(parent: HTMLElement, id: ItemId, onPick: () => void, onPress: () => void) {
  const button = createElement(parent, 'artigo', 'button') as HTMLButtonElement;
  button.type = 'button';
  const picture = createElement(button, '', 'img') as HTMLImageElement;
  picture.alt = '';
  const name = createElement(button, 'artigo-nome', 'span');
  const price = createElement(button, 'artigo-preco', 'span');
  // O foco já escolhe: com as setas ou o controle, a direita acompanha.
  button.addEventListener('focus', onPick);
  button.addEventListener('click', onPress);
  return {
    id,
    button,
    update(state: GameState, chosen: boolean): void {
      const item = getShopItem(state, id);
      const can = item.cost !== null && state.money >= item.cost;
      picture.src = item.picture;
      name.textContent = item.name;
      price.textContent =
        item.cost === null ? t('shop.max') : t('hud.money', { value: formatMoney(item.cost) });
      button.classList.toggle('pode', can);
      button.classList.toggle('nao-tem', !item.owned);
      button.setAttribute('aria-pressed', String(chosen));
    },
  };
}

export function createShop(parent: HTMLElement, handlers: ShopHandlers): Shop {
  const screen = createElement(parent, 'shop');
  screen.hidden = true;
  const money = createHeader(screen, handlers.onClose);
  const list = createElement(screen, 'artigos');
  let chosen: ItemId = 'scrubber';
  let shown: GameState | null = null;

  const buy = (): void => {
    if (chosen === 'scrubber') handlers.onBuy('size');
    else if ((TOOL_ITEMS as readonly ItemId[]).includes(chosen))
      handlers.onBuyTool(chosen as GariToolId);
    else handlers.onBuy(chosen as UpgradeId);
  };
  const detail = createShopDetail(screen, buy);
  const perks = createElement(screen, 'shop-perks');

  const draw = (state: GameState): void => {
    shown = state;
    money.textContent = t('hud.money', { value: formatMoney(state.money) });
    showPerks(perks, state);
    for (const tile of tiles) tile.update(state, tile.id === chosen);
    detail.update(getShopItem(state, chosen), state.money);
  };
  const pick = (id: ItemId): void => {
    chosen = id;
    if (shown) draw(shown);
  };
  /** Apertar escolhe; apertar o já escolhido leva ao botão de comprar. */
  const press = (id: ItemId): void => {
    if (id === chosen) detail.focusBuy();
    else pick(id);
  };
  const group = (title: TextKey, className: string, ids: readonly ItemId[]) => {
    createElement(list, 'artigos-titulo', 'h2').textContent = t(title);
    const row = createElement(list, className);
    return ids.map((id) =>
      createTile(
        row,
        id,
        () => pick(id),
        () => press(id),
      ),
    );
  };
  const tiles = [
    ...group('stall.tools', 'grade ferramentas-grade', TOOL_ITEMS),
    ...group('stall.you', 'grade', PERSON_ITEMS),
  ];

  return {
    open(state) {
      screen.hidden = false;
      draw(state);
      tiles.find((tile) => tile.id === chosen)?.button.focus();
    },
    hide() {
      screen.hidden = true;
    },
    update(state) {
      draw(state);
      detail.celebrate();
    },
  };
}
