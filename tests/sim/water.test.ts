import { describe, expect, it } from 'vitest';
import { LAYERS } from '../../src/config/layers';
import { getBackpackCount } from '../../src/sim/backpack';
import { createInitialState } from '../../src/sim/state';
import { step } from '../../src/sim/step';
import { getWaterLevel } from '../../src/sim/water';
import { sellAndReturn, standAtPile } from '../helpers/stand';

const at = (layerIndex: number, left: number) =>
  getWaterLevel({
    ...createInitialState(1, 8),
    layerIndex,
    piecesLeft: Math.round((LAYERS[layerIndex]?.pieces ?? 0) * left),
  });

describe('altura da água', () => {
  it.each(LAYERS.map((layer, index) => [layer.id, index] as const))(
    'no início, no meio e no fim de %s',
    (_id, index) => {
      const start = 4 - 0.5 * index;
      expect(at(index, 1)).toBeCloseTo(start);
      // A última camada deixa 25 cm para a cena do fim.
      const drop = index === LAYERS.length - 1 ? 0.25 : 0.5;
      expect(at(index, 0.5)).toBeCloseTo(start - drop / 2);
      expect(at(index, 0)).toBeCloseTo(start - drop);
    },
  );

  it('nunca sobe durante a partida', () => {
    const state = standAtPile(createInitialState(1, 2));
    let previous = getWaterLevel(state);
    for (let i = 0; i < 100_000 && !state.finished; i++) {
      step(state, [{ type: 'pull' }], 1);
      if (getBackpackCount(state) >= 10) sellAndReturn(state);
      expect(getWaterLevel(state)).toBeLessThanOrEqual(previous);
      previous = getWaterLevel(state);
    }
    expect(previous).toBeCloseTo(3);
  });
});
