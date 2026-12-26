// O que a pessoa usou por último: teclado e mouse, ou controle. Fica marcado na raiz da página,
// e o CSS troca as teclas desenhadas.
const STICK = 0.5;
export type Device = 'keyboard' | 'pad';

const mark = (device: Device): void => {
  if (document.documentElement.dataset.device !== device) {
    document.documentElement.dataset.device = device;
  }
};

const isUsed = (pad: Gamepad): boolean =>
  pad.buttons.some((button) => button.pressed) || pad.axes.some((axis) => Math.abs(axis) > STICK);

export function getDevice(): Device {
  return document.documentElement.dataset.device === 'pad' ? 'pad' : 'keyboard';
}

export function watchDevice(): void {
  mark('keyboard');
  for (const type of ['keydown', 'mousedown', 'mousemove'] as const) {
    window.addEventListener(type, () => mark('keyboard'));
  }
  const poll = (): void => {
    if (navigator.getGamepads?.().some((pad) => pad && isUsed(pad))) mark('pad');
    requestAnimationFrame(poll);
  };
  requestAnimationFrame(poll);
}
