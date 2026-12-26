// O lado direito da barraca: o escolhido, grande, com o antes e o depois e o botão de comprar.

import { ARROW } from '#interface/pecas/cartao-de-melhoria';
import { createElement } from '#interface/pecas/escrever-no-html';
import { formatMoney } from '#interface/pecas/formatar';
import type { ShopItem } from '#interface/telas/barraca/artigos';
import { type TextKey, t } from '../../../locales/index';

const price = (value: number): string => t('hud.money', { value: formatMoney(value) });

function buttonText(item: ShopItem, money: number): string {
  if (item.cost === null) return item.limit;
  if (money < item.cost) return t('stall.lacking', { price: price(item.cost - money) });
  return t(item.owned ? 'stall.upgrade' : 'stall.buy', { price: price(item.cost) });
}

export function createShopDetail(parent: HTMLElement, onBuy: () => void) {
  const box = createElement(parent, 'escolhido');
  const top = createElement(box, 'escolhido-topo');
  const picture = createElement(top, '', 'img') as HTMLImageElement;
  picture.alt = '';
  const words = createElement(top, 'escolhido-textos');
  const name = createElement(words, '', 'h2');
  const about = createElement(words, '', 'p');
  const use = createElement(words, 'serve', 'p');
  const middle = createElement(box, 'escolhido-nivel');
  const level = createElement(middle, '', 'span');
  const fill = createElement(createElement(middle, 'barra'), '', 'i');
  const milestone = createElement(middle, 'marco', 'p');
  const effect = createElement(box, 'efeito');
  const buy = createElement(box, 'comprar', 'button') as HTMLButtonElement;
  buy.type = 'button';
  buy.addEventListener('click', onBuy);

  const writeEffect = (item: ShopItem): void => {
    effect.replaceChildren();
    createElement(effect, '', 'span').textContent = `${t(`stall.${item.id}.row` as TextKey)}:`;
    createElement(effect, item.next ? '' : 'depois', 'span').textContent = item.now;
    if (!item.next) return;
    effect.insertAdjacentHTML('beforeend', ARROW);
    createElement(effect, 'depois', 'b').textContent = item.next;
  };

  return {
    focusBuy: () => buy.focus(),
    update(item: ShopItem, money: number): void {
      picture.src = item.picture;
      box.classList.toggle('nao-tem', !item.owned);
      name.textContent = item.name;
      about.textContent = t(`stall.${item.id}` as TextKey);
      use.textContent = t('stall.use', { what: t(`stall.${item.id}.for` as TextKey) });
      level.textContent = item.owned
        ? t('shop.level', { level: item.level, max: item.maxLevel })
        : t('stall.missing');
      fill.style.width = `${(item.level / item.maxLevel) * 100}%`;
      milestone.textContent = item.milestone ?? '';
      milestone.hidden = item.milestone === null;
      writeEffect(item);
      buy.textContent = buttonText(item, money);
      buy.classList.toggle('pode', item.cost !== null && money >= item.cost);
    },
    celebrate(): void {
      box.classList.remove('comprou');
      // Força o navegador a recomeçar a animação.
      void box.offsetWidth;
      box.classList.add('comprou');
    },
  };
}
