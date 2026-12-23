import { createInputManager, type InputManager } from '../input/input-manager';
import { listenKeyboardMouse } from '../input/keyboard-mouse';
import { createPointerLock } from '../input/pointer-lock';
import { createClickToPlay } from '../ui/screens/click-to-play';

export interface Controls {
  input: InputManager;
  /** Com uma tela aberta, o mouse fica solto e o jogo ignora a entrada. */
  setMenuOpen(open: boolean): void;
}

/** Liga entrada, mouse preso e o aviso "clique para jogar". */
export function createControls(root: HTMLElement, canvas: HTMLElement): Controls {
  const input = createInputManager();
  // `?nolock` deixa testar sem prender o mouse, só em desenvolvimento.
  const noLock = import.meta.env.DEV && new URLSearchParams(window.location.search).has('nolock');
  const overlay = createClickToPlay(root, () => lock.request());
  let menuOpen = false;
  const refresh = () => overlay.setVisible(!noLock && !menuOpen && !lock.isLocked());
  const lock = createPointerLock(canvas, (locked) => {
    if (!locked) input.releaseAll();
    refresh();
  });
  refresh();
  listenKeyboardMouse(input, () => !menuOpen && (noLock || lock.isLocked()));
  return {
    input,
    setMenuOpen(open) {
      menuOpen = open;
      input.releaseAll();
      if (open) lock.release();
      else if (!noLock) lock.request();
      refresh();
    },
  };
}
