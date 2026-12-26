import { createGamepad, type GamepadMap } from '#entrada/controle/controle';
import type { InputState } from '#entrada/intencao';
import { type Binding, DEFAULT_BINDINGS } from '#entrada/teclado/teclas';

export interface InputManager {
  press(code: string): void;
  release(code: string): void;
  moveLook(dx: number, dy: number): void;
  /** Solta tudo, ao perder o foco ou o mouse preso. */
  releaseAll(): void;
  /** Preenche `out` e consome os toques únicos e o movimento do mouse. */
  read(out: InputState): InputState;
}

export function createInputManager(
  pad: GamepadMap,
  bindings: Readonly<Record<string, Binding>> = DEFAULT_BINDINGS,
): InputManager {
  const held = new Set<Binding>();
  // Guarda apertos mais curtos que um passo, para nenhum clique se perder.
  const tapped = new Set<Binding>();
  const look = { x: 0, y: 0 };
  const gamepad = createGamepad(pad);
  const axis = (positive: Binding, negative: Binding) =>
    Number(held.has(positive)) - Number(held.has(negative));

  return {
    press(code) {
      const binding = bindings[code];
      if (!binding || held.has(binding)) return;
      held.add(binding);
      tapped.add(binding);
    },
    release(code) {
      const binding = bindings[code];
      if (binding) held.delete(binding);
    },
    moveLook(dx, dy) {
      look.x += dx;
      look.y += dy;
    },
    releaseAll() {
      held.clear();
      tapped.clear();
      look.x = 0;
      look.y = 0;
    },
    read(out) {
      out.move.x = axis('right', 'left');
      out.move.y = axis('forward', 'back');
      out.look.x = look.x;
      out.look.y = look.y;
      out.pull = held.has('pull') || tapped.has('pull');
      out.run = held.has('run');
      out.crouch = held.has('crouch');
      out.jump = tapped.has('jump');
      out.interactHeld = held.has('interact');
      out.interact = tapped.has('interact');
      out.pause = tapped.has('pause');
      out.choose = 0;
      out.confirm = false;
      out.tool = 0;
      out.map = false;
      gamepad.read(out);
      tapped.clear();
      look.x = 0;
      look.y = 0;
      return out;
    },
  };
}
