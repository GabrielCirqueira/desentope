// Embaixo, no centro: uma dica por vez, com a tecla desenhada.
import { HUD } from '#configuracao/painel/painel';
import { createElement } from '#interface/pecas/escrever-no-html';
import { createKey } from '#interface/pecas/tecla';
import type { GameState } from '#regras/partida/estado';
import { getActiveHint, getPrompt, type Hint } from '#regras/pedidos/dicas';
import { type TextKey, t } from '../../../locales/index';

/** As teclas de cada dica; duas viram "1 a 4". */
const KEYS: Record<Hint | 'skip' | 'slow', readonly TextKey[]> = {
  wipe: ['key.click'],
  run: ['key.run'],
  pile: ['key.click'],
  big: ['key.click'],
  drain: ['key.click'],
  sell: [],
  buy: ['key.first', 'key.last'],
  collection: ['key.pause'],
  repair: ['key.interact'],
  shop: ['key.interact'],
  request: ['key.interact'],
  rake: [],
  cida: [],
  hook: [],
  area: [],
  skip: ['key.interact'],
  slow: [],
};

export function createHints(parent: HTMLElement) {
  const box = createElement(parent, 'dica');
  box.hidden = true;
  let shown: keyof typeof KEYS | null = null;
  let slowLeft = 0;
  let enabled = true;

  const draw = (hint: keyof typeof KEYS): void => {
    box.replaceChildren();
    for (const [index, key] of KEYS[hint].entries()) {
      if (index > 0) createElement(box, 'on-keyboard', 'span').textContent = t('key.range');
      createKey(box, key);
    }
    // No controle, comprar começa abrindo os cartões.
    if (hint === 'buy') createElement(box, 'tecla on-pad', 'span').textContent = t('pad.x');
    createElement(box, '', 'span').textContent = t(`hint.${hint}`);
  };

  return {
    setEnabled(value: boolean): void {
      enabled = value;
      if (value) return;
      box.hidden = true;
      shown = null;
    },
    /** O jogo ficou pesado: a dica toma o lugar das outras por um tempo. */
    warnSlow(): void {
      slowLeft = HUD.slowHintSeconds;
    },
    update(state: GameState, seconds: number): void {
      slowLeft -= seconds;
      if (!enabled) return;
      // As outras ações aparecem embaixo da mira.
      const lesson = getPrompt(state) === 'skip' ? 'skip' : getActiveHint(state);
      const next = slowLeft > 0 ? 'slow' : lesson;
      if (next === shown) return;
      shown = next;
      box.hidden = !next;
      if (next) draw(next);
    },
  };
}
