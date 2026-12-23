import { describe, expect, it } from 'vitest';
import { TIMING } from '../../src/config/timing';
import { getPlatformHeight, getRampAngle, settleWater } from '../../src/sim/platform-height';
import { createInitialState } from '../../src/sim/state';
import { step } from '../../src/sim/step';
import { groundHeightAt } from '../../src/sim/walkable';

describe('plataforma e rampa', () => {
  it.each([
    [4, 0.26],
    [2, 2.26],
    [0.36, 3.9],
  ])('com a plataforma a %s m a rampa sobe %s m', (height, rise) => {
    expect(getRampAngle(height)).toBeCloseTo(Math.atan(rise / 11.1));
  });

  it('a plataforma não passa de 36 cm para baixo', () => {
    expect(getPlatformHeight({ ...createInitialState(1), waterMeters: 0 })).toBe(0.36);
  });

  it('a água desce aos poucos até a altura calculada', () => {
    const state = createInitialState(1);
    state.layerIndex = 1;
    state.piecesLeft = 350;
    settleWater(state, 1);
    expect(state.waterMeters).toBeCloseTo(3.75);
    settleWater(state, 10);
    expect(state.waterMeters).toBeCloseTo(3.5);
  });

  it('parado na rampa durante a descida, a pessoa acompanha o chão', () => {
    const state = createInitialState(1);
    Object.assign(state.player, { x: 0, z: 12 });
    state.layerIndex = 1;
    state.piecesLeft = 1;
    let previous = groundHeightAt(0, 12, 4) ?? 0;
    for (let i = 0; i < 600; i++) {
      step(state, [], TIMING.stepSeconds);
      const ground = groundHeightAt(0, 12, getPlatformHeight(state));
      expect(state.player.y).toBe(ground);
      expect(previous - state.player.y).toBeLessThan(0.01);
      previous = state.player.y;
    }
    expect(state.waterMeters).toBeLessThan(3.01);
  });
});
