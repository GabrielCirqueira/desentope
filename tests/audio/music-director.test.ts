import { describe, expect, it } from 'vitest';
import { nextBarTime, pickTrack } from '../../src/audio/music-director';
import { MUSIC } from '../../src/config/music';
import { createInitialState } from '../../src/sim/state';

const at = (layerIndex: number, playSeconds = 0) => ({
  ...createInitialState(1),
  layerIndex,
  playSeconds,
});

describe('música', () => {
  it('troca na camada certa', () => {
    const picks = [0, 1, 2, 3, 4, 5, 6, 7].map((layer) => pickTrack(at(layer), false));
    expect(picks).toEqual([
      ...['calm', 'calm'],
      ...['percussion', 'percussion', 'percussion'],
      ...['full', 'full', 'full'],
    ]);
  });

  it('tem faixa própria no menu e no final', () => {
    expect(pickTrack(at(4), true)).toBe('menu');
    const state = at(7);
    state.finale = { stage: 'draining', seconds: 1 };
    expect(pickTrack(state, false)).toBe('finale');
  });

  it('descansa de tempos em tempos e volta', () => {
    expect(pickTrack(at(0, MUSIC.playSeconds + 1), false)).toBeNull();
    expect(pickTrack(at(0, MUSIC.playSeconds + MUSIC.restSeconds + 1), false)).toBe('calm');
  });

  it('pausar não muda a faixa: o tempo jogado fica parado', () => {
    const state = at(2, 100);
    expect(pickTrack(state, false)).toBe(pickTrack(state, false));
  });

  it('a troca cai no começo de um compasso', () => {
    expect(nextBarTime(10.3, 4)).toBe(12);
    expect(nextBarTime(12, 4)).toBe(12);
  });
});
