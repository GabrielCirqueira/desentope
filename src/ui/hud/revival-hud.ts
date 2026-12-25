import { REPAIR } from '../../config/repairs';
import { REQUESTS } from '../../config/requests';
import { REVIVAL_HUD } from '../../config/revival-hud';
import { type TextKey, t } from '../../locales';
import type { GameEvent } from '../../sim/events';
import type { GameState } from '../../sim/state';
import '../styles/revival.css';
import { dataOf, type RegionData } from '../../sim/region-data';
import { createElement } from './dom';

const money = (value: number): string => `$${Math.round(value).toLocaleString('pt-BR')}`;

interface Toast {
  element: HTMLElement;
  left: number;
}

function line(parent: HTMLElement, className: string, text: string): void {
  createElement(parent, className, 'span').textContent = text;
}

interface ToastText {
  title: string;
  detail: string;
  kind: string;
}

/** O aviso que cada evento do lote 9 mostra, se mostrar algum. */
function eventToast(event: GameEvent, data: RegionData): ToastText | null {
  switch (event.type) {
    case 'shopOpened': {
      const shop = data.shops[event.index];
      if (!shop) return null;
      const name = t(shop.nameKey as TextKey).toUpperCase();
      return {
        title: t('shop.reopened', { name }),
        detail: t(`perk.${shop.perk}` as TextKey),
        kind: 'loja',
      };
    }
    case 'regionOpened':
      return {
        title: t('region.opened', { name: t(`region.${event.region}`).toUpperCase() }),
        detail: '',
        kind: 'loja',
      };
    case 'regionCleaned':
      return { title: t(`regionClean.${event.region}` as TextKey), detail: '', kind: 'aluguel' };
    case 'stallRent':
      return { title: t('stall.rent'), detail: `+${money(event.money)}`, kind: 'aluguel' };
    case 'plantWatered':
      return { title: t('plant.watered'), detail: `+${money(event.money)}`, kind: 'aluguel' };
    case 'bigBonus':
      return { title: t('big.bonus'), detail: `+${money(event.money)}`, kind: 'aluguel' };
    case 'toyUsed':
      return { title: t(`toy.${event.id}` as TextKey), detail: '', kind: 'pedido' };
    case 'finaleEnded':
      return { title: t('city.plaza'), detail: t('city.plazaDetail'), kind: 'loja' };
    case 'cityCleaned':
      return {
        title: t(event.perfect ? 'city.perfect' : 'city.cleaned'),
        detail: t('city.thanks'),
        kind: 'loja',
      };
    case 'rentPaid':
      return { title: `+${money(event.money)}`, detail: t('shop.rent'), kind: 'aluguel' };
    case 'repairDone': {
      const price = data.repairs[event.index]?.priceDollars ?? 0;
      return {
        title: t('repair.thanks'),
        detail: `+${money(price * REPAIR.refundShare)}`,
        kind: 'conserto',
      };
    }
    case 'requestDone':
      return { title: t('request.done'), detail: `+${money(event.money)}`, kind: 'pedido' };
    case 'dogFound':
      return { title: t('request.dogFound'), detail: '', kind: 'pedido' };
    default:
      return null;
  }
}

/** Faixas de loja aberta, aluguel e prêmio, e o cartão do pedido de um morador. */
export function createRevivalHud(parent: HTMLElement) {
  const toasts = createElement(parent, 'avisos-vida');
  toasts.setAttribute('role', 'status');
  const card = createElement(parent, 'cartao-pedido');
  card.hidden = true;
  const shown: Toast[] = [];
  let doneLeft = 0;

  const push = (title: string, detail: string, kind: string): void => {
    const element = createElement(toasts, `aviso-vida ${kind}`);
    line(element, 'titulo', title);
    if (detail) line(element, 'detalhe', detail);
    shown.push({ element, left: REVIVAL_HUD.toastSeconds });
    while (shown.length > REVIVAL_HUD.toastsShown) shown.shift()?.element.remove();
  };

  const fillCard = (state: GameState): void => {
    const request = state.revival.request;
    const rules = REQUESTS[request.rule];
    if (!rules || !request.giver) return;
    card.replaceChildren();
    const who = createElement(card, 'quem');
    line(who, '', t(`resident.${request.giver}` as TextKey));
    const done = request.stage === 'none';
    createElement(card, 'fala', 'p').textContent = t(rules.textKey as TextKey);
    if (request.stage === 'offered') {
      line(card, 'tecla', t('requestCard.offer'));
      return;
    }
    line(card, 'meta', t(`requestCard.short.${rules.goal}` as TextKey));
    const bar = createElement(card, 'barra');
    const fill = createElement(bar, 'enche');
    const share = done ? 1 : Math.min(1, request.progress / Math.max(1, rules.amount));
    fill.style.width = `${Math.round(share * 100)}%`;
    line(card, 'premio', t('requestCard.prize', { money: money(request.prizeDollars) }));
  };

  return {
    react(event: GameEvent, state: GameState): void {
      const text = eventToast(event, dataOf(state));
      if (text) push(text.title, text.detail, text.kind);
      if (event.type === 'shopOpened' && state.revival.shopOpen.every(Boolean)) {
        push(t('party.title'), t('party.text'), 'loja');
      }
      if (event.type === 'requestDone') doneLeft = REVIVAL_HUD.doneCardSeconds;
      if (event.type === 'requestAccepted' || event.type === 'requestOffered') fillCard(state);
    },
    update(state: GameState, seconds: number): void {
      for (const [index, item] of [...shown.entries()].reverse()) {
        item.left -= seconds;
        if (item.left > 0) continue;
        item.element.remove();
        shown.splice(index, 1);
      }
      const request = state.revival.request;
      doneLeft = Math.max(0, doneLeft - seconds);
      const open = request.stage !== 'none';
      card.hidden = !open;
      if (open) fillCard(state);
    },
  };
}
