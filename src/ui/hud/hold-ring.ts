import { bigProgress } from '../../sim/big-objects';
import type { GameState } from '../../sim/state';
import { createElement } from './dom';
import '../styles/hold-ring.css';

// Muda só quando o progresso anda esta fração: escrever a cada quadro custa caro.
const STEP = 0.01;

/** Anel em volta da mira com o quanto o objeto grande já cedeu. */
export function createHoldRing(parent: HTMLElement) {
  const ring = createElement(parent, 'hold-ring');
  ring.hidden = true;
  let shown = -1;
  return {
    update(state: GameState): void {
      const target = state.targets[state.aimTarget];
      const progress = target?.kind === 'big' && target.damage > 0 ? bigProgress(target) : -1;
      if (Math.abs(progress - shown) < STEP && progress < 0 === shown < 0) return;
      shown = progress;
      ring.hidden = progress < 0;
      if (progress >= 0) ring.style.setProperty('--progress', String(Math.min(1, progress)));
    },
  };
}
