import { describe, expect, it } from 'vitest';
import { applyLookSettings } from '../../src/app/look';
import { createScreens, type Screen, TRANSITIONS } from '../../src/app/screens';
import { createSettingsStore, sanitizeSettings } from '../../src/app/settings-store';
import { createInputState } from '../../src/input/input-state';

const ALL = Object.keys(TRANSITIONS) as Screen[];

/** Leva a máquina até uma tela por um caminho permitido. */
const at = (target: Screen) => {
  const screens = createScreens(() => {});
  const paths: Record<Screen, Screen[]> = {
    menu: [],
    playing: ['playing'],
    paused: ['playing', 'paused'],
    options: ['options'],
    confirm: ['confirm'],
    collection: ['playing', 'collection'],
    achievements: ['achievements'],
    credits: ['credits'],
    shop: ['playing', 'shop'],
    result: ['playing', 'result'],
  };
  for (const next of paths[target]) screens.go(next);
  return screens;
};

describe('telas', () => {
  it('nenhuma passagem fora da lista acontece', () => {
    for (const from of ALL) {
      for (const to of ALL.filter((screen) => !TRANSITIONS[from].includes(screen))) {
        const screens = at(from);
        expect(screens.go(to)).toBe(false);
        expect(screens.current()).toBe(from);
      }
    }
  });

  it('opções abertas pelo menu mantêm a praça do menu ao fundo', () => {
    expect(at('options').overMenu()).toBe(true);
    const paused = at('paused');
    paused.go('options');
    expect(paused.overMenu()).toBe(false);
  });

  it('Esc volta um passo, e as opções voltam para quem as abriu', () => {
    const screens = at('paused');
    screens.go('options');
    screens.back();
    expect(screens.current()).toBe('paused');
    screens.back();
    expect(screens.current()).toBe('playing');
    expect(at('menu').back()).toBe(false);
    expect(at('result').back()).toBe(false);
  });
});

describe('opções', () => {
  it('valor inválido volta ao padrão', () => {
    const settings = sanitizeSettings({
      fovDegrees: 500,
      musicVolume: 'alto',
      invertY: 1,
      sensitivity: 7,
      shakePercent: Number.NaN,
    });
    expect(settings).toMatchObject({
      fovDegrees: 75,
      musicVolume: 50,
      invertY: false,
      sensitivity: 7,
      shakePercent: 50,
    });
    expect(sanitizeSettings('lixo').masterVolume).toBe(80);
  });

  it('avisa quem usa a cada mudança', () => {
    const store = createSettingsStore();
    const seen: number[] = [];
    store.subscribe((settings) => seen.push(settings.fovDegrees));
    store.set('fovDegrees', 90);
    store.reset();
    expect(seen).toEqual([75, 90, 75]);
  });

  it('sensibilidade e eixo invertido mudam o olhar', () => {
    const input = createInputState();
    Object.assign(input.look, { x: 10, y: 10 });
    applyLookSettings(input, sanitizeSettings({ sensitivity: 10, invertY: true }));
    expect(input.look).toEqual({ x: 20, y: -20 });
  });
});
