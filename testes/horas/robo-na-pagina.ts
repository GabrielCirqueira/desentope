// Roda dentro da página do jogo: o robô do tópico 5 joga o jogo desenhado.

import type { Game } from '#aplicacao/ciclo/jogo';
import { SLUDGE } from '#configuracao/lodo/lodo';
import { TIMING } from '#configuracao/partida/passo-fixo';
import { drainLeftToClean } from '#regras/agua/ralos';
import { getStats } from '#regras/comercio/numeros-das-melhorias';
import type { Target } from '#regras/lixo/alvos/alvos';
import { getBackpackCount } from '#regras/lixo/mochila/mochila';
import { cellX, cellZ } from '#regras/lodo/lodo-que-conta';
import { createInitialState, type GameState } from '#regras/partida/estado';
import { getVisibleRareItems } from '#regras/raros/raros';
import {
  nextTarget,
  placeAt,
  standAtDumpster,
  standAtPlug,
  standAtTarget,
} from '../apoio/parar-diante';
import { buyWell, TRIP_SECONDS } from '../robo/estrategias';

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
  game.step(TRIP_SECONDS);
  standAtDumpster(game.state);
  game.dispatch({ type: 'sell' });
  game.step(TIMING.stepSeconds);
  for (let upgrade = buyWell(game.state); upgrade; upgrade = buyWell(game.state)) {
    game.perform({ type: 'buyUpgrade', upgrade });
  }
}

/** Os ralos ainda trancados: a pessoa não consegue usá-los, e o robô não insiste neles. */
function lockedDrains(state: GameState): Set<number> {
  const locked = new Set<number>();
  for (const target of state.targets) {
    if (target.kind === 'drain' && drainLeftToClean(state, target.area) > 0)
      locked.add(target.index);
  }
  return locked;
}

/** Um raro à vista vem primeiro: a área só termina com ele coletado. */
function nextRare(state: GameState): Target | undefined {
  return getVisibleRareItems(state)[0]?.target;
}

/** A casa suja que se está esfregando: fica até limpar, para não procurar a cada passo. */
let dirtyCell = -1;

/** Sem alvo para usar, falta lodo: vai até uma casa suja de uma área aberta e esfrega. */
function cleanSpot(game: Game): boolean {
  const { state } = game;
  if ((state.sludge.cells[dirtyCell] ?? 0) === 0) {
    const zones = state.sludge.zones;
    const open = (zone: number) => state.areas[zone]?.done === false;
    dirtyCell = state.sludge.cells.findIndex((value, k) => value > 0 && open(zones[k] ?? -1));
  }
  if (dirtyCell < 0) return false;
  const x = cellX(dirtyCell % SLUDGE.gridSize);
  const z = cellZ(Math.floor(dirtyCell / SLUDGE.gridSize));
  placeAt(state, x, z, 1);
  game.dispatch({ type: 'use' });
  game.step(TIMING.stepSeconds);
  return true;
}

function playStep(game: Game): void {
  const { state } = game;
  const full = getBackpackCount(state) >= getStats(state.levels).capacity;
  // No fim, o tampão sai segurando o botão, sem mirar nada.
  const target =
    state.finale.stage === 'none'
      ? (nextRare(state) ?? nextTarget(state, lockedDrains(state)))
      : null;
  if (state.finale.stage === 'none' && !full && !target && cleanSpot(game)) return;
  if (state.finale.stage === 'none' && (full || !target)) {
    sellAndBuy(game);
    return;
  }
  // Solto e mancha saem com a ferramenta de chão passando em cima.
  if (target?.kind === 'loose' || target?.kind === 'dirt') placeAt(state, target.x, target.z, 1);
  else if (target) standAtTarget(state, target);
  else standAtPlug(state);
  game.dispatch({ type: 'use' });
  game.step(TIMING.stepSeconds);
}

function clickButtons(): void {
  for (const button of document.querySelectorAll('button')) {
    if (BUTTONS.includes(button.textContent ?? '') && button.checkVisibility()) button.click();
  }
}

let paused = false;

/** Cena fixa para comparar o começo com o fim: praça nova, mesma semente, robô parado. */
export function showProbeScene(game: Game): void {
  paused = true;
  game.load(createInitialState(1));
}

export function resume(): void {
  paused = false;
}

/** `speed` é quantos segundos de jogo passam por segundo de relógio. */
export function startSoak(game: Game, speed: number): () => Progress {
  const progress = { games: 1, layer: 0, playSeconds: 0 };
  let finishedMs = 0;
  const stepsPerTick = Math.round((speed * TICK_MS) / 1000 / TIMING.stepSeconds);
  setInterval(() => {
    if (paused) return;
    // A praça é o primeiro final: a partida longa recomeça quando o bueiro abre.
    if (game.state.finale.stage === 'done') {
      finishedMs += TICK_MS;
      clickButtons();
      if (finishedMs < PLAZA_MS) return;
      finishedMs = 0;
      game.load(createInitialState(progress.games++));
    }
    for (let i = 0; i < stepsPerTick && game.state.finale.stage !== 'done'; i++) playStep(game);
  }, TICK_MS);
  return () => {
    progress.layer = game.state.layerIndex + 1;
    progress.playSeconds = Math.round(game.state.playSeconds);
    return progress;
  };
}
