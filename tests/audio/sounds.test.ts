import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { pickVariation } from '../../src/audio/variation';
import { SOUNDS } from '../../src/config/sounds';

describe('sons', () => {
  it('todo arquivo registrado existe', () => {
    const files = Object.values(SOUNDS).flatMap((sound) => [...sound.files]);
    expect(files.filter((file) => !existsSync(join('public', file)))).toEqual([]);
  });

  it('nunca repete a variação anterior', () => {
    let last = -1;
    const seen = new Set<number>();
    for (let i = 0; i < 400; i++) {
      const next = pickVariation(4, last, (i * 0.618) % 1);
      expect(next).not.toBe(last);
      seen.add(next);
      last = next;
    }
    expect(seen.size).toBe(4);
  });
});
