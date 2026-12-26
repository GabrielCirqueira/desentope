import { PARTY } from '#configuracao/moradores/moradores';
import { REVIVAL_HUD } from '#configuracao/painel/avisos-da-reabertura';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';
import { type TextKey, t } from '../../../locales/index';
import '../../estilos/painel/reabertura.css';
import { createRequestCard } from '#interface/painel/pedidos/cartao-do-pedido';
import { createElement } from '#interface/pecas/escrever-no-html';
import { dataOf, type RegionData } from '#regras/regioes/dados-da-regiao';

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
      return {
        title: t('repair.thanks'),
        detail: event.tip > 0 ? `+${money(event.tip)}` : '',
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
  const card = createRequestCard(parent);
  const banner = createElement(parent, 'faixa-festa');
  line(banner, 'faixa-titulo', t('party.title'));
  line(banner, 'detalhe', t('party.text'));
  banner.hidden = true;
  const shown: Toast[] = [];

  const push = (title: string, detail: string, kind: string): void => {
    const element = createElement(toasts, `aviso-vida ${kind}`);
    line(element, 'aviso-titulo', title);
    if (detail) line(element, 'detalhe', detail);
    shown.push({ element, left: REVIVAL_HUD.toastSeconds });
    while (shown.length > REVIVAL_HUD.toastsShown) shown.shift()?.element.remove();
  };

  return {
    react(event: GameEvent, state: GameState): void {
      const text = eventToast(event, dataOf(state));
      if (text) push(text.title, text.detail, text.kind);
      card.react(event);
    },
    update(state: GameState, seconds: number): void {
      for (const [index, item] of [...shown.entries()].reverse()) {
        item.left -= seconds;
        if (item.left > 0) continue;
        item.element.remove();
        shown.splice(index, 1);
      }
      card.update(state, seconds);
      // A faixa fica nos primeiros segundos da festa; a roda na fonte dura mais.
      const left = state.revival.partySeconds ?? 0;
      banner.hidden = left <= PARTY.gatherSeconds - PARTY.bannerSeconds;
    },
  };
}
