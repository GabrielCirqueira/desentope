// As quatro melhorias sempre à vista, com a tecla: a que dá para comprar acende.
import { UPGRADE_IDS, type UpgradeId } from '#configuracao/comercio/melhorias';
import { createElement, createText } from '#interface/pecas/escrever-no-html';
import { formatMoney } from '#interface/pecas/formatar';
import { canBuy, getUpgradeCost, upgradeCap } from '#regras/comercio/melhorias';
import type { GameState } from '#regras/partida/estado';
import { t } from '../../../locales/index';

export const UPGRADE_PICTURES: Record<UpgradeId, string> = {
  size: '/icons/3d/tools/broom.webp',
  strength: '/icons/3d/upgrades/strength.webp',
  speed: '/icons/3d/upgrades/speed.webp',
  backpack: '/icons/3d/upgrades/backpack.webp',
};

function createSlot(parent: HTMLElement, id: UpgradeId, key: number) {
  const box = createElement(parent, 'vaga');
  const image = document.createElement('img');
  image.src = UPGRADE_PICTURES[id];
  image.alt = t(`upgrade.${id}.name`);
  box.append(image);
  const price = createText(box, '', 'span');
  const fill = createElement(createElement(box, 'barra'), '', 'i');
  createElement(box, '', 'u').textContent = String(key);
  let shown = '';
  return {
    update(state: GameState): void {
      const maxed = state.levels[id] >= upgradeCap(state, id);
      const cost = maxed ? 0 : getUpgradeCost(id, state.levels[id]);
      const share = maxed ? 100 : Math.min(100, Math.floor((state.money / cost) * 100));
      const ready = canBuy(state, id);
      const next = `${maxed}|${cost}|${share}|${ready}`;
      if (next === shown) return;
      shown = next;
      box.classList.toggle('maximo', maxed);
      box.classList.toggle('pode', ready);
      price.set(maxed ? t('hud.max') : t('hud.money', { value: formatMoney(cost) }));
      fill.style.width = `${share}%`;
    },
    /** Sem dinheiro: a vaga balança. */
    deny(): void {
      box.classList.remove('sem');
      // Força o navegador a recomeçar a animação.
      void box.offsetWidth;
      box.classList.add('sem');
    },
  };
}

export function createSlots(parent: HTMLElement) {
  const box = createElement(parent, 'vagas');
  const slots = UPGRADE_IDS.map((id, index) => ({ id, ...createSlot(box, id, index + 1) }));
  return {
    element: box,
    deny(id: UpgradeId): void {
      slots.find((slot) => slot.id === id)?.deny();
    },
    update(state: GameState): void {
      for (const slot of slots) slot.update(state);
    },
  };
}
