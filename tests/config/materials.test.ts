import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ACTIVE_LAYERS } from '../../src/config/build';
import { LAYERS } from '../../src/config/layers';
import { getCrackStage, getMaterial, MATERIALS } from '../../src/config/materials';
import { SOUNDS } from '../../src/config/sounds';

describe('materiais', () => {
  it('toda camada em jogo tem material, com som e arquivos', () => {
    for (const { id } of LAYERS.slice(0, ACTIVE_LAYERS)) {
      const material = MATERIALS[id];
      expect(material, id).toBeDefined();
      if (!material) continue;
      expect(SOUNDS[material.sound].files.filter((f) => !existsSync(`public/${f}`))).toEqual([]);
    }
  });
});

describe('rachadura', () => {
  it('o concreto passa por três estágios antes de soltar', () => {
    const concrete = getMaterial('concrete');
    expect([0, 0.2, 0.3, 0.6, 0.8, 0.99].map((d) => getCrackStage(concrete, d))).toEqual([
      0, 0, 1, 2, 3, 3,
    ]);
    expect(getCrackStage(getMaterial('leaves'), 0.9)).toBe(0);
  });
});
