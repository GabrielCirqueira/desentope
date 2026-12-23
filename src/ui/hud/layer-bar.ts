import { LAYERS, type LayerId } from '../../config/layers';
import { t } from '../../locales';
import type { GameState } from '../../sim/state';
import { createElement, createText } from './dom';

export function createLayerBar(parent: HTMLElement) {
  const box = createElement(parent, 'hud-layer');
  const track = createElement(box, 'hud-track');
  const fill = createElement(track, 'hud-fill');
  const label = createText(box, 'hud-layer-name');
  let last = '';
  return {
    update(state: GameState): void {
      const layer = LAYERS[state.layerIndex];
      if (!layer) return;
      const left = state.finished ? 0 : state.piecesLeft;
      const percent = Math.floor((1 - left / layer.pieces) * 100);
      const key = `${layer.id}|${percent}`;
      if (key === last) return;
      last = key;
      label.element.dataset.layer = layer.id;
      const name = t(`layer.${layer.id as LayerId}`);
      label.set(t('hud.layer', { name, percent }));
      // Só transform: não força o navegador a recalcular a página.
      fill.style.transform = `scaleX(${percent / 100})`;
    },
  };
}
