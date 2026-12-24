import type { UpgradeId } from '../../config/upgrades';
import type { GameEvent } from '../../sim/events';
import type { GameState } from '../../sim/state';
import '../styles/hud.css';
import { createAreaBar } from './area-bar';
import { createBackpack } from './backpack';
import { createCompassArrow } from './compass-arrow';
import { createCounter } from './counter';
import { createCrosshair } from './crosshair';
import { createElement } from './dom';
import { createHints } from './hints';
import { createMilestone } from './milestone';
import { createPocket } from './pocket';
import { createTargetLabel } from './target-label';

export interface Hud {
  update(state: GameState): void;
  setVisible(visible: boolean): void;
  /** O que as peças mostram por um tempo: o ganho de uma venda. */
  react(event: GameEvent): void;
  /** Sem dinheiro para a melhoria pedida. */
  deny(upgrade: UpgradeId): void;
  setCardsOpen(open: boolean): void;
  /** Quanto o contador já subiu no voo do começo, de 0 a 1. */
  setRise(fraction: number): void;
}

export function createHud(parent: HTMLElement): Hud {
  const root = createElement(parent, 'hud');
  const counter = createCounter(root);
  const pocket = createPocket(root);
  const parts = [
    counter,
    createAreaBar(counter.box),
    createCompassArrow(root),
    pocket,
    createBackpack(root),
    createHints(root),
    createTargetLabel(root),
    createCrosshair(root),
    createMilestone(root),
  ];
  return {
    setRise: counter.setRise,
    deny: pocket.deny,
    setCardsOpen: pocket.setCardsOpen,
    react(event) {
      if (event.type === 'sold' || event.type === 'rareCollected') pocket.gain(event.money);
    },
    update(state) {
      for (const part of parts) part.update(state);
    },
    setVisible(visible) {
      root.hidden = !visible;
    },
  };
}
