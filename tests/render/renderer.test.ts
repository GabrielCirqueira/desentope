import { describe, expect, it } from 'vitest';
import { getPixelRatio } from '../../src/render/renderer';

describe('resolução de desenho', () => {
  it('até 1920×1080 desenha na resolução da tela', () => {
    expect(getPixelRatio(1920, 1080, 1, 2_073_600)).toBe(1);
  });

  it('acima disso mantém o total de pixels', () => {
    for (const [width, height, ratio] of [
      [2560, 1440, 1],
      [1280, 720, 3],
    ] as const) {
      const used = getPixelRatio(width, height, ratio, 2_073_600);
      expect(width * height * used * used).toBeCloseTo(2_073_600, 0);
    }
  });
});
