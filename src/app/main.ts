import { createGame } from './game';
import { createLoop } from './loop';

// O sorteio nasce aqui: sim/ só recebe a semente.
const game = createGame(Math.floor(Math.random() * 2_147_483_646) + 1);
let steps = 0;

const loop = createLoop({
  step(dtSeconds) {
    game.step(dtSeconds);
    steps += 1;
    if (import.meta.env.DEV && steps % 300 === 0) console.warn(`[dev] passo ${steps}`);
  },
  render() {},
});

function setPaused(paused: boolean): void {
  loop.setPaused(paused);
  if (import.meta.env.DEV) console.warn(paused ? '[dev] pausado' : '[dev] rodando');
}

document.addEventListener('visibilitychange', () => setPaused(document.hidden));
window.addEventListener('blur', () => setPaused(true));
window.addEventListener('focus', () => setPaused(false));

function tick(timeMs: number): void {
  loop.frame(timeMs / 1000);
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
