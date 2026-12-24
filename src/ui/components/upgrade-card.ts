// Um cartão só, em duas medidas: o rápido (E) e o da banca.
import type { UpgradeId } from '../../config/upgrades';
import { t } from '../../locales';
import { createElement } from '../hud/dom';
import { UPGRADE_PICTURES } from '../hud/next-upgrade';
import type { CardModel } from './upgrade-card-model';

export type CardSize = 'quick' | 'shop';

// A seta "→" não existe na fonte: desenho de art/design/telas/HudCartoes.html.
const ARROW =
  '<svg aria-hidden="true" width="26" height="18" viewBox="0 0 26 18"><path d="M2 9h20M15 2.5l7 6.5-7 6.5" fill="none" stroke="#FFC629" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function createParts(card: HTMLElement, id: UpgradeId, size: CardSize, key: number) {
  const head = createElement(card, 'carta-topo', 'span');
  const image = createElement(head, '', 'img') as HTMLImageElement;
  image.src = UPGRADE_PICTURES[id];
  image.alt = '';
  const titles = createElement(head, 'carta-titulo', 'span');
  createElement(titles, '', 'strong').textContent = t(`upgrade.${id}.name`);
  const level = createElement(titles, 'carta-nivel', 'span');
  const effect = createElement(card, 'carta-efeito', 'span');
  const bar = size === 'shop' ? createElement(createElement(card, 'barra', 'span'), '', 'i') : null;
  const price = createElement(card, 'carta-preco', 'span');
  if (size === 'quick') createElement(card, '', 'u').textContent = String(key);
  return { level, effect, bar, price };
}

function writeEffect(element: HTMLElement, size: CardSize, model: CardModel): void {
  if (size === 'shop') {
    element.textContent = model.description;
    return;
  }
  const [now, next] = model.change;
  element.textContent = now;
  if (next === undefined) return;
  element.insertAdjacentHTML('beforeend', ARROW);
  element.append(next);
}

export function createUpgradeCard(
  parent: HTMLElement,
  id: UpgradeId,
  size: CardSize,
  key: number,
  onBuy: () => void,
) {
  const card = createElement(parent, 'carta', 'button') as HTMLButtonElement;
  if (size === 'shop') card.classList.add('placa', 'fixa');
  card.type = 'button';
  card.addEventListener('click', onBuy);
  const { level, effect, bar, price } = createParts(card, id, size, key);
  let shown = '';

  return {
    update(model: CardModel): void {
      const next = `${model.status}|${model.level}|${model.action}`;
      // Só mexe no HTML quando algo muda.
      if (next === shown) return;
      shown = next;
      card.dataset.status = model.status;
      card.disabled = model.status !== 'available';
      const params = { level: model.level, max: model.maxLevel, tool: model.tool };
      const named = size === 'shop' && model.tool;
      level.textContent = t(named ? 'card.toolLevel' : 'shop.level', params);
      writeEffect(effect, size, model);
      if (bar) bar.style.width = `${(model.level / model.maxLevel) * 100}%`;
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
