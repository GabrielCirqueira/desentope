// O total da venda, acima da mira: "+$257" e, com a carga cheia, o quanto veio a mais.
import { HUD } from '#configuracao/painel/painel';
import type { GameEvent } from '#regras/partida/eventos';
import { t } from '../../locales';
import { formatMoney } from '../format';
import { createElement } from './dom';
import '../styles/sale-toast.css';

export function createSaleToast(parent: HTMLElement) {
  const box = createElement(parent, 'venda-total');
  const total = createElement(box, 'solto', 'span');
  const extra = createElement(box, 'extra', 'span');
  box.hidden = true;
  let until = 0;
  return {
    react(event: GameEvent): void {
      if (event.type !== 'sold') return;
      until = performance.now() + HUD.saleSeconds * 1000;
      total.textContent = t('hud.gain', { value: formatMoney(event.money) });
      extra.hidden = event.load === 'part';
      if (event.load !== 'part')
        extra.textContent = t(`sale.${event.load}`, { percent: Math.round(event.bonus * 100) });
      box.hidden = false;
    },
    update(): void {
      if (!box.hidden && performance.now() > until) box.hidden = true;
    },
  };
}
