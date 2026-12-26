// O aviso único do jogo (art/design/telas/Avisos.html): título, uma frase e um ou dois botões.

import { createElement } from '#interface/pecas/escrever-no-html';
import { type TextKey, t } from '../../../locales/index';
import '../../estilos/painel/aviso-de-qualidade.css';

export interface NoticeButton {
  label: TextKey;
  /** Sem ação, o botão só fecha o aviso. */
  run?: (() => void) | undefined;
}

export interface NoticeOptions {
  title: TextKey;
  text: string;
  /** O primeiro é o amarelo, e é onde o foco começa. */
  buttons: readonly NoticeButton[];
}

export function createNotice(parent: HTMLElement, { title, text, buttons }: NoticeOptions) {
  const veil = createElement(parent, 'notice');
  veil.setAttribute('role', 'alertdialog');
  const card = createElement(veil, 'quadro notice-card');
  createElement(card, 'notice-title', 'h2').textContent = t(title);
  createElement(card, 'notice-text', 'p').textContent = text;
  const row = createElement(card, 'notice-buttons');
  const close = () => veil.remove();
  const created = buttons.map(({ label, run }, index) => {
    const style = index === 0 ? 'placa fixa centro amarela' : 'placa fixa centro';
    const button = createElement(row, style, 'button') as HTMLButtonElement;
    button.type = 'button';
    createElement(button, '', 'span').textContent = t(label);
    button.addEventListener('click', () => {
      close();
      run?.();
    });
    return button;
  });
  // A tecla que aperta o botão não pode chegar à tela de trás.
  veil.addEventListener('keydown', (event) => event.stopPropagation());
  created[0]?.focus();
  return { close };
}
