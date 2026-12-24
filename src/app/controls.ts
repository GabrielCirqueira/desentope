import { GAMEPAD } from '../config/gamepad';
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
export function createControls(
  root: HTMLElement,
  canvas: HTMLElement,
  onLockLost: () => void,
): Controls {
  const input = createInputManager(GAMEPAD);
  // `?nolock` deixa testar sem prender o mouse, só em desenvolvimento.
  const noLock = import.meta.env.DEV && new URLSearchParams(window.location.search).has('nolock');
  const overlay = createClickToPlay(root, () => lock.request());
  let menuOpen = true;
  // O aviso só aparece se o navegador recusar prender o mouse.
  let refused = false;
  const refresh = () => overlay.setVisible(refused && !noLock && !menuOpen && !lock.isLocked());
  const lock = createPointerLock(
    canvas,
    (locked) => {
      if (locked) refused = false;
      else input.releaseAll();
      refresh();
      // O Esc que solta o mouse não chega como tecla: perder a trava é que avisa.
      if (!locked && !menuOpen) onLockLost();
    },
    () => {
      refused = true;
      refresh();
    },
  );
  listenKeyboardMouse(input, () => !menuOpen && (noLock || lock.isLocked()));
  refresh();
  return {
    input,
    setMenuOpen(open) {
      menuOpen = open;
      input.releaseAll();
      if (open) lock.release();
      else if (!noLock) {
        refused = false;
        lock.request();
      }
      refresh();
    },
  };
}
