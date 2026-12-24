import type { UpgradeId } from '../../config/upgrades';
import { t } from '../../locales';
import type { CardModel } from './upgrade-card-model';

function child(parent: HTMLElement, tag: string, className: string): HTMLElement {
  const element = document.createElement(tag);
  element.className = className;
  parent.append(element);
  return element;
}

export function createUpgradeCard(parent: HTMLElement, id: UpgradeId, onBuy: () => void) {
  const card = child(parent, 'div', 'card');
  card.dataset.upgrade = id;
  child(card, 'h2', 'card-name').textContent = t(`upgrade.${id}.name`);
  const level = child(card, 'p', 'card-level');
  const effect = child(card, 'p', 'card-effect');
  const bars = child(card, 'div', 'card-bars');
  const before = child(bars, 'span', 'card-bar');
  const after = child(bars, 'span', 'card-bar card-bar-next');
  const button = child(card, 'button', 'card-buy') as HTMLButtonElement;
  button.type = 'button';
  button.addEventListener('click', onBuy);
  let shown = '';

  return {
    update(model: CardModel): void {
      const key = `${model.status}|${model.level}|${model.effect}|${model.action}`;
      // Só mexe no HTML quando algo muda.
      if (key === shown) return;
      shown = key;
      card.dataset.status = model.status;
      level.textContent = model.level;
      effect.textContent = model.effect;
      bars.hidden = model.bars === null;
      before.style.width = `${(model.bars?.[0] ?? 0) * 100}%`;
      after.style.width = `${(model.bars?.[1] ?? 0) * 100}%`;
      button.textContent = model.action;
      button.disabled = model.status !== 'available';
    },
    celebrate(): void {
      card.classList.remove('card-bought');
      // Força o navegador a recomeçar a animação.
      void card.offsetWidth;
      card.classList.add('card-bought');
    },
  };
}
