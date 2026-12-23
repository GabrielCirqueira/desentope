import { t } from '../../locales';
import { getActiveHint, getPrompt } from '../../sim/hints';
import type { GameState } from '../../sim/state';
import { createText } from './dom';

/** Embaixo, no centro: a ação possível agora ou, sem ela, a dica da vez. */
export function createHints(parent: HTMLElement) {
  const text = createText(parent, 'hud-hint');
  return {
    update(state: GameState): void {
      const prompt = getPrompt(state);
      if (prompt) {
        text.set(t(`prompt.${prompt}`));
        return;
      }
      const hint = getActiveHint(state);
      text.set(hint ? t(`hint.${hint}`) : '');
    },
  };
}
