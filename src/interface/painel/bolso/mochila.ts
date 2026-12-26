import { createElement, createText } from '#interface/pecas/escrever-no-html';
import { getStatsOf } from '#regras/comercio/numeros-das-melhorias';
import { getBackpackCount } from '#regras/lixo/mochila/mochila';
import type { GameState } from '#regras/partida/estado';
import { t } from '../../../locales/index';

/** A mochila, embaixo à esquerda. Aparece na primeira peça recolhida. */
export function createBackpack(parent: HTMLElement) {
  const box = createElement(parent, 'chapa mochila');
  const image = document.createElement('img');
  image.src = '/icons/3d/upgrades/backpack.webp';
  image.alt = t('upgrade.backpack.name');
  box.append(image);
  const column = createElement(box, '');
  const line = createElement(column, '', 'strong');
  const amount = createText(line, '', 'span');
  const total = createText(line, '', 'small');
  const fill = createElement(createElement(column, 'barra'), '', 'i');
  let shown = '';
  return {
    update(state: GameState): void {
      const count = getBackpackCount(state);
      const level = state.levels.backpack;
      box.hidden = count === 0 && level === 0 && state.stats.sales === 0;
      const next = `${count}|${level}`;
      if (next === shown) return;
      shown = next;
      const { capacity } = getStatsOf(state);
      const full = count >= capacity;
      amount.set(full ? t('hud.full') : String(count));
      total.set(full ? '' : t('hud.ofTotal', { capacity }));
      fill.style.width = `${Math.min(100, (count / capacity) * 100)}%`;
      // A classe entra uma vez ao encher: o balanço toca uma vez só.
      box.classList.toggle('cheia', full);
    },
  };
}
