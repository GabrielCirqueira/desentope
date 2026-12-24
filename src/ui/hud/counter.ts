import { HUD } from '../../config/hud';
import { t } from '../../locales';
import { getDirtLeft } from '../../sim/progress';
import type { GameState } from '../../sim/state';
import { formatCount } from '../format';
import { createText } from './dom';

/** A "sujeira restante": cai de forma contínua e mostra o tamanho das quedas grandes. */
export function createCounter(parent: HTMLElement) {
  const label = createText(parent, 'hud-counter-label');
  label.set(t('hud.dirtLeft'));
  const text = createText(parent, 'hud-counter');
  const drop = createText(parent, 'hud-drop');
  let shown = -1;
  let written = -1;
  let target = -1;
  let time = 0;
  let dropUntil = 0;
  let rise = 1;
  return {
    /** No voo do começo, o número sobe de zero até o valor. */
    setRise(fraction: number): void {
      rise = fraction;
    },
    update(state: GameState): void {
      const left = getDirtLeft(state);
      const now = performance.now() / 1000;
      const dt = now - time;
      time = now;
      if (target >= 0 && target - left >= HUD.bigDropPoints) {
        drop.set(t('hud.drop', { value: formatCount(target - left) }));
        dropUntil = now + HUD.dropSeconds;
      }
      target = left;
      drop.element.hidden = now > dropUntil;
      // Partida nova ou carregada: o número pula direto.
      const jumps = shown < 0 || left > shown;
      shown = jumps ? left : shown + (left - shown) * Math.min(1, dt / HUD.counterSeconds);
      const value = Math.round((Math.abs(shown - left) < 1 ? left : shown) * rise);
      if (value === written) return;
      written = value;
      text.set(formatCount(value));
    },
  };
}
