// A tecla desenhada: a do teclado e, ao lado, a do controle. O CSS mostra uma das duas.

import { createElement } from '#interface/pecas/escrever-no-html';
import { type TextKey, t } from '../../locales/index';

const PAD: Partial<Record<TextKey, TextKey>> = {
  'key.click': 'pad.rt',
  'key.interact': 'pad.x',
  'key.pause': 'pad.menu',
  'key.run': 'pad.l3',
};

export function createKey(parent: HTMLElement, key: TextKey): void {
  createElement(parent, 'tecla on-keyboard', 'span').textContent = t(key);
  const pad = PAD[key];
  if (pad) createElement(parent, 'tecla on-pad', 'span').textContent = t(pad);
}
