import '../styles/screens.css';

/** Setas para cima e para baixo passam entre os controles da tela aberta. */
export function listenMenuArrows(root: HTMLElement): void {
  window.addEventListener('keydown', (event) => {
    const step = event.code === 'ArrowDown' ? 1 : event.code === 'ArrowUp' ? -1 : 0;
    const screen = root.querySelector('.screen:not([hidden]), .shop:not([hidden])');
    if (step === 0 || !screen) return;
    const items = [
      ...screen.querySelectorAll<HTMLElement>('button:not([hidden]):not(:disabled), input'),
    ].filter((item) => item.offsetParent !== null);
    const index = items.indexOf(document.activeElement as HTMLElement);
    items[(index + step + items.length) % items.length]?.focus();
    // Senão a seta também mudaria o valor de um controle deslizante.
    event.preventDefault();
  });
}
