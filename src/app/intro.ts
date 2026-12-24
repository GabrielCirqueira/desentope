// O voo do começo: a praça inteira do alto e a descida até os olhos. Qualquer tecla pula.
import { INTRO } from '../config/camera';
import type { InputState } from '../input/input-state';

export interface Intro {
  start(): void;
  active(): boolean;
  /** Segundos desde o começo do voo. */
  seconds(): number;
  /** De 0 a 1: quanto o contador já subiu. */
  rise(): number;
  update(frameSeconds: number): void;
  /** Durante o voo, a pessoa não anda nem limpa. */
  mute(input: InputState): void;
}

export function createIntro(): Intro {
  let elapsed: number = INTRO.totalSeconds;
  const active = () => elapsed < INTRO.totalSeconds;
  const skip = () => {
    elapsed = INTRO.totalSeconds;
  };
  window.addEventListener('keydown', skip);
  window.addEventListener('mousedown', skip);
  return {
    start() {
      elapsed = 0;
    },
    active,
    seconds: () => elapsed,
    rise: () => Math.min(1, elapsed / INTRO.highSeconds),
    update(frameSeconds) {
      if (active()) elapsed += frameSeconds;
    },
    mute(input) {
      if (!active()) return;
      input.move.x = 0;
      input.move.y = 0;
      input.look.x = 0;
      input.look.y = 0;
      input.pull = false;
      input.sweep = false;
      input.jump = false;
      input.interact = false;
    },
  };
}
