import { describe, expect, it } from 'vitest';
import { pickVictim } from '../../src/audio/voices';
import { SOUNDS } from '../../src/config/sounds';

describe('canais lotados', () => {
  it('sai o de menor prioridade, e entre iguais o mais antigo', () => {
    expect(pickVictim([2, 1, 3, 1], 3)).toBe(1);
  });

  it('um som que vale menos que todos não entra', () => {
    expect(pickVictim([2, 3], 1)).toBe(-1);
  });

  it('são 78 efeitos, contando as variações de puxar e soltar', () => {
    const count = Object.entries(SOUNDS).reduce((total, [name, sound]) => {
      if (name === 'music') return total;
      return total + (/^(pull|release)/.test(name) ? sound.files.length : 1);
    }, 0);
    expect(count).toBe(78);
  });
});
