// "Começar do zero?" (art/design/telas/NovaFaxina.html).

import { createElement } from '#interface/pecas/escrever-no-html';
import { type TextKey, t } from '../../../locales/index';
import '../../estilos/telas/menu.css';

function createButton(
  parent: HTMLElement,
  style: string,
  label: TextKey,
  onClick: () => void,
): HTMLButtonElement {
  const button = createElement(parent, `placa fixa centro ${style}`, 'button') as HTMLButtonElement;
  button.type = 'button';
  createElement(button, '', 'span').textContent = t(label);
  button.addEventListener('click', onClick);
  return button;
}

export function createConfirm(parent: HTMLElement, onAccept: () => void, onCancel: () => void) {
  const screen = createElement(parent, 'screen confirm-screen');
  screen.hidden = true;
  const card = createElement(screen, 'quadro confirm-card');
  createElement(card, 'titulo confirm-title', 'h1').textContent = t('confirm.title');
  const question = createElement(card, 'confirm-question', 'p');
  createElement(card, 'confirm-loss', 'p').textContent = t('confirm.loss');
  const row = createElement(card, 'confirm-buttons');
  const keep = createButton(row, 'amarela confirm-keep', 'confirm.cancel', onCancel);
  const drop = createButton(row, 'confirm-drop', 'confirm.accept', onAccept);
  createElement(drop, 'lama', 'span').append(document.createElement('img'));
  return {
    show(cleanPercent: number): void {
      question.textContent = t('confirm.question', { percent: cleanPercent });
      screen.hidden = false;
      // O foco começa em quem não apaga nada.
      keep.focus();
    },
    hide(): void {
      screen.hidden = true;
    },
  };
}
