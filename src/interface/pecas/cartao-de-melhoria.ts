// O cartão rápido (E), que se compra sem parar de limpar.
import type { UpgradeId } from '#configuracao/comercio/melhorias';
import { UPGRADE_PICTURES } from '#interface/painel/bolso/proximas-melhorias';
import type { CardModel } from '#interface/pecas/dados-do-cartao-de-melhoria';
import { createElement } from '#interface/pecas/escrever-no-html';
import { t } from '../../locales/index';

// A seta "→" não existe na fonte: desenho de art/design/telas/HudCartoes.html.
export const ARROW =
  '<svg aria-hidden="true" width="26" height="18" viewBox="0 0 26 18"><path d="M2 9h20M15 2.5l7 6.5-7 6.5" fill="none" stroke="#FFC629" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function createParts(card: HTMLElement, id: UpgradeId, key: number) {
  const head = createElement(card, 'carta-topo', 'span');
  const image = createElement(head, '', 'img') as HTMLImageElement;
  image.src = UPGRADE_PICTURES[id];
  image.alt = '';
  const titles = createElement(head, 'carta-titulo', 'span');
  createElement(titles, '', 'strong').textContent = t(`upgrade.${id}.name`);
  const level = createElement(titles, 'carta-nivel', 'span');
  const effect = createElement(card, 'carta-efeito', 'span');
  const price = createElement(card, 'carta-preco', 'span');
  createElement(card, '', 'u').textContent = String(key);
  return { level, effect, price };
}

function writeEffect(element: HTMLElement, model: CardModel): void {
  const [now, next] = model.change;
  element.textContent = now;
  if (next === undefined) return;
  element.insertAdjacentHTML('beforeend', ARROW);
  element.append(next);
}

export function createUpgradeCard(
  parent: HTMLElement,
  id: UpgradeId,
  key: number,
  onBuy: () => void,
) {
  const card = createElement(parent, 'carta', 'button') as HTMLButtonElement;
  card.type = 'button';
  card.addEventListener('click', onBuy);
  const { level, effect, price } = createParts(card, id, key);
  let shown = '';

  return {
    update(model: CardModel): void {
      const next = `${model.status}|${model.level}|${model.action}`;
      // Só mexe no HTML quando algo muda.
      if (next === shown) return;
      shown = next;
      card.dataset.status = model.status;
      card.disabled = model.status !== 'available';
      const params = { level: model.level, max: model.maxLevel };
      level.textContent = t('shop.level', params);
      writeEffect(effect, model);
      price.textContent = model.action;
    },
    celebrate(): void {
      card.classList.remove('carta-comprada');
      // Força o navegador a recomeçar a animação.
      void card.offsetWidth;
      card.classList.add('carta-comprada');
    },
  };
}
