import { createScreens, type Screen, type Screens } from '#aplicacao/abertura/caminhos-entre-telas';
import type { Game } from '#aplicacao/ciclo/jogo';
import type { Pause } from '#aplicacao/ciclo/pausa';
import { startMenuPad } from '#aplicacao/ligacoes/controle-nos-menus';
import type { Controls } from '#aplicacao/ligacoes/entrada';
import type { AchievementList } from '#aplicacao/partida/conquistas';
import type { SettingsStore } from '#aplicacao/partida/opcoes-guardadas';
import { SHOP } from '#configuracao/painel/painel';
import { REDUCED_GLOW, type SettingKey, UI_BIG_PERCENT } from '#configuracao/partida/opcoes';
import type { RegionId } from '#configuracao/regioes/regioes';
import type { SceneView } from '#desenho/cena/cena';
import { setFieldOfView } from '#desenho/jogador/camera';
import { getDevice } from '#entrada/aparelho-em-uso';
import { createNotice } from '#interface/painel/avisos/aviso-de-qualidade';
import type { Hud } from '#interface/painel/painel';
import { createShop } from '#interface/telas/barraca/barraca';
import { listenMenuArrows } from '#interface/telas/comum/andar-sem-mouse';
import { createTitle } from '#interface/telas/entrada/abertura';
import { createPlazaMap } from '#interface/telas/mapa/mapa-da-cidade';
import { createHelp } from '#interface/telas/menu/como-jogar';
import { createConfirm } from '#interface/telas/menu/confirmar';
import { createCredits } from '#interface/telas/menu/creditos';
import { createMenu } from '#interface/telas/menu/menu';
import { createOptions } from '#interface/telas/menu/opcoes';
import { createPauseScreen } from '#interface/telas/menu/pausa';
import { createProgress } from '#interface/telas/progresso/progresso';
import { createResult } from '#interface/telas/progresso/resultado';
import { createInitialState } from '#regras/partida/estado';
import { getCleanPercent } from '#regras/partida/progresso';
import type { AudioEngine } from '#som/motor/motor-de-som';
import { t } from '#textos/textos';

export interface FlowDeps {
  ui: HTMLElement;
  game: Game;
  view: SceneView;
  audio: AudioEngine;
  settings: SettingsStore;
  hud: Hud;
  pause: Pause;
  controls(): Controls;
  setFullscreen(on: boolean): void;
  newSeed(): number;
  getRecord(): { bestSeconds: number | null; isNew: boolean };
  getAchievements(): AchievementList;
  /** O arquivo da partida estava quebrado. */
  /** Por que não há partida salva para continuar, se havia um arquivo. */
  saveNotice: SaveNotice;
  setHintsEnabled(enabled: boolean): void;
  /** Troca de região atrás da cortina (o mapa da cidade usa). */
  goToRegion(region: RegionId): void;
  /** Grava a partida e espera terminar. */
  save(): Promise<void>;
  /** Fecha o programa; nulo no navegador. */
  quit: (() => void) | null;
  /** Guarda já a partida que começa, por cima da anterior. */
  onNewGame(): void;
}

export interface Flow {
  readonly screens: Screens;
}

function startNewGame(deps: FlowDeps, screens: Screens): void {
  deps.game.load(createInitialState(deps.newSeed()));
  deps.onNewGame();
  screens.go('playing');
}

/** O que houve com a partida salva. */
export type SaveNotice = 'broken' | 'old' | 'changed' | null;

/** Há partida em andamento para perder? */
const hasRun = (deps: FlowDeps) => deps.game.state.playSeconds > 0;

function createViews(deps: FlowDeps, screens: Screens) {
  const { ui, game, settings } = deps;
  const newGame = () => {
    if (hasRun(deps) && screens.go('confirm')) return;
    startNewGame(deps, screens);
  };
  const toMenu = () => screens.go('menu');
  const toOptions = () => screens.go('options');
  const resume = () => screens.go('playing');
  const onAchievements = () => screens.go('achievements');
  return {
    title: createTitle(ui, () => screens.go('menu')),
    menu: createMenu(ui, {
      onContinue: resume,
      onNewGame: newGame,
      onProgress: onAchievements,
      onHelp: () => screens.go('help'),
      onOptions: toOptions,
      onCredits: () => screens.go('credits'),
      onQuit: deps.quit,
    }),
    paused: createPauseScreen(ui, {
      onResume: resume,
      onProgress: onAchievements,
      onHelp: () => screens.go('help'),
      onOptions: toOptions,
      onMenu() {
        deps
          .save()
          .catch((error: unknown) => console.warn(error))
          .finally(toMenu);
      },
    }),
    result: createResult(ui, { onWalk: resume, onNewGame: newGame, onMenu: toMenu }),
    confirm: createConfirm(
      ui,
      () => startNewGame(deps, screens),
      () => screens.back(),
    ),
    options: createOptions(ui, {
      onChange(key: SettingKey, value) {
        settings.set(key, value);
        if (key === 'fullscreen') deps.setFullscreen(value === true);
      },
      onReset(keys) {
        settings.reset(keys);
        if (keys.includes('fullscreen')) deps.setFullscreen(false);
      },
      onBack: () => screens.back(),
    }),
    progress: createProgress(ui, () => screens.back()),
    map: createPlazaMap(ui, {
      onGo(region) {
        screens.go('playing');
        deps.goToRegion(region);
      },
      onAreas: () => screens.go('achievements'),
      onClose: () => screens.go('playing'),
    }),
    help: createHelp(ui, () => screens.back()),
    credits: createCredits(ui, () => screens.back()),
    shop: createShop(ui, {
      onBuy: (upgrade) => game.perform({ type: 'buyUpgrade', upgrade }),
      onBuyTool: (tool) => {
        const first = (game.state.tools.levels[tool] ?? 0) === 0;
        game.perform({ type: 'buyTool', tool });
        // Ferramenta nova vai para a mão e a loja fecha logo: a pessoa já experimenta.
        if (first && game.state.tools.held === tool) {
          setTimeout(() => {
            if (screens.current() === 'shop') resume();
          }, SHOP.closeAfterBuyMs);
        }
      },
      onClose: resume,
    }),
  };
}

type Views = ReturnType<typeof createViews>;

/** As telas que o menu abre por cima dele. */
const OVER_MENU: readonly Screen[] = ['options', 'confirm', 'achievements', 'credits', 'help'];

function showMenu(views: Views, deps: FlowDeps, from: Screen): void {
  views.menu.show({
    canContinue: hasRun(deps),
    cleanPercent: Math.floor(getCleanPercent(deps.game.state)),
    fresh: !OVER_MENU.includes(from),
  });
}

/** O que houve com a partida salva, dito uma vez, na primeira chegada ao menu. */
function createSaveNotice(deps: FlowDeps, newGame: () => void): () => void {
  let kind = deps.saveNotice;
  return () => {
    if (!kind) return;
    const restart = { label: 'menu.newGame', run: newGame } as const;
    const buttons = {
      changed: [{ label: 'notice.ok' } as const],
      old: [restart],
      broken: [restart, { label: 'result.menu' } as const],
    }[kind];
    createNotice(deps.ui, {
      title: `notice.${kind}.title`,
      text: t(`notice.${kind}.text`),
      buttons,
    });
    kind = null;
  };
}

/** A tela abre na hora; os três pares entram quando as regiões terminam de carregar. */
function showResult(views: Views, deps: FlowDeps): void {
  const { state } = deps.game;
  views.result.show(state, deps.getRecord(), deps.view.compare(state));
  deps.view
    .compareCity(state)
    .then(views.result.photos)
    .catch((error: unknown) => console.error('Fotos do antes e depois falharam', error));
}

function showScreen(screen: Screen, views: Views, deps: FlowDeps, from: Screen): void {
  const { state } = deps.game;
  if (screen === 'title') views.title.show();
  if (screen === 'menu') showMenu(views, deps, from);
  if (screen === 'paused') views.paused.show(state);
  if (screen === 'result') showResult(views, deps);
  if (screen === 'shop') views.shop.open(state);
  if (screen === 'collection') {
    deps.game.perform({ type: 'openCollection' });
    views.progress.show(state, deps.getAchievements(), 'rares');
  }
  if (screen === 'map') views.map.show(state);
  if (screen === 'confirm') views.confirm.show(Math.floor(getCleanPercent(state)));
  if (screen === 'achievements') views.progress.show(state, deps.getAchievements(), 'areas');
  if (screen === 'options') views.options.show();
  if (screen === 'credits') views.credits.show();
  if (screen === 'help') views.help.show(getDevice(), state.regionsOpen);
}

/** A aba pedida pela foto (`?tela=Progresso-raros`), só em desenvolvimento. */
function listenDevTabs(views: Views): void {
  const tabs: Record<string, () => void> = {
    raros: () => views.progress.pick('rares'),
    conquistas: () => views.progress.pick('achievements'),
    imagem: () => views.options.pick('video'),
    jogo: () => views.options.pick('game'),
    controles: () => views.options.pick('controls'),
    acessibilidade: () => views.options.pick('accessibility'),
    controle: () => views.help.pick('pad'),
  };
  window.addEventListener('dev:tab', (event) => tabs[(event as CustomEvent<string>).detail]?.());
}

/** Liga a máquina de telas ao que aparece, à pausa e ao mouse. */
export function createFlow(deps: FlowDeps): Flow {
  const screens: Screens = createScreens((screen, from) => apply(screen, from));
  const views = createViews(deps, screens);
  const notifySave = createSaveNotice(deps, () => startNewGame(deps, screens));

  const apply = (screen: Screen, from: Screen): void => {
    for (const view of Object.values(views)) view.hide();
    showScreen(screen, views, deps, from);
    if (screen === 'menu') notifySave();
    if (OVER_MENU.includes(screen) && screens.overMenu()) views.menu.keepBackdrop();
    const playing = screen === 'playing';
    deps.pause.set('menu', !playing);
    deps.controls().setMenuOpen(!playing);
    deps.view.setToolVisible(!screens.overMenu());
    deps.hud.setVisible(playing);
    // A câmera do menu mexe no campo de visão escolhido: repõe ao sair.
    setFieldOfView(deps.view.camera, deps.settings.get().fovDegrees);
  };

  deps.settings.subscribe((settings) => {
    views.options.update(settings);
    setFieldOfView(deps.view.camera, settings.fovDegrees);
    deps.view.setShakeScale(settings.shakePercent / 50);
    deps.view.setGlowScale(settings.reduceGlow ? REDUCED_GLOW : 1);
    deps.setHintsEnabled(settings.showHints);
    document.documentElement.toggleAttribute('data-big', settings.uiScalePercent > UI_BIG_PERCENT);
    // Na raiz: é lá que `--tamanho-jogo` é calculado.
    document.documentElement.style.setProperty('--escala', String(settings.uiScalePercent / 100));
    deps.audio.setVolumes({
      master: settings.masterVolume / 100,
      music: settings.musicVolume / 100,
      effects: settings.effectsVolume / 100,
      ambience: settings.ambienceVolume / 100,
    });
  });
  deps.game.bus.subscribe((event) => {
    const bought = event.type === 'upgradeBought' || event.type === 'toolBought';
    if (bought) views.shop.update(deps.game.state);
  });
  window.addEventListener('keydown', (event) => {
    if (event.code === 'KeyM' && !event.repeat) {
      // M abre o mapa da cidade jogando e fecha com a mesma tecla.
      if (screens.current() === 'playing') screens.go('map');
      else if (screens.current() === 'map') screens.back();
      return;
    }
    if (event.code !== 'Escape' || event.repeat) return;
    // Jogando, o Esc pausa; nas telas, volta um passo.
    if (screens.current() === 'playing') screens.go('paused');
    else screens.back();
  });
  listenMenuArrows(deps.ui);
  startMenuPad(deps.ui, screens);
  if (import.meta.env.DEV) listenDevTabs(views);
  apply('title', 'title');
  return { screens };
}
