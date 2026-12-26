// Uma fila só para as faixas: área limpa e os quartos da praça, uma de cada vez.

import { REVIVAL } from '#configuracao/lixo/area-quase-limpa';
import type { LayerId } from '#configuracao/lixo/resistencia';
import { HUD } from '#configuracao/painel/painel';
import type { RegionId } from '#configuracao/regioes/regioes';
import { createElement, createText } from '#interface/pecas/escrever-no-html';
import { formatTime } from '#interface/pecas/formatar';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';
import { getCleanPercent } from '#regras/partida/progresso';
import { getLayerRares } from '#regras/raros/raros';
import { t } from '../../../locales/index';

interface Banner {
  title: string;
  detail: string;
}

function areaBanner(state: GameState, area: number, layer: LayerId): Banner {
  const rares = getLayerRares(area);
  const found = rares.filter((id) => state.raresFound.includes(id)).length;
  const seconds = state.playSeconds - (state.stats.layerEndSeconds.at(-2) ?? 0);
  return {
    title: t('banner.area'),
    detail: t('banner.areaDetail', {
      layer: t(`layer.${layer}`),
      time: formatTime(seconds),
      found,
      total: rares.length,
    }),
  };
}

export function createMilestone(parent: HTMLElement, layers: readonly LayerId[]) {
  const box = createElement(parent, 'faixa');
  const title = createText(box, '', 'span');
  const detail = createText(box, '', 'small');
  box.hidden = true;
  const queue: Banner[] = [];
  let left = 0;
  let reached = -1;
  let region: RegionId | null = null;

  const watchShare = (state: GameState): void => {
    // Cada região tem a sua conta: ao trocar, a primeira leitura só anota onde ela está.
    if (state.region !== region) reached = -1;
    region = state.region;
    const share = getCleanPercent(state) / 100;
    const count = REVIVAL.milestones.filter((at) => share >= at).length;
    // Jogo aberto já adiantado não repete a faixa: a primeira leitura só anota onde está.
    if (reached >= 0 && count > reached) {
      const percent = Math.round((REVIVAL.milestones[count - 1] ?? 1) * 100);
      queue.push({ title: t(`banner.milestone.${region}`, { percent }), detail: '' });
    }
    reached = count;
  };

  return {
    react(event: GameEvent, state: GameState): void {
      if (event.type !== 'layerCleared') return;
      const layer = layers[event.layerIndex];
      if (layer) queue.push(areaBanner(state, event.layerIndex, layer));
    },
    /** `seconds`: o tempo que passou à vista; parado, a faixa espera. */
    update(state: GameState, seconds: number): void {
      watchShare(state);
      left -= seconds;
      if (left > 0) return;
      const next = seconds > 0 ? queue.shift() : undefined;
      if (!next) {
        if (seconds > 0) box.hidden = true;
        return;
      }
      left = queue.length > 1 ? HUD.bannerRushSeconds : HUD.bannerSeconds;
      title.set(next.title);
      detail.set(next.detail);
      box.hidden = false;
    },
  };
}
