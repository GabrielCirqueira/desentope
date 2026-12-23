import { describe, expect, it } from 'vitest';
import { LAYERS } from '../../src/config/layers';
import { TIMING } from '../../src/config/timing';
import { UPGRADE_IDS, UPGRADES } from '../../src/config/upgrades';
import type { Action } from '../../src/sim/actions';
import { getBackpackCount } from '../../src/sim/backpack';
import { createInitialState } from '../../src/sim/state';
import { getStats, getTool } from '../../src/sim/stats';
import { step } from '../../src/sim/step';
import { getUpgradeCost } from '../../src/sim/upgrades';
import { standAtDumpster, standAtPile } from '../helpers/stand';

const rich = () => ({ ...createInitialState(1), money: 1_000_000_000 });

describe('preços e efeitos', () => {
  it('o primeiro nível custa o que diz o documento', () => {
    expect(UPGRADE_IDS.map((id) => getUpgradeCost(id, 0))).toEqual([16, 26, 19, 40, 48]);
  });

  it('cada nível multiplica o preço pelo aumento', () => {
    expect(getUpgradeCost('strength', 1)).toBe(30);
    expect(getUpgradeCost('boots', 2)).toBe(492);
  });

  it('o efeito é composto e as Botas levam a viagem a 7,4 s', () => {
    const levels = { strength: 2, speed: 0, backpack: 1, price: 1, boots: 5 };
    const stats = getStats(levels);
    expect(stats.strength).toBeCloseTo(3.645);
    expect(stats.capacity).toBe(13);
    expect(stats.priceMultiplier).toBeCloseTo(1.1);
    expect(stats.tripSeconds).toBeCloseTo(7.39, 1);
  });

  it('a ferramenta troca nos níveis 4, 8, 12 e 16', () => {
    expect([0, 3, 4, 8, 12, 16, 20].map(getTool)).toEqual([
      'hand',
      'hand',
      'shovel',
      'hook',
      'hose',
      'suction',
      'suction',
    ]);
  });
});

describe('compras', () => {
  it('não compra sem dinheiro', () => {
    const state = { ...createInitialState(1), money: 15 };
    expect(step(state, [{ type: 'buyUpgrade', upgrade: 'strength' }], 0)).toEqual([]);
    expect(state.money).toBe(15);
    expect(state.levels.strength).toBe(0);
  });

  it('não passa do nível máximo', () => {
    const state = rich();
    for (let i = 0; i < 10; i++) step(state, [{ type: 'buyUpgrade', upgrade: 'boots' }], 0);
    expect(state.levels.boots).toBe(UPGRADES.boots.maxLevel);
  });

  it('avisa a troca de ferramenta ao chegar no nível 4', () => {
    const state = rich();
    const types = Array.from({ length: 4 }, () =>
      step(state, [{ type: 'buyUpgrade', upgrade: 'strength' }], 0).map((event) => event.type),
    );
    expect(types[2]).toEqual(['upgradeBought']);
    expect(types[3]).toEqual(['upgradeBought', 'toolChanged']);
  });
});

describe('venda', () => {
  it('soma camadas diferentes e arredonda uma vez', () => {
    const state = standAtDumpster(createInitialState(1));
    state.backpack[0] = 3;
    state.backpack[1] = 2;
    state.levels.price = 1;
    const events = step(state, [{ type: 'sell' }], 0);
    const expected = Math.round((3 * LAYERS[0].moneyPerPiece + 2 * LAYERS[1].moneyPerPiece) * 1.1);
    expect(events).toEqual([{ type: 'sold', money: expected, pieces: 5 }]);
    expect(state.money).toBe(expected);
    expect(getBackpackCount(state)).toBe(0);
  });

  it('mochila vazia não vende', () => {
    expect(step(createInitialState(1), [{ type: 'sell' }], 0)).toEqual([]);
  });

  it('o dinheiro nunca fica negativo em 1.000 ações sorteadas', () => {
    const state = standAtPile(createInitialState(1));
    // Gerador congruente: o sorteio do teste se repete sempre igual.
    let seed = 7;
    for (let i = 0; i < 1_000; i++) {
      seed = (seed * 48_271) % 2_147_483_647;
      const upgrade = UPGRADE_IDS[seed % UPGRADE_IDS.length] ?? 'strength';
      const options: Action[] = [
        { type: 'pull' },
        { type: 'sell' },
        { type: 'buyUpgrade', upgrade },
      ];
      step(state, [options[seed % options.length] ?? { type: 'pull' }], 1);
      expect(state.money).toBeGreaterThanOrEqual(0);
      expect(Number.isInteger(state.money)).toBe(true);
    }
  });
});

describe('as melhorias mudam o resultado de step', () => {
  const piecesAfter = (upgrade?: (typeof UPGRADE_IDS)[number]) => {
    const state = standAtPile(createInitialState(1));
    if (upgrade) state.levels[upgrade] = 8;
    for (let i = 0; i < 3_600; i++) step(state, [{ type: 'pull' }], TIMING.stepSeconds);
    return getBackpackCount(state);
  };

  it('Força e Velocidade tiram mais peças; Mochila guarda mais', () => {
    const base = createInitialState(1);
    base.levels.backpack = 15;
    const run = (levels: Partial<typeof base.levels>) => {
      const state = standAtPile({
        ...createInitialState(1),
        levels: { ...base.levels, ...levels },
      });
      for (let i = 0; i < 600; i++) step(state, [{ type: 'pull' }], TIMING.stepSeconds);
      return getBackpackCount(state);
    };
    expect(run({ strength: 5 })).toBeGreaterThan(run({}));
    expect(run({ speed: 5 })).toBeGreaterThan(run({}));
    expect(piecesAfter('backpack')).toBeGreaterThan(piecesAfter());
  });
});
