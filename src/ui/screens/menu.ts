// O menu por cima da praça que se limpa (art/design/telas/Main.html e MenuPrimeira.html).
import { type TextKey, t } from '../../locales';
import { createElement } from '../hud/dom';
import '../styles/menu.css';
import { createMenuWipe } from './menu-wipe';

export type SaveNotice = 'broken' | 'old' | 'changed' | null;

export interface MenuHandlers {
  onContinue(): void;
  onNewGame(): void;
  onProgress(): void;
  onHelp(): void;
  onOptions(): void;
  onCredits(): void;
  /** Só no programa instalado; no navegador, o botão não existe. */
  onQuit: (() => void) | null;
}

export interface MenuView {
  canContinue: boolean;
  cleanPercent: number;
  notice: SaveNotice;
  /** Vindo do jogo, a praça do menu está suja outra vez. */
  fresh: boolean;
}

const PLAY =
  '<svg width="38" height="44" viewBox="0 0 38 44" aria-hidden="true"><path d="M5 4.5 34 22 5 39.5Z" fill="#14264D" stroke="#14264D" stroke-width="5" stroke-linejoin="round"/></svg>';

function createPlate(
  parent: HTMLElement,
  style: string,
  label: TextKey,
  onClick: () => void,
): HTMLButtonElement {
  const button = createElement(parent, `placa ${style}`, 'button') as HTMLButtonElement;
  button.type = 'button';
  createElement(button, '', 'span').textContent = t(label);
  createElement(button, 'lama', 'span').append(document.createElement('img'));
  button.addEventListener('click', onClick);
  return button;
}

/** O botão grande: Continuar ou Começar, com o quanto já foi feito. */
function createMain(parent: HTMLElement, onClick: () => void) {
  const button = createElement(parent, 'placa amarela grande', 'button') as HTMLButtonElement;
  button.type = 'button';
  const text = createElement(button, '', 'span');
  const label = createElement(text, '', 'span');
  const detail = createElement(text, '', 'small');
  button.insertAdjacentHTML('beforeend', PLAY);
  button.addEventListener('click', onClick);
  return { button, label, detail };
}

function createNav(screen: HTMLElement, handlers: MenuHandlers) {
  const nav = createElement(screen, 'menu-nav', 'nav');
  const main = createMain(nav, handlers.onContinue);
  const restart = createPlate(nav, 'menu-new', 'menu.newGame', handlers.onNewGame);
  const progress = createPlate(nav, 'menu-progress', 'menu.progress', handlers.onProgress);
  createPlate(nav, 'menu-help', 'menu.help', handlers.onHelp);
  createPlate(nav, 'menu-options', 'menu.options', handlers.onOptions);
  if (handlers.onQuit) createPlate(nav, 'menu-quit', 'menu.quit', handlers.onQuit);
  return { nav, main, restart, progress };
}

export function createMenu(parent: HTMLElement, handlers: MenuHandlers) {
  const screen = createElement(parent, 'menu-screen');
  screen.hidden = true;
  const wipe = createMenuWipe(screen);
  createElement(screen, 'menu-pole');
  const front = createElement(screen, 'menu-front');
  const logo = createElement(front, 'menu-logo', 'img') as HTMLImageElement;
  logo.src = '/ui/logo.webp';
  logo.alt = t('game.title');
  const { nav, main, restart, progress } = createNav(front, handlers);
  const corner = createElement(front, 'menu-corner');
  const notice = createElement(corner, 'menu-chip', 'span');
  const credits = createElement(corner, 'menu-chip', 'button') as HTMLButtonElement;
  credits.type = 'button';
  credits.textContent = t('credits.title');
  credits.addEventListener('click', handlers.onCredits);
  createElement(corner, 'menu-chip', 'span').textContent = t('menu.wipe');

  const write = (view: MenuView): void => {
    const { canContinue, cleanPercent } = view;
    main.label.textContent = t(canContinue ? 'menu.continue' : 'menu.start');
    main.detail.textContent = canContinue
      ? t('menu.cleanShare', { percent: cleanPercent })
      : t('menu.waiting');
    restart.hidden = !canContinue;
    progress.hidden = !canContinue;
    nav.classList.toggle('first', !canContinue);
    notice.hidden = view.notice === null;
    if (view.notice) notice.textContent = t(`save.${view.notice}`);
  };

  return {
    show(view: MenuView): void {
      write(view);
      if (view.fresh) wipe.reset();
      screen.classList.add('screen');
      screen.hidden = false;
      front.hidden = false;
      wipe.start();
      main.button.focus();
    },
    hide(): void {
      screen.hidden = true;
      screen.classList.remove('screen');
      wipe.stop();
    },
    /** Por baixo das telas abertas pelo menu fica só a foto, como a pessoa a deixou. */
    keepBackdrop(): void {
      screen.hidden = false;
      front.hidden = true;
      wipe.stop();
    },
  };
}
