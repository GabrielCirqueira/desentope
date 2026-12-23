import { t } from '../../locales';
import { getRemainingPieces } from '../../sim/progress';
import type { GameState } from '../../sim/state';
import { formatCount } from '../format';
import { createText } from './dom';

export function createCounter(parent: HTMLElement) {
  const text = createText(parent, 'hud-counter');
  let last = -1;
  return {
    update(state: GameState): void {
      const remaining = getRemainingPieces(state);
      if (remaining === last) return;
      last = remaining;
      text.set(t('hud.remaining', { value: formatCount(remaining) }));
    },
  };
}
