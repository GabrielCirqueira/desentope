import { createInputManager, type InputManager } from '../input/input-manager';
import { listenKeyboardMouse } from '../input/keyboard-mouse';
import { createPointerLock } from '../input/pointer-lock';
import { createClickToPlay } from '../ui/screens/click-to-play';

export interface Controls {
  input: InputManager;
}

/** Liga entrada, mouse preso e o aviso "clique para jogar". */
export function createControls(root: HTMLElement, canvas: HTMLElement): Controls {
  const input = createInputManager();
  // `?nolock` deixa testar sem prender o mouse, só em desenvolvimento.
  const noLock = import.meta.env.DEV && new URLSearchParams(window.location.search).has('nolock');
  const overlay = createClickToPlay(root, () => lock.request());
  const lock = createPointerLock(canvas, (locked) => {
    if (!locked) input.releaseAll();
    overlay.setVisible(!locked);
  });
  overlay.setVisible(!noLock);
  listenKeyboardMouse(input, () => noLock || lock.isLocked());
  return { input };
}
