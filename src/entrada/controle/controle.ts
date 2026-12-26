import type { InputState } from '#entrada/intencao';

/** Os números do controle: vêm de `config/gamepad.ts`, entregues por quem liga a entrada. */
export interface GamepadMap {
  deadZone: number;
  lookPointsPerSecond: number;
  triggerThreshold: number;
  maxFrameSeconds: number;
  buttons: Readonly<
    Record<
      | 'jump'
      | 'crouch'
      | 'interact'
      | 'pull'
      | 'pause'
      | 'run'
      | 'previous'
      | 'next'
      | 'confirm'
      | 'previousTool'
      | 'nextTool'
      | 'map',
      number
    >
  >;
  menu: Readonly<
    Record<'confirm' | 'back' | 'up' | 'down' | 'left' | 'right' | 'prevTab' | 'nextTab', number>
  >;
  axes: Readonly<Record<'moveX' | 'moveY' | 'lookX' | 'lookY', number>>;
}

export interface GamepadReader {
  /** Soma ao que o teclado já escreveu em `out`. Sem controle ligado, não muda nada. */
  read(out: InputState): void;
}

function firstPad(): Gamepad | null {
  if (typeof navigator === 'undefined' || !navigator.getGamepads) return null;
  for (const pad of navigator.getGamepads()) if (pad?.connected) return pad;
  return null;
}

/** O botão passou de solto para apertado desde a última leitura. */
function createEdges() {
  const was = new Map<number, boolean>();
  return (pad: Gamepad, index: number): boolean => {
    const now = pad.buttons[index]?.pressed === true;
    const before = was.get(index) ?? false;
    was.set(index, now);
    return now && !before;
  };
}

const clamp1 = (value: number): number => Math.max(-1, Math.min(1, value));

/** Lê o controle de videogame: analógicos andam e olham, botões viram as mesmas ações do teclado. */
export function createGamepad(map: GamepadMap): GamepadReader {
  const pressedNow = createEdges();
  let lastSeconds = 0;
  const dead = (value: number): number =>
    Math.abs(value) < map.deadZone
      ? 0
      : Math.sign(value) * ((Math.abs(value) - map.deadZone) / (1 - map.deadZone));
  const held = (pad: Gamepad, index: number): boolean =>
    (pad.buttons[index]?.value ?? 0) > map.triggerThreshold || pad.buttons[index]?.pressed === true;
  const down = (pad: Gamepad, index: number): boolean => pad.buttons[index]?.pressed === true;

  return {
    read(out) {
      const pad = firstPad();
      if (!pad) return;
      const now = performance.now() / 1000;
      const dt = Math.min(map.maxFrameSeconds, lastSeconds === 0 ? 0 : now - lastSeconds);
      lastSeconds = now;
      const { axes, buttons } = map;
      out.move.x = clamp1(out.move.x + dead(pad.axes[axes.moveX] ?? 0));
      out.move.y = clamp1(out.move.y - dead(pad.axes[axes.moveY] ?? 0));
      out.look.x += dead(pad.axes[axes.lookX] ?? 0) * map.lookPointsPerSecond * dt;
      out.look.y += dead(pad.axes[axes.lookY] ?? 0) * map.lookPointsPerSecond * dt;
      out.pull ||= held(pad, buttons.pull);
      out.run ||= down(pad, buttons.run);
      out.crouch ||= down(pad, buttons.crouch);
      out.jump ||= pressedNow(pad, buttons.jump);
      out.interactHeld ||= down(pad, buttons.interact);
      out.interact ||= pressedNow(pad, buttons.interact);
      out.pause ||= pressedNow(pad, buttons.pause);
      out.choose +=
        Number(pressedNow(pad, buttons.next)) - Number(pressedNow(pad, buttons.previous));
      out.tool +=
        Number(pressedNow(pad, buttons.nextTool)) - Number(pressedNow(pad, buttons.previousTool));
      out.map ||= pressedNow(pad, buttons.map);
      out.confirm ||= pressedNow(pad, buttons.confirm);
    },
  };
}
