// Só aparece quando o navegador não deixa prender o mouse sozinho (art/design/telas/Clique.html).

import { createElement } from '#interface/pecas/escrever-no-html';
import { type TextKey, t } from '../../../locales/index';
import '../../estilos/telas/entrada.css';

export interface ClickToPlay {
  setVisible(visible: boolean): void;
}

const KEYS: readonly (readonly [readonly TextKey[], TextKey])[] = [
  [['key.w', 'key.a', 'key.s', 'key.d'], 'play.walk'],
  [['key.mouse'], 'play.look'],
  [['key.click'], 'play.clean'],
];

export function createClickToPlay(parent: HTMLElement, onClick: () => void): ClickToPlay {
  const screen = createElement(parent, 'click-to-play', 'button') as HTMLButtonElement;
  screen.type = 'button';
  const call = createElement(screen, 'placa amarela fixa', 'span');
  createElement(call, '', 'span').textContent = t('play.click');
  const help = createElement(screen, 'shop-chip', 'span');
  for (const [keys, label] of KEYS) {
    for (const key of keys) createElement(help, 'tecla', 'span').textContent = t(key);
    createElement(help, 'click-label', 'span').textContent = t(label);
  }
  screen.addEventListener('click', onClick);
  screen.hidden = true;
  return {
    setVisible(visible) {
      screen.hidden = !visible;
    },
  };
}
