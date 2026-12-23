import { describe, expect, it } from 'vitest';
import { LAYERS } from '../../src/config/layers';
import { RARE, RARES } from '../../src/config/rares';
import { applyPull } from '../../src/sim/clog';
import type { GameEvent } from '../../src/sim/events';
import { getPendingRares, getRevealPoint } from '../../src/sim/rares';
import { restoreState, takeSnapshot } from '../../src/sim/snapshot';
import { createInitialState, type GameState } from '../../src/sim/state';

const POWER = { strength: 1_000_000, capacity: 100_000 };

/** Puxa com muita força até acabar, sem limite de mochila. */
function pullUntilDone(state: GameState): GameEvent[] {
  const events: GameEvent[] = [];
  for (let i = 0; i < 100 && !state.finished; i++) applyPull(state, POWER, events);
  return events;
}

describe('raros', () => {
  it('são 3 por camada, 24 no total', () => {
    expect(RARES).toHaveLength(LAYERS.length * RARE.perLayer);
  });

  it('em 1.000 partidas cada raro aparece num terço da camada', () => {
    for (let seed = 0; seed < 1000; seed++) {
      for (const [layerIndex, layer] of LAYERS.entries()) {
        for (let slot = 0; slot < RARE.perLayer; slot++) {
          const point = getRevealPoint(seed, layerIndex, slot);
          expect(point).toBeGreaterThanOrEqual(Math.max(1, Math.floor((slot * layer.pieces) / 3)));
          expect(point).toBeLessThan(((slot + 1) * layer.pieces) / 3);
        }
      }
    }
  });

  it('a partida inteira coleta os 24, sem repetir', () => {
    const state = createInitialState(5, LAYERS.length);
    const events = pullUntilDone(state);
    // Depois dos 24 só falta o tampão.
    expect(state.finale.stage).toBe('plug');
    expect(new Set(state.raresFound).size).toBe(RARES.length);
    expect(events.filter((event) => event.type === 'rareRevealed')).toHaveLength(RARES.length);
  });

  it('a mesma semente dá o mesmo resultado', () => {
    const run = () => pullUntilDone(createInitialState(9, 2));
    expect(run()).toEqual(run());
  });

  it('a camada não acaba com raro esperando, e mochila cheia não impede a coleta', () => {
    const state = createInitialState(3, LAYERS.length);
    const events: GameEvent[] = [];
    applyPull(state, POWER, events);
    expect(state).toMatchObject({ layerIndex: 0, piecesLeft: 0, finished: false });
    expect(getPendingRares(state)).toHaveLength(3);
    applyPull(state, { strength: 1, capacity: 150 }, events);
    expect(state).toMatchObject({ layerIndex: 1, piecesLeft: 350 });
    // 1% de 150 folhas de 1, com mínimo de 1 por raro.
    expect(state.money).toBe(6);
  });

  it('salvar com raro revelado e não coletado mantém o raro', () => {
    const state = createInitialState(3);
    applyPull(state, POWER, []);
    const restored = restoreState(takeSnapshot(state));
    expect(getPendingRares(restored)).toEqual(getPendingRares(state));
    expect(restored).toMatchObject({ layerIndex: 0, piecesLeft: 0, finished: false });
  });
});
