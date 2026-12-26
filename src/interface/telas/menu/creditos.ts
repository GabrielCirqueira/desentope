// Quem fez e com o quê (art/design/telas/Creditos.html).

import { createElement } from '#interface/pecas/escrever-no-html';
import { type TextKey, t } from '../../../locales/index';
import '../../estilos/telas/moldura.css';
import '../../estilos/telas/final.css';
import '../../estilos/telas/progresso.css';

const BLOCKS: readonly (readonly [TextKey, readonly TextKey[]])[] = [
  ['credits.creation', ['credits.name', 'credits.studio']],
  ['credits.madeWith', ['credits.tools', 'credits.models']],
  ['credits.sounds', ['credits.soundsEleven', 'credits.soundsOwn']],
  ['credits.fonts', ['credits.fontsName', 'credits.fontsLicense']],
  ['credits.ai', ['credits.aiText']],
];

export function createCredits(parent: HTMLElement, onBack: () => void) {
  const screen = createElement(parent, 'screen credits-screen');
  screen.hidden = true;
  createElement(screen, 'titulo screen-title', 'h1').textContent = t('credits.title');
  const back = createElement(
    screen,
    'placa fixa centro screen-back',
    'button',
  ) as HTMLButtonElement;
  back.type = 'button';
  createElement(back, '', 'span').textContent = t('screen.back');
  back.addEventListener('click', onBack);
  const card = createElement(screen, 'quadro credits-card');
  for (const [title, lines] of BLOCKS) {
    const block = createElement(card, 'credits-block');
    createElement(block, '', 'h2').textContent = t(title);
    for (const line of lines) createElement(block, '', 'span').textContent = t(line);
  }
  return {
    show(): void {
      screen.hidden = false;
      back.focus();
    },
    hide(): void {
      screen.hidden = true;
    },
  };
}
