import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ACTIVE_LAYERS } from '../../src/config/build';
import { LAYERS } from '../../src/config/layers';
import { MATERIALS } from '../../src/config/materials';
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
