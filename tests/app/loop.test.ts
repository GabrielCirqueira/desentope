import { describe, expect, it } from 'vitest';
import { createGame } from '../../src/app/game';
import { createLoop } from '../../src/app/loop';
import { TIMING } from '../../src/config/timing';

function playAt(framesPerSecond: number, seconds: number) {
  const game = createGame(1);
  let steps = 0;
  const loop = createLoop({
    step(dt) {
      game.dispatch({ type: 'pull' });
      game.step(dt);
      steps += 1;
    },
    render() {},
  });
  for (let frame = 0; frame <= seconds * framesPerSecond; frame++) {
    loop.frame(frame / framesPerSecond);
  }
  return { steps, state: game.state };
}

function countingLoop() {
  const calls = { steps: 0 };
  const loop = createLoop({
    step: () => {
      calls.steps += 1;
    },
    render() {},
  });
  return { calls, loop };
}

describe('ciclo principal', () => {
  it('10 segundos dão o mesmo estado a 30, 60 e 144 quadros por segundo', () => {
    const at60 = playAt(60, 10);
    expect(at60.steps).toBe(600);
    expect(playAt(30, 10)).toEqual(at60);
    expect(playAt(144, 10)).toEqual(at60);
  });

  it('roda no máximo 5 passos num quadro atrasado', () => {
    const { calls, loop } = countingLoop();
    loop.frame(0);
    loop.frame(2);
    expect(calls.steps).toBe(TIMING.maxStepsPerFrame);
  });

  it('uma pausa de 1 minuto não gera avanço', () => {
    const { calls, loop } = countingLoop();
    loop.frame(0);
    loop.setPaused(true);
    loop.frame(30);
    loop.setPaused(false);
    loop.frame(60);
    expect(calls.steps).toBe(0);
  });
});
