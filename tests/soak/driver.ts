// Roda dentro da página do jogo: o robô do tópico 5 joga o jogo desenhado.
import type { Game } from '../../src/app/game';
import { TIMING } from '../../src/config/timing';
import { getBackpackCount } from '../../src/sim/backpack';
import { createInitialState } from '../../src/sim/state';
import { getStats } from '../../src/sim/stats';
import { buyWell } from '../bot/strategies';
import { standAtDumpster, standAtPile } from '../helpers/stand';

const TICK_MS = 50;
/** Quanto tempo a praça livre fica na tela antes de começar outra partida. */
const PLAZA_MS = 20_000;
const BUTTONS = ['Andar pela praça'];

interface Progress {
  games: number;
  layer: number;
  playSeconds: number;
}

function sellAndBuy(game: Game): void {
  // A viagem passa de uma vez, como no robô dos testes.
  game.step(getStats(game.state.levels).tripSeconds);
  standAtDumpster(game.state);
  game.dispatch({ type: 'sell' });
  game.step(TIMING.stepSeconds);
  standAtPile(game.state);
  for (let upgrade = buyWell(game.state); upgrade; upgrade = buyWell(game.state)) {
    game.perform({ type: 'buyUpgrade', upgrade });
  }
}

function playStep(game: Game): void {
  if (getBackpackCount(game.state) >= getStats(game.state.levels).capacity) {
    sellAndBuy(game);
    return;
  }
  game.dispatch({ type: 'pull' });
  game.step(TIMING.stepSeconds);
}

function clickButtons(): void {
  for (const button of document.querySelectorAll('button')) {
    if (BUTTONS.includes(button.textContent ?? '') && button.checkVisibility()) button.click();
  }
}

/** `speed` é quantos segundos de jogo passam por segundo de relógio. */
export function startSoak(game: Game, speed: number): () => Progress {
  const progress = { games: 1, layer: 0, playSeconds: 0 };
  let finishedMs = 0;
  const stepsPerTick = Math.round((speed * TICK_MS) / 1000 / TIMING.stepSeconds);
  standAtPile(game.state);
  setInterval(() => {
    if (game.state.finished) {
      finishedMs += TICK_MS;
      clickButtons();
      if (finishedMs < PLAZA_MS) return;
      finishedMs = 0;
      game.load(createInitialState(progress.games++));
      standAtPile(game.state);
    }
    for (let i = 0; i < stepsPerTick && !game.state.finished; i++) playStep(game);
  }, TICK_MS);
  return () => {
    progress.layer = game.state.layerIndex + 1;
    progress.playSeconds = Math.round(game.state.playSeconds);
    return progress;
  };
}
