import { describe, expect, it } from 'vitest';
import { getPixelRatio } from '../../src/render/renderer';

describe('resolução de desenho', () => {
  it('até 1280×720 desenha na resolução da tela', () => {
    expect(getPixelRatio(1280, 720, 1)).toBe(1);
  });

  it('acima disso mantém o total de pixels', () => {
    for (const [width, height, ratio] of [
      [1920, 1080, 1],
      [1280, 720, 3],
    ] as const) {
      const used = getPixelRatio(width, height, ratio);
      expect(width * height * used * used).toBeCloseTo(921_600, 0);
    }
  });
});
