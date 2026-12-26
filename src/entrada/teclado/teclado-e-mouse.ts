import type { InputManager } from '#entrada/gerente-da-entrada';

/** Liga o teclado e o mouse ao gerenciador. `isActive` diz se o jogo está com o mouse. */
export function listenKeyboardMouse(input: InputManager, isActive: () => boolean): void {
  window.addEventListener('keydown', (event) => {
    if (isActive() && !event.repeat) input.press(event.code);
  });
  window.addEventListener('keyup', (event) => input.release(event.code));
  window.addEventListener('mousedown', (event) => {
    if (isActive()) input.press(`Mouse${event.button}`);
  });
  // O botão direito é de varrer: o menu do navegador não pode abrir.
  window.addEventListener('contextmenu', (event) => {
    if (isActive()) event.preventDefault();
  });
  window.addEventListener('mouseup', (event) => input.release(`Mouse${event.button}`));
  window.addEventListener('mousemove', (event) => {
    if (isActive()) input.moveLook(event.movementX, event.movementY);
  });
  window.addEventListener('blur', () => input.releaseAll());
}
