import { t } from '../../locales';
import { getObjective } from '../../sim/hints';
import type { GameState } from '../../sim/state';
import { createText } from './dom';

/** No canto, uma linha de cada vez: o próximo passo da partida. */
export function createObjective(parent: HTMLElement) {
  const text = createText(parent, 'hud-objective');
  return {
    update(state: GameState): void {
      const objective = getObjective(state);
      text.set(objective ? t(`objective.${objective}`) : '');
    },
  };
}
