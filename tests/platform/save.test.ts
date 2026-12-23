import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { migrate } from '../../src/platform/migrations';
import { type Platform, writeSafely } from '../../src/platform/platform';
import { loadGame, saveGame } from '../../src/platform/save-game';
import type { SaveLimits } from '../../src/platform/save-schema';
import { applyPull } from '../../src/sim/clog';
import { restoreState, takeSnapshot } from '../../src/sim/snapshot';
import { createInitialState } from '../../src/sim/state';

const LIMITS: SaveLimits = {
  layerPieces: [150, 350],
  maxLevels: { strength: 20, speed: 10, backpack: 15, price: 10, boots: 5 },
  backpackLayers: 8,
  rareIds: ['clover', 'nest', 'kite'],
};

const fixture = (name: string) =>
  readFileSync(new URL(`./fixtures/${name}`, import.meta.url), 'utf8');

/** O arquivo de exemplo com alguns campos trocados. */
const changed = (fields: object) =>
  JSON.stringify({ ...JSON.parse(fixture('save-v1.json')), ...fields });

function memory(initial: Record<string, string> = {}): Platform & { data: Map<string, string> } {
  const data = new Map(Object.entries(initial));
  return {
    data,
    read: async (key) => data.get(key) ?? null,
    write: async (key, value) => void data.set(key, value),
    remove: async (key) => void data.delete(key),
    unlockAchievement: async () => {},
  };
}

describe('salvamento', () => {
  it('salvar e abrir dá o mesmo estado', async () => {
    const state = createInitialState(7);
    Object.assign(state, { layerIndex: 1, piecesLeft: 100, money: 55, playSeconds: 90 });
    state.waterMeters = 4 - 0.5 * (1 + 250 / 350);
    state.levels.strength = 3;
    state.raresFound = ['clover', 'nest', 'kite'];
    state.backpack[1] = 9;
    const platform = memory();
    await saveGame(platform, takeSnapshot(state));
    const loaded = await loadGame(platform, LIMITS);
    if (loaded.status !== 'ok') throw new Error(loaded.status);
    const restored = restoreState(loaded.snapshot);
    expect(takeSnapshot(restored)).toEqual(takeSnapshot(state));
    expect(restored.waterMeters).toBeCloseTo(state.waterMeters);
  });

  it('abre um arquivo da versão 1', async () => {
    const loaded = await loadGame(memory({ save: fixture('save-v1.json') }), LIMITS);
    expect(loaded).toMatchObject({ status: 'ok', snapshot: { money: 310, layerIndex: 1 } });
  });

  it('a versão 1 ganha os raros das camadas já passadas', async () => {
    const loaded = await loadGame(memory({ save: fixture('save-v1.json') }), LIMITS);
    if (loaded.status !== 'ok') throw new Error(loaded.status);
    expect(restoreState(loaded.snapshot).raresFound).toEqual(['clover', 'nest', 'kite']);
  });

  it('sem arquivo, começa vazio', async () => {
    expect(await loadGame(memory(), LIMITS)).toEqual({ status: 'empty' });
  });

  it.each([
    ['cortado', fixture('save-cut.txt')],
    ['com tipo errado', changed({ money: 'muito' })],
    ['com nível acima do máximo', changed({ levels: { boots: 99 } })],
    ['de uma versão futura', changed({ version: 9 })],
    ['que não é um objeto', '[1,2,3]'],
  ])('arquivo %s é guardado à parte e não derruba o jogo', async (_name, text) => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const platform = memory({ save: text });
    expect(await loadGame(platform, LIMITS)).toEqual({ status: 'broken' });
    expect(platform.data.get('save.broken')).toBe(text);
    expect(platform.data.has('save')).toBe(false);
  });

  it('se o jogo fechar no meio da gravação, a segunda chave salva a partida', async () => {
    const platform = memory();
    const failing: Platform = {
      ...platform,
      write: async (key, value) => {
        if (key === 'save') throw new Error('fechou');
        await platform.write(key, value);
      },
    };
    await expect(writeSafely(failing, 'save', fixture('save-v1.json'))).rejects.toThrow('fechou');
    expect((await loadGame(platform, LIMITS)).status).toBe('ok');
  });

  it('versão antiga é convertida passo a passo', () => {
    const steps = {
      1: (data: Record<string, unknown>) => ({ ...data, coins: data.money }),
      2: (data: Record<string, unknown>) => ({ ...data, extra: true }),
    };
    expect(migrate({ version: 1, money: 5 }, 3, steps)).toEqual({
      version: 3,
      money: 5,
      coins: 5,
      extra: true,
    });
    expect(migrate({ version: 1 }, 2, {})).toBeNull();
  });

  it('posição onde não dá para ficar volta à partida', () => {
    const snapshot = takeSnapshot(createInitialState(1));
    snapshot.player.x = 500;
    expect(restoreState(snapshot).player.z).toBe(20.6);
  });
});

describe('camadas novas', () => {
  it('quem terminou com menos camadas continua na próxima', () => {
    const snapshot = takeSnapshot(createInitialState(1));
    Object.assign(snapshot, { layerIndex: 1, piecesLeft: 0 });
    const restored = restoreState(snapshot);
    // Primeiro os raros da camada que terminou; a puxada que os pega passa de camada.
    expect(restored.finished).toBe(false);
    applyPull(restored, { strength: 1, capacity: 30 }, []);
    expect(restored).toMatchObject({ layerIndex: 2, piecesLeft: 700 });
  });
});
