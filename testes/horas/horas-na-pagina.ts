// Roda dentro da página (F45): horas de jogo aceleradas, com o jogo desenhando e trocando de região.

import type { Game } from '#aplicacao/ciclo/jogo';
import { GARI_TOOL_IDS } from '#configuracao/ferramentas/comum/ferramentas';
import { getStats } from '#regras/comercio/numeros-das-melhorias';
import { neededTool } from '#regras/ferramentas/comum/posse-e-troca';
import { getBackpackCount } from '#regras/lixo/mochila/mochila';
import { cellX, cellZ } from '#regras/lodo/lodo-que-conta';
import { createInitialState, finaleBusy, type GameState } from '#regras/partida/estado';
import { dataOf } from '#regras/regioes/dados-da-regiao';
import {
  nextTarget,
  placeAt,
  standAtDumpster,
  standAtPlug,
  standAtTarget,
} from '../apoio/parar-diante';

const TICK_SECONDS = 1 / 60;
const STEPS_PER_FRAME = 20;
/** Um alvo que não cede neste tanto de passos fica de lado. */
const GIVE_UP_STEPS = 900;
const GRID = 128;

export interface Hours {
  /** Anda `seconds` de jogo e para, para quem mede de fora. */
  play(seconds: number): Promise<{ playSeconds: number; region: string; left: number }>;
  /** Uma partida nova com as três ruas abertas. */
  fresh(): void;
  /** Mais um conserto e mais uma loja nesta região: a rua vai enchendo de gente. */
  revive(): void;
}

function start(): GameState {
  const state = createInitialState(7);
  for (const id of GARI_TOOL_IDS) state.tools.levels[id] = 5;
  state.levels = { size: 4, strength: 6, speed: 4, backpack: 5 };
  state.money = 20_000;
  state.regionsOpen = ['market', 'park'];
  return state;
}

export function createHours(game: Game): Hours {
  let skip = new Set<number>();
  let last = -1;
  let tries = 0;
  let cell = 0;

  /** Sem alvo, esfrega a próxima casa suja. */
  const scrub = (state: GameState): void => {
    const { cells } = state.sludge;
    for (let i = 0; i < cells.length && (cells[cell] ?? 0) === 0; i++)
      cell = (cell + 1) % cells.length;
    state.tools.held = 'scrubber';
    const size = Math.round(Math.sqrt(cells.length)) || GRID;
    placeAt(state, cellX(cell % size), cellZ(Math.floor(cell / size)), 1);
  };

  const act = (state: GameState): void => {
    if (finaleBusy(state)) {
      standAtPlug(state);
      game.dispatch({ type: 'use' });
      return;
    }
    if (getBackpackCount(state) >= getStats(state.levels).capacity) {
      standAtDumpster(state);
      game.dispatch({ type: 'sellHold' });
      return;
    }
    const target = nextTarget(state, skip);
    tries = target?.index === last ? tries + 1 : 0;
    last = target?.index ?? -1;
    if (target && tries > GIVE_UP_STEPS) skip.add(target.index);
    if (target) {
      state.tools.held = neededTool(target, state.tools);
      standAtTarget(state, target);
    } else scrub(state);
    // Solta de vez em quando: o gancho e a pá só valem ao soltar.
    if (tries % 90 < 75) game.dispatch({ type: 'use' });
  };

  return {
    play: (seconds) =>
      new Promise((done) => {
        let left = Math.round(seconds / TICK_SECONDS);
        skip = new Set();
        const frame = (): void => {
          for (let i = 0; i < STEPS_PER_FRAME && left > 0; i++, left--) {
            act(game.state);
            game.step(TICK_SECONDS);
          }
          if (left > 0) requestAnimationFrame(frame);
          else {
            const { state } = game;
            done({
              playSeconds: state.playSeconds,
              region: state.region,
              left: state.targets.filter((target) => target.piecesLeft > 0).length,
            });
          }
        };
        requestAnimationFrame(frame);
      }),
    fresh: () => game.load(start()),
    revive() {
      const { state } = game;
      const { repaired, shopOpen, shopPaid, shopPlanks } = state.revival;
      const { repairs, shops } = dataOf(state);
      const repair = repairs.findIndex((_, index) => !repaired[index]);
      if (repair >= 0) repaired[repair] = true;
      const shop = shops.findIndex((_, index) => !shopOpen[index]);
      if (shop < 0) return;
      shopOpen[shop] = shopPaid[shop] = true;
      shopPlanks[shop] = 3;
    },
  };
}
