// `?tela=<Nome>` abre qualquer tela do design já no estado da foto (ver art/design/LEIA.md).
// Só em desenvolvimento: main.ts importa este arquivo dentro de `import.meta.env.DEV`.

import type { Screens } from '#aplicacao/abertura/caminhos-entre-telas';
import type { Game } from '#aplicacao/ciclo/jogo';
import { buildState } from '#aplicacao/desenvolvimento/palco';
import { INTERACTIONS } from '#configuracao/jogador/pontos-de-uso';
import { createNotice } from '#interface/painel/avisos/aviso-de-qualidade';
import { drainLeftToClean } from '#regras/agua/ralos';
import { getStatsOf } from '#regras/comercio/numeros-das-melhorias';
import { jumpTo } from '#regras/desenvolvimento/pular-para';
import type { Target } from '#regras/lixo/alvos/alvos';
import { createInitialState, type GameState } from '#regras/partida/estado';
import { regionData } from '#regras/regioes/dados-da-regiao';
import { enterRegion } from '#regras/regioes/regioes';
import { t } from '#textos/textos';

interface Ctx {
  game: Game;
  screens: Screens;
}

/** Uma partida do meio: os números das fotos. */
function midRun(money = 1284, bag = 31, cleanPercent = 34): GameState {
  const state = createInitialState(1);
  jumpTo(state, {
    cleanPercent,
    money,
    levels: { size: 5, strength: 3, speed: 4, backpack: 3 },
  });
  state.backpack[0] = bag;
  state.playSeconds = 42 * 60;
  for (const flag of Object.keys(state.done) as (keyof GameState['done'])[])
    state.done[flag] = true;
  state.done.wipe = false;
  return state;
}

function place(state: GameState, x: number, z: number, yaw: number, pitch: number): void {
  Object.assign(state.player, { x, z, yaw, pitch });
  Object.assign(state.previousPlayer, state.player);
}

/** A `back` metros do primeiro alvo do tipo, olhando para ele. */
function aimAt(
  state: GameState,
  kind: Target['kind'],
  back: number,
  height: number,
  wanted: (target: Target) => boolean = () => true,
): void {
  const target = state.targets.find((t) => t.kind === kind && t.piecesLeft > 0 && wanted(t));
  if (!target) return;
  state.player.y = target.y;
  place(state, target.x, target.z + back, 0, Math.atan2(height - 1.6, back));
}

/** Segura o botão em todo passo das regras, como quem não solta o clique. */
function hold(game: Game): void {
  const step = game.step;
  game.step = (dt) => {
    game.dispatch({ type: 'use' });
    step(dt);
  };
}

/** No meio da praça, olhando um pouco para o lado: a caçamba fica atrás. */
const walking = (state: GameState): void => {
  const { x, z } = INTERACTIONS.dumpster;
  place(state, x + 3, z - 16, 0.7, -0.25);
};

function play({ game }: Ctx, state: GameState, adjust: (s: GameState) => void = walking): void {
  adjust(state);
  game.load(state);
}

function menu({ game, screens }: Ctx, state: GameState): void {
  game.load(state);
  screens.go('paused');
  screens.go('menu');
}

const overMenu = (ctx: Ctx, screen: 'confirm' | 'credits' | 'achievements' | 'options') => {
  menu(ctx, midRun());
  ctx.screens.go(screen);
};

const paused = (ctx: Ctx) => {
  play(ctx, midRun());
  ctx.screens.go('paused');
};

const aimShot = (ctx: Ctx, kind: Target['kind'], height: number) => {
  play(ctx, midRun(1284, 20, kind === 'drain' ? 97 : 18), (s) => aimAt(s, kind, 2.2, height));
  if (kind !== 'pile') hold(ctx.game);
};

const near = (ctx: Ctx, spot: 'shop' | 'shelf') => {
  play(ctx, midRun(1284, 9), (s) => {
    const { x, z } = INTERACTIONS[spot];
    place(s, x, z + 2.3, 0, -0.25);
  });
};

const progress: typeof paused = (ctx) => {
  paused(ctx);
  ctx.screens.go('achievements');
};

const help: typeof paused = (ctx) => {
  paused(ctx);
  ctx.screens.go('help');
};

/** As 4 partidas prontas do tópico 200: `?tela=PartidaComeco`, `PartidaPraca`, `PartidaFeira`, `PartidaParque`. */
function readyRun(region: 'market' | 'park'): GameState {
  const state = midRun(40_000, 31, 80);
  state.levels = { size: 6, strength: 12, speed: 6, backpack: 8 };
  state.regionsOpen = region === 'park' ? ['market', 'park'] : ['market'];
  if (region === 'park') state.regionProgress.market = 5;
  enterRegion(state, region);
  return state;
}

/** Tudo consertado, aberto e plantado: o pior caso de desenho de cada região (F43). */
function fullRun(region: 'plaza' | 'market' | 'park'): GameState {
  const all = (count: number) => Array.from({ length: count }, (_, index) => index);
  return buildState({
    regiao: region,
    // Um resto de sujeira: a última região limpa abre a tela do fim por cima do jogo.
    limpo: region === 'plaza' ? 100 : 99,
    dinheiro: 40_000,
    consertos: all(regionData(region).repairs.length),
    lojas: all(regionData(region).shops.length),
    // A festa leva a pessoa para a praça: só a partida dela pode ter terminado.
    ajuste: (state) => {
      state.finale = { stage: 'done', seconds: 0 };
      state.finished = region === 'plaza';
    },
  });
}

const SCREENS: Record<string, (ctx: Ctx) => void> = {
  PartidaPracaCheia: (ctx) => play(ctx, fullRun('plaza'), () => {}),
  PartidaFeiraCheia: (ctx) => play(ctx, fullRun('market'), () => {}),
  PartidaParqueCheio: (ctx) => play(ctx, fullRun('park'), () => {}),
  PartidaComeco: (ctx) => play(ctx, createInitialState(1), () => {}),
  PartidaPraca: (ctx) => play(ctx, midRun(1284, 31, 50)),
  PartidaFeira: (ctx) => play(ctx, readyRun('market'), () => {}),
  PartidaParque: (ctx) => play(ctx, readyRun('park'), () => {}),
  Jogo: (ctx) => play(ctx, midRun()),
  Ajuda: help,
  Abertura: () => {},
  Clique: (ctx) => {
    play(ctx, midRun());
    setTimeout(() => {
      const overlay = document.querySelector<HTMLElement>('.click-to-play');
      if (overlay) overlay.hidden = false;
    }, 800);
  },
  HudInicio: (ctx) => play(ctx, createInitialState(1)),
  HudMonte: (ctx) => aimShot(ctx, 'pile', 0.6),
  HudGrande: (ctx) => aimShot(ctx, 'big', 0.6),
  HudRalo: (ctx) => aimShot(ctx, 'drain', 0.05),
  HudCheia: (ctx) => {
    const state = midRun(1284, 0, 18);
    state.backpack[0] = getStatsOf(state).capacity;
    // Cheia há tempo, para a seta já aparecer, e mirando um monte, para a mira da mochila.
    play(ctx, state, (s) => aimAt(s, 'pile', 2.2, 0.6));
    setTimeout(() => {
      ctx.game.state.playSeconds += 60;
    }, 500);
  },
  HudCadeado: (ctx) => {
    play(ctx, midRun(1284, 20, 18), (s) =>
      aimAt(s, 'drain', 2.2, 0.05, (t) => drainLeftToClean(s, t.area) > 0),
    );
  },
  HudTampao: (ctx) => {
    play(ctx, midRun(1284, 0, 100), (s) => {
      walking(s);
      s.finale = { stage: 'plug', seconds: 0 };
    });
  },
  HudBanca: (ctx) => near(ctx, 'shop'),
  HudPrateleira: (ctx) => near(ctx, 'shelf'),
  HudVenda: (ctx) =>
    play(ctx, midRun(1284, 9), (s) => {
      const { x, z } = INTERACTIONS.dumpster;
      place(s, x, z + 3.2, 0, -0.35);
    }),
  HudCartoes: (ctx) => {
    play(ctx, midRun(1541));
    // A mesma tecla que a pessoa apertaria.
    setTimeout(() => window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE' })), 500);
  },
  HudRaro: (ctx) => {
    play(ctx, midRun(1284, 33));
    setTimeout(() => {
      ctx.game.state.raresFound.push('garden-gnome');
      ctx.game.bus.publish([{ type: 'rareCollected', id: 'garden-gnome', money: 120 }]);
    }, 500);
  },
  HudArea: (ctx) => {
    play(ctx, midRun(2310, 18, 50));
    setTimeout(() => {
      ctx.game.state.stats.layerEndSeconds.push(ctx.game.state.playSeconds - 450);
      ctx.game.state.stats.layerEndSeconds.push(ctx.game.state.playSeconds);
      ctx.game.bus.publish([{ type: 'layerCleared', layerIndex: 1 }]);
    }, 1800);
  },
  Main: (ctx) => menu(ctx, midRun()),
  MenuPrimeira: (ctx) => menu(ctx, createInitialState(1)),
  NovaFaxina: (ctx) => overMenu(ctx, 'confirm'),
  Creditos: (ctx) => overMenu(ctx, 'credits'),
  Avisos: (ctx) => {
    menu(ctx, midRun());
    setTimeout(() => {
      createNotice(document.body, {
        title: 'notice.broken.title',
        text: t('notice.broken.text'),
        buttons: [{ label: 'menu.newGame' }, { label: 'result.menu' }],
      });
    }, 500);
  },
  Opcoes: (ctx) => overMenu(ctx, 'options'),
  Pausa: paused,
  Progresso: progress,
  Melhorias: (ctx) => {
    play(ctx, midRun());
    ctx.screens.go('shop');
  },
  Final: (ctx) => {
    play(ctx, midRun(1284, 0, 100));
    ctx.screens.go('result');
  },
};

export function openDevScreen(name: string, game: Game, screens: Screens): void {
  // `Opcoes-imagem` abre a tela e depois a aba, que a própria tela escuta.
  const [base = '', tab] = name.split('-');
  SCREENS[base]?.({ game, screens });
  if (tab) window.dispatchEvent(new CustomEvent('dev:tab', { detail: tab }));
  Object.assign(window, { __ready: true });
}
