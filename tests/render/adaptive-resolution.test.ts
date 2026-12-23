import { describe, expect, it } from 'vitest';
import { createScaleController } from '../../src/render/adaptive-resolution';

type Controller = ReturnType<typeof createScaleController>;

const run = (controller: Controller, frameSeconds: number, seconds: number) => {
  for (let i = 0; i < seconds / frameSeconds; i++) controller.add(frameSeconds);
  return controller.current();
};

describe('resolução automática', () => {
  it('com quadros em dia, não mexe', () => {
    expect(run(createScaleController(0.8), 1 / 60, 30)).toBe(1);
  });

  it('com quadros atrasados, baixa até o mínimo e não passa dele', () => {
    expect(run(createScaleController(0.8), 1 / 30, 30)).toBe(0.8);
  });

  it('com folga, volta a subir devagar', () => {
    const controller = createScaleController(0.8);
    run(controller, 1 / 30, 2.1);
    const lowered = controller.current();
    expect(run(controller, 1 / 60, 3)).toBe(lowered);
    expect(run(controller, 1 / 60, 30)).toBe(1);
  });

  it('pausa longa não conta', () => {
    const controller = createScaleController(0.8);
    for (let i = 0; i < 20; i++) controller.add(2);
    expect(controller.current()).toBe(1);
  });
});
