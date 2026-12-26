// O cartão do pedido (F19): a fala de perto, o aviso pequeno depois de aceito e o verde do final.

import { REVIVAL_HUD } from '#configuracao/painel/avisos-da-reabertura';
import type { PORTRAITS } from '#configuracao/pedidos/cartao-do-pedido';
import { REQUEST, REQUESTS, type RequestRules } from '#configuracao/pedidos/pedidos';
import { portraitSvg } from '#interface/painel/pedidos/retrato';
import { createElement } from '#interface/pecas/escrever-no-html';
import { residentPose } from '#regras/moradores/moradores';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';
import { type TextKey, t } from '../../../locales/index';

type Giver = keyof typeof PORTRAITS;
const money = (value: number): string => `$${Math.round(value).toLocaleString('pt-BR')}`;

function createParts(parent: HTMLElement) {
  const card = createElement(parent, 'cartao-pedido');
  card.hidden = true;
  const head = createElement(card, 'quem');
  const face = createElement(head, 'retrato');
  const picture = createElement(face, 'rosto');
  const name = createElement(head, 'nome', 'span');
  const speech = createElement(card, 'fala', 'p');
  const task = createElement(card, 'meta');
  const bar = createElement(card, 'barra');
  const fill = createElement(bar, 'enche');
  const prize = createElement(card, 'premio');
  const key = createElement(card, 'tecla');
  return { card, face, picture, name, speech, task, bar, fill, prize, key };
}

/** Perto o bastante para ouvir o pedido. */
function near(state: GameState, giver: Giver): boolean {
  const pose = residentPose(state, giver);
  if (!pose) return false;
  return Math.hypot(state.player.x - pose.x, state.player.z - pose.z) <= REQUEST.offerMeters;
}

export function createRequestCard(parent: HTMLElement) {
  const parts = createParts(parent);
  let giver: Giver = 'cida';
  let doneLeft = 0;
  /** O que está escrito agora: só se reescreve quando muda. */
  let written = '';

  function write(state: GameState, rules: RequestRules): void {
    const { request } = state.revival;
    const offered = request.stage === 'offered';
    const key = `${request.stage}-${request.rule}-${giver}-${request.prizeDollars}`;
    if (key === written) return;
    written = key;
    parts.picture.innerHTML = portraitSvg(giver);
    parts.name.textContent = t(`resident.${giver}` as TextKey);
    parts.speech.textContent = t(rules.textKey as TextKey);
    parts.task.textContent = t(`requestCard.short.${rules.goal}` as TextKey);
    const prize = money(request.prizeDollars);
    parts.prize.textContent = t('requestCard.prize', { money: prize });
    parts.key.textContent = t('requestCard.offer');
    parts.card.classList.toggle('pronto', false);
    parts.speech.hidden = !offered;
    parts.key.hidden = !offered;
    parts.task.hidden = offered;
    parts.bar.hidden = offered;
  }

  /** O anel em volta do retrato enquanto o prêmio vale o dobro. */
  function ring(state: GameState, rules: RequestRules): void {
    const { request } = state.revival;
    const passed = state.playSeconds - request.acceptedAtSeconds;
    const left = request.stage === 'accepted' && rules.bonusSeconds ? rules.bonusSeconds : 0;
    const share = left > 0 ? Math.max(0, 1 - passed / left) : 0;
    parts.face.classList.toggle('com-prazo', share > 0);
    parts.face.style.setProperty('--resta', `${Math.round(share * 360)}deg`);
  }

  function celebrate(amount: number): void {
    doneLeft = REVIVAL_HUD.doneCardSeconds;
    written = '';
    parts.card.classList.add('pronto');
    parts.fill.style.width = '100%';
    parts.speech.hidden = true;
    parts.key.hidden = true;
    parts.task.hidden = true;
    parts.bar.hidden = false;
    parts.prize.textContent = t('requestCard.done', { money: money(amount) });
    parts.face.classList.remove('com-prazo');
  }

  return {
    react(event: GameEvent): void {
      if (event.type === 'requestDone') celebrate(event.money);
    },
    update(state: GameState, seconds: number): void {
      const { request } = state.revival;
      doneLeft = Math.max(0, doneLeft - seconds);
      const rules = REQUESTS[request.rule];
      if (request.stage === 'none' || !rules || !request.giver) {
        parts.card.hidden = doneLeft <= 0;
        return;
      }
      giver = request.giver;
      parts.card.hidden = request.stage === 'offered' && !near(state, giver);
      write(state, rules);
      ring(state, rules);
      const share = Math.min(1, request.progress / Math.max(1, rules.amount));
      parts.fill.style.width = `${Math.round(share * 100)}%`;
    },
  };
}
