// A seta do chamado (lote 9, tópicos 172 e 173): na borda da tela, aponta para onde o pedido aceito
// pede ajuda, quando esse lugar está fora da vista.
import { HUD } from '#configuracao/painel/painel';
import { createElement, createText } from '#interface/pecas/escrever-no-html';
import { getStatsOf } from '#regras/comercio/numeros-das-melhorias';
import { getFreeSpace } from '#regras/lixo/mochila/mochila';
import type { GameState } from '#regras/partida/estado';
import { t } from '../../../locales/index';

const DEGREES = 180 / Math.PI;
const TIP =
  '<svg class="ponta" viewBox="0 0 40 52" aria-hidden="true"><path d="M33 6 8 26l25 20Z" fill="#fff" stroke="#fff" stroke-width="7" stroke-linejoin="round"/></svg>';

/** O ponto que o chamado aceito marca: o alvo, ou o ponto guardado. */
function requestSpot(state: GameState): { x: number; z: number } | null {
  const { request } = state.revival;
  if (request.stage !== 'accepted') return null;
  const target = state.targets[request.targetIndex];
  if (request.targetIndex >= 0 && target) return { x: target.x, z: target.z };
  if (request.spotX === 0 && request.spotZ === 0) return null;
  return { x: request.spotX, z: request.spotZ };
}

export function createRequestArrow(parent: HTMLElement) {
  const box = createElement(parent, 'seta seta-chamado');
  box.innerHTML = TIP;
  const distance = createText(box, '', 'span');
  box.hidden = true;
  let right = false;
  return {
    update(state: GameState): void {
      // A seta vermelha da caçamba tem preferência: com a mochila cheia, a amarela espera.
      const full = getFreeSpace(state, getStatsOf(state).capacity) === 0;
      const spot = full ? null : requestSpot(state);
      if (!spot) {
        box.hidden = true;
        return;
      }
      const { player } = state;
      const toward = Math.atan2(player.x - spot.x, player.z - spot.z);
      const turn = (toward - player.yaw) * DEGREES;
      const degrees = ((((turn + 180) % 360) + 360) % 360) - 180;
      box.hidden = Math.abs(degrees) <= HUD.arrowOffscreenDegrees;
      if (box.hidden) return;
      if (Math.abs(degrees) < HUD.arrowBehindDegrees) right = degrees < 0;
      box.classList.toggle('direita', right);
      const meters = Math.hypot(spot.x - player.x, spot.z - player.z);
      distance.set(t('hud.meters', { meters: Math.round(meters) }));
    },
  };
}
