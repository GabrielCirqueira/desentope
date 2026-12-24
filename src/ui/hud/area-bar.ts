import { AREAS } from '../../config/areas';
import { HUD } from '../../config/hud';
import type { LayerId } from '../../config/layers';
import { t } from '../../locales';
import { areaAtPoint, getAreaPercent } from '../../sim/areas';
import { getRemainingPieces, getTotalPieces } from '../../sim/progress';
import type { GameState } from '../../sim/state';
import { createElement, createText } from './dom';

/**
 * A barra de cima: mostra a área em que a pessoa está e quanto falta nela. Ao passar para outra,
 * espera meio segundo, para não piscar na divisa. No centro e na calçada, mostra a praça inteira. Some depois de um tempo.
 */
export function createAreaBar(parent: HTMLElement) {
  const box = createElement(parent, 'hud-layer');
  const track = createElement(box, 'hud-track');
  const fill = createElement(track, 'hud-fill');
  const label = createText(box, 'hud-layer-name');
  let shown = -1;
  let pending = -1;
  let pendingSince = 0;
  let last = '';
  let named = -2;
  let hideAt = 0;

  function pickArea(state: GameState): number {
    const here = areaAtPoint(state.player.x, state.player.z);
    if (here === shown) {
      pending = shown;
      return shown;
    }
    if (here !== pending) {
      pending = here;
      pendingSince = state.playSeconds;
    }
    if (state.playSeconds - pendingSince >= HUD.areaSwitchSeconds) shown = here;
    return shown;
  }

  return {
    update(state: GameState): void {
      const area = pickArea(state);
      // O nome da área aparece ao entrar e some; no mapa da pausa fica sempre.
      if (area !== named) {
        named = area;
        hideAt = state.playSeconds + HUD.areaShownSeconds;
      }
      box.hidden = state.playSeconds > hideAt;
      const rules = AREAS[area];
      const total = getTotalPieces();
      const left = getRemainingPieces(state);
      const percent = rules ? getAreaPercent(state, area) : Math.floor((1 - left / total) * 100);
      const key = `${area}|${percent}`;
      if (key === last) return;
      last = key;
      label.element.dataset.layer = rules?.id ?? 'plaza';
      const name = rules ? t(`layer.${rules.id as LayerId}`) : t('hud.plaza');
      label.set(t('hud.layer', { name, percent }));
      // Só transform: não força o navegador a recalcular a página.
      fill.style.transform = `scaleX(${percent / 100})`;
    },
  };
}
