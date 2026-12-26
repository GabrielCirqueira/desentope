import { HUD } from '#configuracao/painel/painel';
import { createElement, createText } from '#interface/pecas/escrever-no-html';
import { getStatsOf } from '#regras/comercio/numeros-das-melhorias';
import { getFreeSpace } from '#regras/lixo/mochila/mochila';
import type { GameState } from '#regras/partida/estado';
import { dataOf } from '#regras/regioes/dados-da-regiao';
import { t } from '../../../locales/index';

const DEGREES = 180 / Math.PI;

// Desenhos de art/design/telas/HudPecas.html.
const TIP =
  '<svg class="ponta" viewBox="0 0 40 52" aria-hidden="true"><path d="M33 6 8 26l25 20Z" fill="#fff" stroke="#fff" stroke-width="7" stroke-linejoin="round"/></svg>';
const BIN =
  '<svg class="cacamba" viewBox="0 0 54 46" aria-hidden="true"><path d="M3 9h48l-5 28a4 4 0 0 1-4 3H12a4 4 0 0 1-4-3Z" fill="#FFC629" stroke="#14264D" stroke-width="5" stroke-linejoin="round"/><path d="M18 17v14M27 17v14M36 17v14" stroke="#14264D" stroke-width="5" stroke-linecap="round"/></svg>';

/** Onde está a caçamba mais perto: a distância e o ângulo (positivo à esquerda). */
function toBin(state: GameState): { meters: number; degrees: number } {
  const { player } = state;
  const away = (spot: { x: number; z: number }) => Math.hypot(spot.x - player.x, spot.z - player.z);
  const bins = dataOf(state).stations.filter((station) => station.kind === 'dumpster');
  const spot = bins.reduce((best, bin) => (away(bin) < away(best) ? bin : best), bins[0] ?? player);
  // O yaw 0 olha para -Z.
  const toward = Math.atan2(player.x - spot.x, player.z - spot.z);
  const turn = (toward - player.yaw) * DEGREES;
  return { meters: away(spot), degrees: ((((turn + 180) % 360) + 360) % 360) - 180 };
}

/** Com a mochila cheia há um tempo e a caçamba fora da vista, a seta na borda aponta o lado. */
export function createCompassArrow(parent: HTMLElement) {
  const box = createElement(parent, 'seta');
  box.innerHTML = `${TIP}${BIN}`;
  const distance = createText(box, '', 'span');
  box.hidden = true;
  let fullSince = -1;
  let right = false;
  return {
    update(state: GameState): void {
      const full = getFreeSpace(state, getStatsOf(state).capacity) === 0;
      if (!full) fullSince = -1;
      else if (fullSince < 0) fullSince = state.playSeconds;
      const { meters, degrees } = toBin(state);
      const late = full && state.playSeconds - fullSince >= HUD.arrowDelaySeconds;
      const show = late && Math.abs(degrees) > HUD.arrowOffscreenDegrees;
      box.hidden = !show;
      if (!show) return;
      // Quase atrás, o lado não muda a cada passo.
      if (Math.abs(degrees) < HUD.arrowBehindDegrees) right = degrees < 0;
      box.classList.toggle('direita', right);
      distance.set(t('hud.meters', { meters: Math.round(meters) }));
    },
  };
}
