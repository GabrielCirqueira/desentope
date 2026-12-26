import { HUD } from '#configuracao/painel/painel';
import type { GameState } from '#regras/partida/estado';
import { t } from '../../locales';
import { formatMoney } from '../format';
import { createElement, createText } from './dom';

export function createMoney(parent: HTMLElement) {
  const box = createElement(parent, 'chapa dinheiro');
  const text = createText(box, '', 'span');
  const gain = createText(box, 'solto', 'span');
  gain.element.hidden = true;
  let last = -1;
  let total = 0;
  let until = 0;
  return {
    /** Venda ou raro: o "+$" ao lado, somando o que vier enquanto está na tela. */
    gain(amount: number): void {
      const now = performance.now() / 1000;
      total = now > until ? amount : total + amount;
      until = now + HUD.gainSeconds;
      gain.set(t('hud.gain', { value: formatMoney(total) }));
    },
    update(state: GameState): void {
      gain.element.hidden = performance.now() / 1000 > until;
      if (state.money === last) return;
      last = state.money;
      text.set(t('hud.money', { value: formatMoney(state.money) }));
    },
  };
}
