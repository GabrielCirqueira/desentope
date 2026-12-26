// A abertura: qualquer tecla, clique ou botão do controle. É o toque que libera o som.

import { createElement } from '#interface/pecas/escrever-no-html';
import { t } from '../../../locales/index';
import '../../estilos/telas/entrada.css';

function createArt(screen: HTMLElement, source: string, className: string, alt = ''): void {
  const image = createElement(screen, className, 'img') as HTMLImageElement;
  image.src = `/ui/${source}.webp`;
  image.alt = alt;
}

export function createTitle(parent: HTMLElement, onStart: () => void) {
  const screen = createElement(parent, 'title-screen');
  screen.hidden = true;
  createArt(screen, 'capa-alta', 'title-photo');
  createArt(screen, 'pingos', 'title-drips');
  createArt(screen, 'logo', 'title-logo', t('game.title'));
  const button = createElement(screen, 'placa amarela fixa title-press', 'button');
  createElement(button, '', 'span').textContent = t('title.press');
  createElement(screen, 'title-note').textContent = t('title.headphones');
  let polling = 0;

  const start = (event?: Event): void => {
    if (screen.hidden) return;
    // Sem isto a mesma tecla apertaria o botão do menu que aparece.
    event?.preventDefault();
    onStart();
  };
  window.addEventListener('keydown', start);
  screen.addEventListener('click', start);
  const poll = (): void => {
    const pads = navigator.getGamepads?.() ?? [];
    if (pads.some((pad) => pad?.buttons.some((b) => b.pressed))) start();
    else polling = requestAnimationFrame(poll);
  };

  return {
    show(): void {
      screen.hidden = false;
      poll();
    },
    hide(): void {
      screen.hidden = true;
      cancelAnimationFrame(polling);
    },
  };
}
