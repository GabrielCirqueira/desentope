// O palco de provas (`?palco`, item F01): só em desenvolvimento, em `window.__palco`. O relógio do
// jogo fica parado e só anda quando o roteiro pede, para a foto sair sempre no momento certo.

import type { Screens } from '#aplicacao/abertura/caminhos-entre-telas';
import type { Loop } from '#aplicacao/ciclo/ciclo';
import type { Game } from '#aplicacao/ciclo/jogo';
import { type LookResult, lookAt, type SpotId } from '#aplicacao/desenvolvimento/palco-olhar';
import { LIMITS } from '#aplicacao/partida/armazenamento';
import { UPGRADE_IDS, UPGRADES, type UpgradeLevels } from '#configuracao/comercio/melhorias';
import type { GariToolId } from '#configuracao/ferramentas/comum/ferramentas';
import { TIMING } from '#configuracao/partida/passo-fixo';
import { REGION_IDS, type RegionId } from '#configuracao/regioes/regioes';
import type { SceneView } from '#desenho/cena/cena';
import { loadGame, saveGame } from '#plataforma/partida-salva/guardar-e-abrir';
import type { Platform } from '#plataforma/plataforma';
import { jumpTo } from '#regras/desenvolvimento/pular-para';
import { settleAreas } from '#regras/lixo/areas/area-pronta';
import { bigProgress } from '#regras/objetos-grandes/objetos-grandes';
import { createInitialState, type GameState } from '#regras/partida/estado';
import { restoreState, takeSnapshot } from '#regras/partida/partida-salva';
import { getVisibleRares } from '#regras/raros/raros';
import { dataOf } from '#regras/regioes/dados-da-regiao';
import { collectAllVisibleRegionCoins } from '#regras/regioes/moedas-antigas';
import { enterRegion } from '#regras/regioes/regioes';

/** A partida que o roteiro pede. O que não for dito fica como numa partida nova. */
export interface Receita {
  semente?: number;
  regiao?: RegionId;
  /** Quanto da região (e, na praça, quantas áreas) já está limpo. */
  limpo?: number;
  areas?: number;
  dinheiro?: number;
  niveis?: Partial<UpgradeLevels>;
  ferramentas?: Partial<Record<GariToolId, number>>;
  mao?: GariToolId;
  consertos?: number[];
  lojas?: number[];
  minutos?: number;
  /** Mexe direto no estado antes de gravar. */
  ajuste?: (state: GameState) => void;
}

export interface StageDeps {
  view: SceneView;
  game: Game;
  screens: Screens;
  loop: Loop;
  platform: Platform;
}

const STEP_MS = TIMING.stepSeconds * 1000;
/** Seis segundos: o que dura a faixa mais longa. */
const SETTLE_STEPS = 360;

/** As regiões antes da pedida ficam limpas e abertas, como em quem chegou lá jogando. */
export function buildState(recipe: Receita): GameState {
  const state = createInitialState(recipe.semente ?? 1);
  const region = recipe.regiao ?? 'plaza';
  const levels = Object.fromEntries(
    UPGRADE_IDS.map((id) => [id, Math.min(UPGRADES[id].maxLevel, recipe.niveis?.[id] ?? 0)]),
  );
  const jump = { cleanPercent: recipe.limpo, areas: recipe.areas, levels };
  for (const id of REGION_IDS) {
    if (id !== 'plaza') {
      state.regionsOpen.push(id);
      enterRegion(state, id);
    }
    jumpTo(state, id === region ? jump : { cleanPercent: 100, levels });
    // Quem limpou também catou os raros; sem isso a área não fica pronta.
    state.raresFound.push(...getVisibleRares(state));
    collectAllVisibleRegionCoins(state);
    settleAreas(state, []);
    if (id === region) break;
  }
  state.money = recipe.dinheiro ?? 0;
  state.playSeconds = (recipe.minutos ?? 0) * 60;
  for (const flag of Object.keys(state.done) as (keyof GameState['done'])[])
    state.done[flag] = true;
  applyExtras(state, recipe);
  // Depois do final da praça, a partida segue nas outras regiões.
  if (region !== 'plaza') state.finale = { stage: 'done', seconds: 0 };
  recipe.ajuste?.(state);
  return state;
}

/** Ferramentas, consertos e lojas da região pedida. */
function applyExtras(state: GameState, recipe: Receita): void {
  Object.assign(state.tools.levels, recipe.ferramentas ?? {});
  if (recipe.mao) state.tools.held = recipe.mao;
  for (const index of recipe.consertos ?? []) state.revival.repaired[index] = true;
  for (const index of recipe.lojas ?? []) {
    state.revival.shopOpen[index] = true;
    state.revival.shopPaid[index] = true;
    state.revival.shopPlanks[index] = 3;
  }
}

const isMouse = (code: string): number | null =>
  /^Mouse\d$/.test(code) ? Number(code.slice(5)) : null;

/** Os mesmos eventos que o teclado e o mouse de verdade mandam. */
function press(code: string, down: boolean): void {
  const button = isMouse(code);
  const event =
    button === null
      ? new KeyboardEvent(down ? 'keydown' : 'keyup', { code, bubbles: true })
      : new MouseEvent(down ? 'mousedown' : 'mouseup', { button, bubbles: true });
  window.dispatchEvent(event);
}

/** O relógio da página passa a ser o do palco: os avisos da tela andam junto com o jogo. */
function takeClock() {
  const realNow = performance.now.bind(performance);
  let nowMs = realNow();
  performance.now = () => nowMs;
  return {
    realMs: realNow,
    seconds: () => nowMs / 1000,
    tick: () => {
      nowMs += STEP_MS;
    },
    set: (ms: number) => {
      nowMs = ms;
    },
  };
}

/** O que os roteiros de foto usam, em `window.__palco`. */
export type Stage = ReturnType<typeof openStage>;

export function openStage(deps: StageDeps) {
  const { view, game, screens, loop, platform } = deps;
  const clock = takeClock();
  const draw = view.render;
  const skip = (): void => {};
  /** Anda `count` passos; as animações andam em todos, mas só o último se desenha. */
  const passo = (count = 1): void => {
    view.render = skip;
    // Depois de uma pausa o ciclo perde o primeiro quadro: este não gasta tempo.
    loop.frame(clock.seconds());
    for (let i = 0; i < count; i++) {
      if (i === count - 1) view.render = draw;
      clock.tick();
      loop.frame(clock.seconds());
    }
    view.render = draw;
    if (count === 0) loop.frame(clock.seconds());
  };
  const stage = {
    /** O relógio de verdade, para medir o custo de desenhar. */
    medirAgora: () => clock.realMs(),
    /** Grava uma partida de verdade e a abre pelo mesmo caminho de quem continua a jogar. */
    async montar(recipe: Receita = {}): Promise<void> {
      await saveGame(platform, takeSnapshot(buildState(recipe)));
      const saved = await loadGame(platform, LIMITS);
      if (saved.status !== 'ok') throw new Error(`Palco: a partida abriu como "${saved.status}"`);
      const region = saved.snapshot.region ?? 'plaza';
      if (region !== 'plaza') await view.prepareRegion(region);
      game.load(restoreState(saved.snapshot));
      if (screens.current() !== 'playing') screens.go('playing');
      // Os avisos da partida de antes saem da tela; depois a partida volta ao que foi gravado.
      passo(SETTLE_STEPS);
      game.load(restoreState(saved.snapshot));
      passo(1);
    },
    passo,
    /** Põe o relógio num ponto marcado: o que pisca e balança sai igual em toda foto. */
    relogioEm: (seconds: number) => clock.set(seconds * 1000),
    segurar: (code: string) => press(code, true),
    soltar: (code: string) => press(code, false),
    tecla(code: string, ms = STEP_MS): void {
      press(code, true);
      passo(Math.max(1, Math.round(ms / STEP_MS)));
      press(code, false);
      passo(1);
    },
    mouse: (x: number, y: number) =>
      window.dispatchEvent(new MouseEvent('mousemove', { movementX: x, movementY: y })),
    roda: (y: number) => window.dispatchEvent(new WheelEvent('wheel', { deltaY: y })),
    olharPara(id: SpotId, meters: number, sideDegrees = 0): LookResult {
      const result = lookAt(view, game.state, id, meters, sideDegrees);
      passo(1);
      return result;
    },
    /** Redesenha o momento e deixa o nome para quem tira a foto (`scripts/provas/prova.ts`). */
    foto(name: string): string {
      passo(0);
      return name;
    },
    /** De 0 a 1: quanto o objeto grande já cedeu. */
    fracao(index: number): number {
      const target = game.state.targets[index];
      return target ? bigProgress(dataOf(game.state), target) : 0;
    },
    get estado() {
      return game.state;
    },
    game,
    view,
    screens,
  };
  Object.assign(window, { __palco: stage });
  return stage;
}
