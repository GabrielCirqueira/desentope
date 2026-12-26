// A pausa: placas à esquerda e o cartão da praça à direita (art/design/telas/Pausa.html).
import type { LayerId } from '#configuracao/lixo/resistencia';
import { createElement } from '#interface/pecas/escrever-no-html';
import { areaAtPoint, getAreaPercent } from '#regras/lixo/areas/areas';
import type { GameState } from '#regras/partida/estado';
import { getCleanPercent } from '#regras/partida/progresso';
import { type TextKey, t } from '../../../locales/index';
import '../../estilos/telas/menu.css';
import { PLAY_ICON } from '#interface/telas/menu/menu';
import { dataOf } from '#regras/regioes/dados-da-regiao';

export interface PauseHandlers {
  onResume(): void;
  onProgress(): void;
  onHelp(): void;
  onOptions(): void;
  /** Salva, espera gravar e vai ao menu. */
  onMenu(): void;
}

function createPlate(parent: HTMLElement, style: string, label: TextKey, onClick: () => void) {
  const button = createElement(parent, `placa ${style}`, 'button') as HTMLButtonElement;
  button.type = 'button';
  createElement(button, '', 'span').textContent = t(label);
  createElement(button, 'lama', 'span').append(document.createElement('img'));
  button.addEventListener('click', onClick);
}

function createNav(screen: HTMLElement, handlers: PauseHandlers): HTMLButtonElement {
  const nav = createElement(screen, 'menu-nav pause-nav', 'nav');
  const resume = createElement(nav, 'placa amarela grande', 'button') as HTMLButtonElement;
  resume.type = 'button';
  const text = createElement(resume, '', 'span');
  createElement(text, '', 'span').textContent = t('menu.continue');
  createElement(text, '', 'small').textContent = t('pause.back');
  resume.insertAdjacentHTML('beforeend', PLAY_ICON);
  resume.addEventListener('click', handlers.onResume);
  createPlate(nav, 'menu-progress', 'menu.progress', handlers.onProgress);
  createPlate(nav, 'menu-help', 'menu.help', handlers.onHelp);
  createPlate(nav, 'menu-options', 'menu.options', handlers.onOptions);
  createPlate(nav, 'menu-quit', 'pause.quit', handlers.onMenu);
  return resume;
}

const bar = (parent: HTMLElement, percent: number): void => {
  createElement(createElement(parent, 'barra'), '', 'i').style.width = `${percent}%`;
};

function drawCard(card: HTMLElement, state: GameState): void {
  card.replaceChildren();
  const clean = Math.floor(getCleanPercent(state));
  const head = createElement(card, 'pause-head');
  createElement(head, 'pause-percent', 'span').textContent = t('hud.percent', { percent: clean });
  createElement(head, '', 'span').textContent = t('pause.clean');
  bar(card, clean);
  const area = areaAtPoint(dataOf(state), state.player.x, state.player.z);
  const rules = dataOf(state).areas[area];
  if (rules) {
    const row = createElement(card, 'pause-area');
    const icon = createElement(row, '', 'img') as HTMLImageElement;
    icon.src = `/icons/3d/areas/${rules.id}.webp`;
    icon.alt = '';
    const column = createElement(row, 'pause-area-text');
    const name = createElement(column, 'pause-area-name');
    const percent = getAreaPercent(state, area);
    createElement(name, '', 'span').textContent = t(`layer.${rules.id as LayerId}`);
    createElement(name, '', 'span').textContent = t('hud.percent', { percent });
    bar(column, percent);
  }
  createElement(card, 'pause-numbers').textContent = t('pause.info', {
    minutes: Math.floor(state.playSeconds / 60),
    rares: state.raresFound.length,
  });
}

export function createPauseScreen(parent: HTMLElement, handlers: PauseHandlers) {
  const screen = createElement(parent, 'screen pause-screen');
  screen.hidden = true;
  createElement(screen, 'menu-pole pause-pole');
  createElement(screen, 'titulo pause-title', 'h1').textContent = t('pause.title');
  const resume = createNav(screen, handlers);
  const card = createElement(screen, 'quadro pause-card');
  return {
    show(state: GameState): void {
      drawCard(card, state);
      screen.hidden = false;
      resume.focus();
    },
    hide(): void {
      screen.hidden = true;
    },
  };
}
