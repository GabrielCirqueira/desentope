import { TIMING } from '../config/timing';

export interface LoopHandlers {
  step(dtSeconds: number): void;
  /** `alpha` vai de 0 a 1 entre o passo anterior e o atual, para suavizar o desenho. */
  render(alpha: number, frameSeconds: number): void;
}

export interface Loop {
  /** Chamada uma vez por quadro, com o relógio em segundos. */
  frame(timeSeconds: number): void;
  setPaused(paused: boolean): void;
}

// Folga para o erro de soma não engolir um passo.
const EPSILON = 1e-9;

export function createLoop(handlers: LoopHandlers): Loop {
  const { stepSeconds, maxStepsPerFrame } = TIMING;
  let lastTime: number | null = null;
  let accumulator = 0;
  let paused = false;

  const advance = (elapsed: number) => {
    accumulator += elapsed;
    for (let i = 0; i < maxStepsPerFrame && accumulator >= stepSeconds - EPSILON; i++) {
      handlers.step(stepSeconds);
      accumulator -= stepSeconds;
    }
    // O atraso além do limite é jogado fora, para o jogo não travar tentando recuperar.
    if (accumulator >= stepSeconds) accumulator %= stepSeconds;
  };

  return {
    frame(timeSeconds) {
      const elapsed = lastTime === null || paused ? 0 : Math.max(0, timeSeconds - lastTime);
      lastTime = timeSeconds;
      advance(elapsed);
      handlers.render(Math.max(0, accumulator / stepSeconds), elapsed);
    },
    setPaused(value) {
      paused = value;
      // Ao voltar, o tempo parado não conta.
      lastTime = null;
      accumulator = 0;
    },
  };
}
