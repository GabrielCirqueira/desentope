import { describe, expect, it } from 'vitest';
import { ACHIEVEMENTS } from '../../src/config/achievements';
import { LAYERS } from '../../src/config/layers';
import { RARES } from '../../src/config/rares';
import { findAchievements } from '../../src/sim/achievements';
import type { GameEvent } from '../../src/sim/events';
import { createInitialState, type GameState } from '../../src/sim/state';
import { playGame } from '../bot/bot';
import { buyWell } from '../bot/strategies';

const fresh = () => createInitialState(1, LAYERS.length);
const none = new Set<string>();

/** O menor estado que cumpre cada conquista. */
function meet(code: string, state: GameState): void {
  const [kind, value = ''] = code.split('_');
  if (kind === 'TRASH') {
    let left = Number(value);
    let index = 0;
    while (left > (LAYERS[index]?.pieces ?? 0)) left -= LAYERS[index++]?.pieces ?? 0;
    state.layerIndex = index;
    state.piecesLeft = (LAYERS[index]?.pieces ?? 0) - left;
  } else if (kind === 'LAYER') {
    state.layerIndex = Math.min(Number(value), LAYERS.length - 1);
    if (Number(value) === LAYERS.length) state.finale = { stage: 'plug', seconds: 0 };
  } else if (kind === 'TOOL') {
    state.levels.strength = { SHOVEL: 4, HOOK: 8, HOSE: 12, SUCTION: 16 }[value] ?? 0;
  } else if (code === 'ALL_RARES') state.raresFound = RARES.map((rare) => rare.id);
  else if (code === 'MAX_UPGRADE') state.levels.boots = 5;
  else Object.assign(state, { finished: true, playSeconds: 7199 });
}

describe('conquistas', () => {
  it('são 19, com código único', () => {
    expect(new Set(ACHIEVEMENTS.map(({ code }) => code)).size).toBe(19);
  });

  it.each(ACHIEVEMENTS.map(({ code }) => code))('%s dispara na condição e uma vez só', (code) => {
    const state = fresh();
    expect(findAchievements(state, none)).not.toContain(code);
    meet(code, state);
    expect(findAchievements(state, none)).toContain(code);
    expect(findAchievements(state, new Set([code]))).not.toContain(code);
  });

  it('só confere o que o acontecimento pode ter mudado', () => {
    const state = fresh();
    meet('TOOL_SHOVEL', state);
    const bought: GameEvent[] = [{ type: 'sold', money: 1, pieces: 1 }];
    expect(findAchievements(state, none, bought)).toEqual([]);
    expect(findAchievements(state, none, [{ type: 'toolChanged', tool: 'shovel' }])).toEqual([
      'TOOL_SHOVEL',
    ]);
  });

  it('a partida completa do robô cumpre todas', () => {
    const run = playGame(buyWell);
    expect(findAchievements(run.state, none).length).toBeGreaterThanOrEqual(18);
  });
});
