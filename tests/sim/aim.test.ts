import { describe, expect, it } from 'vitest';
import { aimAtPile, getCrosshair } from '../../src/sim/aim';
import { createInitialState, type GameState } from '../../src/sim/state';
import { step } from '../../src/sim/step';
import { standAtPile } from '../helpers/stand';

const near = () => standAtPile(createInitialState(1));
const look = (state: GameState, yaw: number, pitch: number) => {
  Object.assign(state.player, { yaw, pitch });
  return state;
};

describe('mira', () => {
  it('alcança a pilha olhando para ela, pela tampa e pela lateral', () => {
    const point = { x: 0, y: 0, z: 0 };
    expect(aimAtPile(near(), point)).toBe(true);
    expect(Math.hypot(point.x, point.z)).toBeLessThanOrEqual(4.01);
    expect(aimAtPile(look(near(), 0, -0.3))).toBe(true);
  });

  it('não alcança olhando para o lado, para o céu ou de costas', () => {
    expect(aimAtPile(look(near(), Math.PI / 2, -0.3))).toBe(false);
    expect(aimAtPile(look(near(), 0, 0.3))).toBe(false);
    expect(aimAtPile(look(near(), Math.PI, -0.3))).toBe(false);
  });

  it('não alcança de longe', () => {
    const state = createInitialState(1);
    state.player.pitch = -0.08;
    expect(aimAtPile(state)).toBe(false);
  });

  it('tem 3 formas', () => {
    const state = near();
    expect(getCrosshair(state)).toBe('pull');
    state.backpack[0] = 10;
    expect(getCrosshair(state)).toBe('full');
    expect(getCrosshair(look(state, 0, 0.5))).toBe('none');
  });

  it('step só puxa com a mira na pilha', () => {
    const away = createInitialState(1);
    step(away, [{ type: 'pull' }], 1 / 60);
    expect(away.damage).toBe(0);
    const state = near();
    step(state, [{ type: 'pull' }], 1 / 60);
    expect(state.damage).toBeGreaterThan(0);
  });
});
