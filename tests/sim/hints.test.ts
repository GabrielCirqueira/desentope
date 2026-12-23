import { describe, expect, it } from 'vitest';
import { getActiveHint, getCheapestUpgrade, getPrompt } from '../../src/sim/hints';
import { getRemainingPieces } from '../../src/sim/progress';
import { createInitialState } from '../../src/sim/state';
import { step } from '../../src/sim/step';
import { standAtDumpster, standAtPile } from '../helpers/stand';

describe('dicas', () => {
  it('aparecem na ordem puxar, vender, comprar, e não voltam', () => {
    const state = standAtPile(createInitialState(1));
    expect(getActiveHint(state)).toBe('pull');
    while (state.backpack[0] === 0) step(state, [{ type: 'pull' }], 1);
    expect(getActiveHint(state)).toBeNull();
    state.backpack[0] = 10;
    expect(getActiveHint(state)).toBe('sell');
    step(standAtDumpster(state), [{ type: 'sell' }], 0);
    expect(getActiveHint(state)).toBeNull();
    state.money = 100;
    expect(getActiveHint(state)).toBe('buy');
    step(state, [{ type: 'buyUpgrade', upgrade: 'strength' }], 0);
    expect(getActiveHint(state)).toBeNull();
    state.backpack[0] = 10;
    expect(getActiveHint(state)).toBeNull();
  });

  it('diante de cada ponto mostra a ação possível', () => {
    const state = standAtDumpster(createInitialState(1));
    expect(getPrompt(state)).toBeNull();
    state.backpack[0] = 1;
    expect(getPrompt(state)).toBe('sell');
    expect(getPrompt(standAtPile(state))).toBeNull();
  });

  it('próxima melhoria é a mais barata, e o contador começa em 500', () => {
    const state = createInitialState(1, 2);
    expect(getCheapestUpgrade(state)).toBe('strength');
    expect(getRemainingPieces(state)).toBe(500);
    state.layerIndex = 1;
    state.piecesLeft = 3;
    expect(getRemainingPieces(state)).toBe(3);
  });
});
