import { HUD } from '../../config/hud';
import type { LayerId } from '../../config/layers';
import { t } from '../../locales';
import { areaAtPoint, getAreaPercent } from '../../sim/areas';
import { dataOf } from '../../sim/region-data';
import type { GameState } from '../../sim/state';
import { createElement, createText } from './dom';

/**
 * A barra presa embaixo da placa: desce ao entrar numa área e sobe ao sair. Espera meio segundo
 * antes de trocar, para não piscar na divisa.
 */
export function createAreaBar(parent: HTMLElement) {
  const box = createElement(parent, 'area');
  box.hidden = true;
  const line = createElement(box, '', 'p');
  const name = createText(line, '', 'span');
  const percentText = createText(line, '', 'span');
  const fill = createElement(createElement(box, 'barra'), '', 'i');
  let shown = -1;
  let pending = -1;
  let pendingSince = 0;
  let last = '';

  function pickArea(state: GameState): number {
    const here = areaAtPoint(dataOf(state), state.player.x, state.player.z);
    if (here === shown) {
      pending = shown;
      return shown;
    }
    if (here !== pending) {
      pending = here;
      pendingSince = state.playSeconds;
    }
    // Partida carregada volta no tempo: aí troca na hora.
    const waited = state.playSeconds - pendingSince;
    if (waited >= HUD.areaSwitchSeconds || waited < 0) shown = here;
    return shown;
  }

  return {
    update(state: GameState): void {
      const area = pickArea(state);
      const rules = dataOf(state).areas[area];
      box.hidden = !rules;
      // Ao sair, a barra sobe com o que tinha.
      if (!rules) return;
      const percent = getAreaPercent(state, area);
      const key = `${area}|${percent}`;
      if (key === last) return;
      last = key;
      name.set(t(`layer.${rules.id as LayerId}`));
      percentText.set(t('hud.percent', { percent }));
      fill.style.width = `${percent}%`;
    },
  };
}
