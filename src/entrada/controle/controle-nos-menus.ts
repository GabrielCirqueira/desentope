// O controle nas telas: o direcional (ou o analógico) anda, A confirma, B volta, LB e RB trocam de aba.
import type { GamepadMap } from '#entrada/controle/controle';

export type MenuAction =
  'up' | 'down' | 'left' | 'right' | 'confirm' | 'back' | 'prevTab' | 'nextTab';

const STICK = 0.6;

function readPad(map: GamepadMap, pad: Gamepad): Record<MenuAction, boolean> {
  const { menu, axes } = map;
  const down = (index: number) => pad.buttons[index]?.pressed === true;
  const x = pad.axes[axes.moveX] ?? 0;
  const y = pad.axes[axes.moveY] ?? 0;
  return {
    up: down(menu.up) || y < -STICK,
    down: down(menu.down) || y > STICK,
    left: down(menu.left) || x < -STICK,
    right: down(menu.right) || x > STICK,
    confirm: down(menu.confirm),
    back: down(menu.back),
    prevTab: down(menu.prevTab),
    nextTab: down(menu.nextTab),
  };
}

/** Avisa uma vez a cada aperto. */
export function listenMenuPad(map: GamepadMap, onAction: (action: MenuAction) => void): void {
  let before: Partial<Record<MenuAction, boolean>> = {};
  const poll = (): void => {
    requestAnimationFrame(poll);
    const pad = navigator.getGamepads?.().find((item) => item?.connected);
    if (!pad) return;
    const now = readPad(map, pad);
    for (const action of Object.keys(now) as MenuAction[]) {
      if (now[action] && !before[action]) onAction(action);
    }
    before = now;
  };
  requestAnimationFrame(poll);
}
