import type { GameState } from '../../sim/state';
import '../styles/hud.css';
import { createAreaBar } from './area-bar';
import { createBackpack } from './backpack';
import { createCompassArrow } from './compass-arrow';
import { createCounter } from './counter';
import { createElement } from './dom';
import { createHints } from './hints';
import { createHoldRing } from './hold-ring';
import { createMilestone } from './milestone';
import { createMoney } from './money';
import { createNextUpgrade } from './next-upgrade';
import { createTargetLabel } from './target-label';

export interface Hud {
  update(state: GameState): void;
  setVisible(visible: boolean): void;
  /** Quanto o contador já subiu no voo do começo, de 0 a 1. */
  setRise(fraction: number): void;
}

export function createHud(parent: HTMLElement): Hud {
  const root = createElement(parent, 'hud');
  const top = createElement(root, 'hud-top');
  const counter = createCounter(top);
  const parts = [
    counter,
    createAreaBar(top),
    createCompassArrow(root),
    createMoney(root),
    createBackpack(root),
    createNextUpgrade(root),
    createHints(root),
    createTargetLabel(root),
    createHoldRing(root),
    createMilestone(root),
  ];
  return {
    setRise: counter.setRise,
    update(state) {
      for (const part of parts) part.update(state);
    },
    setVisible(visible) {
      root.hidden = !visible;
    },
  };
}
