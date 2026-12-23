import '../styles/screens.css';

export interface Panel {
  readonly body: HTMLElement;
  addText(className: string, text?: string): HTMLElement;
  addButton(label: string, onClick: () => void): HTMLButtonElement;
  show(): void;
  hide(): void;
}

/** A moldura comum das telas: título, conteúdo e botões em coluna. */
export function createPanel(parent: HTMLElement, name: string, title: string): Panel {
  const screen = document.createElement('div');
  screen.className = `screen screen-${name}`;
  screen.hidden = true;
  const body = document.createElement('section');
  body.className = 'screen-panel';
  const heading = document.createElement('h1');
  heading.textContent = title;
  body.append(heading);
  screen.append(body);
  parent.append(screen);

  return {
    body,
    addText(className, text = '') {
      const paragraph = document.createElement('p');
      paragraph.className = className;
      paragraph.textContent = text;
      body.append(paragraph);
      return paragraph;
    },
    addButton(label, onClick) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.addEventListener('click', onClick);
      body.append(button);
      return button;
    },
    show() {
      screen.hidden = false;
      // Com o foco já num botão, dá para usar só o teclado.
      screen.querySelector<HTMLElement>('button:not([hidden]), input')?.focus();
    },
    hide() {
      screen.hidden = true;
    },
  };
}

/** Setas para cima e para baixo passam entre os controles da tela aberta. */
export function listenMenuArrows(root: HTMLElement): void {
  window.addEventListener('keydown', (event) => {
    const step = event.code === 'ArrowDown' ? 1 : event.code === 'ArrowUp' ? -1 : 0;
    const screen = root.querySelector('.screen:not([hidden]), .shop:not([hidden])');
    if (step === 0 || !screen) return;
    const items = [
      ...screen.querySelectorAll<HTMLElement>('button:not([hidden]):not(:disabled), input'),
    ];
    const index = items.indexOf(document.activeElement as HTMLElement);
    items[(index + step + items.length) % items.length]?.focus();
    // Senão a seta também mudaria o valor de um controle deslizante.
    event.preventDefault();
  });
}
