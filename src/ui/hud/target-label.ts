import { t } from '../../locales';
import { getTargetHint } from '../../sim/aim-target';
import type { GameState } from '../../sim/state';
import { createText } from './dom';

/** Junto da mira: o que dá para fazer com o alvo, em poucas palavras. */
export function createTargetLabel(parent: HTMLElement) {
  const text = createText(parent, 'hud-target');
  return {
    update(state: GameState): void {
      const hint = getTargetHint(state);
      if (hint.kind === 'use') text.set(t(`target.use.${hint.target}`));
      else if (hint.kind === 'weak') text.set(t('target.weak', { level: hint.strengthLevel }));
      else if (hint.kind === 'full') text.set(t('target.full'));
      else if (hint.kind === 'locked') text.set(t('target.locked', { count: hint.left }));
      else text.set('');
    },
  };
}
