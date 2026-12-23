import { describe, expect, it } from 'vitest';
import { createInputManager } from '../../src/input/input-manager';
import { createInputState } from '../../src/input/input-state';

const setup = () => {
  const input = createInputManager();
  const read = () => input.read(createInputState());
  return { input, read };
};

describe('entrada por ações', () => {
  it('segurar e soltar', () => {
    const { input, read } = setup();
    input.press('Mouse0');
    expect(read().pull).toBe(true);
    expect(read().pull).toBe(true);
    input.release('Mouse0');
    expect(read().pull).toBe(false);
  });

  it('um clique mais curto que um passo não se perde', () => {
    const { input, read } = setup();
    input.press('Mouse0');
    input.release('Mouse0');
    expect(read().pull).toBe(true);
    expect(read().pull).toBe(false);
  });

  it('toque único não repete enquanto a tecla fica apertada', () => {
    const { input, read } = setup();
    input.press('KeyE');
    expect(read().interact).toBe(true);
    input.press('KeyE');
    expect(read().interact).toBe(false);
  });

  it('o movimento do mouse acumula e zera ao ser lido', () => {
    const { input, read } = setup();
    input.moveLook(3, -1);
    input.moveLook(2, -1);
    expect(read().look).toEqual({ x: 5, y: -2 });
    expect(read().look).toEqual({ x: 0, y: 0 });
  });

  it('perder o foco limpa tudo', () => {
    const { input, read } = setup();
    for (const code of ['KeyW', 'Mouse0', 'KeyE']) input.press(code);
    input.moveLook(9, 9);
    input.releaseAll();
    expect(read()).toEqual(createInputState());
  });

  it('duas teclas opostas se anulam', () => {
    const { input, read } = setup();
    input.press('KeyA');
    input.press('KeyD');
    input.press('KeyW');
    expect(read().move).toEqual({ x: 0, y: 1 });
  });
});
