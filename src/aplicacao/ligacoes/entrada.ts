import { GAMEPAD } from '#configuracao/entrada/controle';
import { MOUSE_LOCK } from '#configuracao/entrada/prender-o-mouse';
import { createInputManager, type InputManager } from '#entrada/gerente-da-entrada';
import { createPointerLock } from '#entrada/teclado/mouse-preso';
import { listenKeyboardMouse } from '#entrada/teclado/teclado-e-mouse';
import { createClickToPlay } from '#interface/telas/entrada/clique-para-jogar';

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
  // O aviso só aparece se o navegador recusar prender o mouse mesmo depois de um clique ou tecla.
  let refused = false;
  let waiting = false;
  let lostAtMs = Number.NEGATIVE_INFINITY;
  const refresh = () => {
    overlay.setVisible(refused && !noLock && !menuOpen && !lock.isLocked());
    root.toggleAttribute('data-jogando', !noLock && !menuOpen && !refused);
  };
  const lock = createPointerLock(
    canvas,
    (locked) => {
      waiting = false;
      if (locked) refused = false;
      else input.releaseAll();
      refresh();
      if (locked || menuOpen) return;
      lostAtMs = performance.now();
      // O Esc que solta o mouse não chega como tecla: perder a trava é que avisa.
      onLockLost();
    },
    () => {
      waiting = false;
      refused = true;
      refresh();
    },
  );
  /**
   * Prende o mouse assim que o navegador deixar. O Esc não conta como gesto: quem volta da pausa
   * por ele joga com o mouse solto até a primeira tecla ou clique.
   */
  const tryLock = () => {
    if (noLock || menuOpen || refused || waiting || lock.isLocked()) return;
    if (!navigator.userActivation.isActive) return;
    if (performance.now() - lostAtMs < MOUSE_LOCK.retryMs) return;
    waiting = true;
    lock.request();
  };
  for (const type of ['keydown', 'mousedown', 'mousemove'] as const) {
    window.addEventListener(type, tryLock);
  }
  listenKeyboardMouse(input, () => !menuOpen && !refused);
  refresh();
  return {
    input,
    setMenuOpen(open) {
      menuOpen = open;
      input.releaseAll();
      refused = false;
      if (open) lock.release();
      else tryLock();
      refresh();
    },
  };
}
