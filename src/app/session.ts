import { AIM } from '../config/interactions';
import type { RegionId } from '../config/regions';
import { PLAZA_PORTALS, PORTAL } from '../config/regions';
import { SETTINGS } from '../config/settings';
import { t } from '../locales';
import type { Platform } from '../platform/platform';
import type { LoadedSave } from '../platform/save-game';
import { deleteGame } from '../platform/save-game';
import {
  applyFinaleCamera,
  applyIntroCamera,
  applyMenuCamera,
  applyPlayerCamera,
} from '../render/camera-rig';
import { createPlayerFeel } from '../render/player-feel';
import type { SceneView } from '../render/scene';
import { createToyRide } from '../render/toy-ride';
import { getNearbyInteraction } from '../sim/interactions';
import { getCleanPercent } from '../sim/progress';
import { restoreState } from '../sim/snapshot';
import { neededTool, toolTakes } from '../sim/tool-rules';
import { createHud, type Hud } from '../ui/hud/hud';
import { createUiRoot } from '../ui/ui-root';
import { keepAchievements } from './achievements';
import { createFrameSounds, listenButtons, startAudio } from './audio';
import { createAutosave } from './autosave';
import { type Controls, createControls } from './controls';
import { createFlow, type SaveNotice } from './flow';
import { createGame, type Game } from './game';
import { createIntro, type Intro } from './intro';
import { applyLookSettings } from './look';
import { createFrameGate, createLoop, type Loop } from './loop';
import { createPause, type Pause } from './pause';
import type { QualityWatch } from './quality';
import { startQuickShop } from './quick-shop';
import type { Screens } from './screens';
import { createSettingsStore, type SettingsStore } from './settings-store';
import { type Stored, writeBest, writeSettings } from './storage';

/** O que o menu diz sobre a partida que encontrou. */
function noticeFor(save: LoadedSave): SaveNotice {
  if (save.status === 'ok') return save.changed ? 'changed' : null;
  return save.status === 'empty' ? null : save.status;
}

export interface SessionOptions {
  root: HTMLElement;
  canvas: HTMLElement;
  view: SceneView;
  /** Câmera parada de conferência, só em desenvolvimento. */
  fixedView: boolean;
  /** `?water=1.5`, só em desenvolvimento. */
  water: number | undefined;
  /** Pula o menu, só em desenvolvimento. */
  skipMenu: boolean;
  onFrame(frameSeconds: number): void;
  watchQuality: QualityWatch;
  platform: Platform;
  stored: Stored;
}

// O sorteio nasce aqui: sim/ só recebe a semente.
const newSeed = () => Math.floor(Math.random() * 2_147_483_646) + 1;

function setFullscreen(on: boolean): void {
  const change = on ? document.documentElement.requestFullscreen() : document.exitFullscreen();
  Promise.resolve(change).catch((error: unknown) => console.warn(error));
}

function watchFocus(pause: Pause, save: () => void): void {
  document.addEventListener('visibilitychange', () => pause.set('hidden', document.hidden));
  window.addEventListener('blur', () => {
    pause.set('blur', true);
    save();
  });
  window.addEventListener('focus', () => pause.set('blur', false));
}

/** Guarda o menor tempo de uma partida completa, à parte do arquivo da partida. */
function trackBestTime(game: Game, platform: Platform, saved: number | null) {
  const record = { bestSeconds: saved, isNew: false };
  game.bus.subscribe((event) => {
    if (event.type !== 'finaleEnded') return;
    const seconds = game.state.playSeconds;
    record.isNew = record.bestSeconds === null || seconds < record.bestSeconds;
    if (!record.isNew) return;
    record.bestSeconds = seconds;
    writeBest(platform, seconds);
  });
  return () => record;
}

/** Com a opção ligada, mirar num alvo que pede outra ferramenta (já comprada) a põe na mão. */
function createAutoTool(game: Game, settings: SettingsStore): () => void {
  return () => {
    if (!settings.get().autoTool) return;
    const { state } = game;
    const target = state.targets[state.aimTarget];
    if (!target || state.aimSeconds < AIM.dwellSeconds || toolTakes(state.tools.held, target))
      return;
    const need = neededTool(target);
    if (state.tools.levels[need] === undefined) return;
    game.dispatch({ type: 'selectTool', tool: need });
  };
}

/** O que roda depois de cada passo do jogo: a carga perto do portão, a troca de ferramenta e as telas. */
function createAfterStep(
  game: Game,
  screens: Screens,
  view: SceneView,
  settings: SettingsStore,
): () => void {
  const autoTool = createAutoTool(game, settings);
  const preloadGate = createGatePreload(view, game);
  return createStepWatcher(game, screens, () => {
    preloadGate();
    autoTool();
  });
}

/** Depois de cada passo: o que faz a tela mudar. */
function createStepWatcher(game: Game, screens: Screens, onStep: () => void): () => void {
  let resultShown = false;
  return () => {
    onStep();
    const nearby = game.input.interact ? getNearbyInteraction(game.state) : null;
    if (nearby === 'shop') screens.go('shop');
    if (nearby === 'shelf') screens.go('collection');
    if (!game.state.finished) resultShown = false;
    else if (!resultShown) resultShown = screens.go('result');
  };
}

/** Câmera de conferência (só em desenvolvimento): sem névoa e sem nada na mão. */
function clearForInspection(view: SceneView): void {
  // O clima reescreve a névoa e os materiais contam com ela: afastar a cada quadro, e não tirar.
  Object.assign(view.scene.fog ?? {}, { near: 1e4, far: 2e4 });
  view.setToolVisible(false);
}

function showScoreboard(view: SceneView, game: Game): void {
  const value = getCleanPercent(game.state).toLocaleString('pt-BR', { minimumFractionDigits: 1 });
  view.setScoreboard(t('world.scoreboard', { value }));
}

/** A câmera nos olhos, com o balanço do passo e o voo do final por cima. */
function createPlayerCamera(
  view: SceneView,
  game: Game,
  settings: SettingsStore,
  feel: ReturnType<typeof createPlayerFeel>,
) {
  const ride = createToyRide();
  game.bus.subscribe((event) => {
    if (event.type === 'toyUsed') ride.start(event.id);
  });
  return (alpha: number, frameSeconds: number): void => {
    applyPlayerCamera(view.camera, game.state, alpha);
    const { fovDegrees, shakePercent } = settings.get();
    // 50% é o balanço padrão; 100% o dobro; 0 desliga tudo.
    const scale = shakePercent / SETTINGS.shakePercent.default;
    const sway = feel.update(view.camera, game.state, fovDegrees, scale, frameSeconds);
    view.setHandSway(sway.x, sway.y, sway.z);
    ride.apply(view.camera, frameSeconds, scale);
    applyFinaleCamera(view.camera, game.state);
  };
}

/** O voo do começo: câmera, contador subindo e a mão escondida até pousar. */
function showIntro(
  intro: Intro,
  view: SceneView,
  hud: Hud,
  screens: Screens,
  frameSeconds: number,
): void {
  if (screens.current() !== 'playing') return;
  const was = intro.active();
  intro.update(frameSeconds);
  if (intro.active()) applyIntroCamera(view.camera, intro.seconds());
  if (was) view.setToolVisible(!intro.active());
  hud.setRise(intro.rise());
}

function runLoop(loop: Loop, settings: SettingsStore): void {
  const passes = createFrameGate();
  const tick = (timeMs: number) => {
    // 'none' vira NaN, e o NaN vira zero: sem limite.
    if (passes(timeMs / 1000, Number(settings.get().frameLimit) || 0)) loop.frame(timeMs / 1000);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/** Junta regras, desenho, som e telas e põe o jogo para andar. */
/** Perto do portão de uma região aberta (15 m), baixa os modelos dela: a troca já não espera. */
function createGatePreload(view: SceneView, game: Game): () => void {
  const asked = new Set<RegionId>();
  return () => {
    const { state } = game;
    if (state.region !== 'plaza') return;
    for (const portal of PLAZA_PORTALS) {
      if (asked.has(portal.to) || !state.regionsOpen.includes(portal.to)) continue;
      if (Math.hypot(state.player.x - portal.x, state.player.z - portal.z) > PORTAL.preloadMeters)
        continue;
      asked.add(portal.to);
      view.prepareRegion(portal.to).catch((error: unknown) => {
        asked.delete(portal.to);
        console.warn(error);
      });
    }
  };
}

/** A troca de região, atrás da cortina: o portão e o mapa da cidade chamam isto. */
function goToRegion(hud: Hud, game: Game, view: SceneView, region: RegionId): void {
  hud.curtain.play(t(`region.${region}`), async () => {
    await view.prepareRegion(region);
    game.dispatch({ type: 'enterRegion', region });
  });
}

function exposeRegionHook(hud: Hud, game: Game, view: SceneView): void {
  game.bus.subscribe((event) => {
    if (event.type === 'regionEnter') goToRegion(hud, game, view, event.region);
    // O final termina na praça, com todo mundo em volta da fonte.
    if (event.type === 'cityCleaned' && game.state.region !== 'plaza')
      goToRegion(hud, game, view, 'plaza');
  });
  if (!import.meta.env.DEV) return;
  Object.assign(window, {
    __enterRegion: (region: RegionId) => goToRegion(hud, game, view, region),
  });
}

function saveSettingsOnChange(settings: SettingsStore, game: Game, platform: Platform): void {
  settings.subscribe((current) => {
    game.setToggleClean(current.toggleClean);
    writeSettings(platform, current);
  });
}

export function startSession(options: SessionOptions): { game: Game; screens: Screens } {
  const { root, canvas, view, platform, stored } = options;
  const settings = createSettingsStore(stored.settings);
  let controls: Controls | null = null;
  const intro = createIntro();
  const game = createGame(newSeed(), (out) => {
    controls?.input.read(out);
    applyLookSettings(out, settings.get());
    intro.mute(out);
  });
  if (stored.save.status === 'ok') game.load(restoreState(stored.save.snapshot));
  game.bus.subscribe((event) => view.react(event, game.state));
  const autosave = createAutosave(game, platform);
  const audio = startAudio(game);
  const ui = createUiRoot(root);
  const hud = createHud(ui);
  exposeRegionHook(hud, game, view);
  // O menu já pausa antes de o ciclo existir.
  let loop: Loop | null = null;
  const pause = createPause((paused) => loop?.setPaused(paused));
  const getControls = (): Controls => {
    controls ??= createControls(root, canvas, () => flow.screens.go('paused'));
    return controls;
  };
  const getRecord = trackBestTime(game, platform, stored.bestSeconds);
  listenButtons(ui, audio);
  const achievements = keepAchievements(game, platform, stored.achievements, (code, done) => {
    hud.achievement(code, done);
    audio.play('prizeAchievement');
  });
  const flow = createFlow({
    getRecord,
    save: autosave.flush,
    quit: platform.quit,
    getAchievements: achievements.list,
    ...{ ui, game, view, audio, settings, hud, pause, setFullscreen, newSeed },
    setHintsEnabled: (enabled: boolean) => hud.setHintsEnabled(enabled),
    goToRegion: (region: RegionId) => goToRegion(hud, game, view, region),
    controls: getControls,
    saveNotice: noticeFor(stored.save),
    onNewGame() {
      intro.start();
      deleteGame(platform).catch((error: unknown) => console.warn(error));
    },
  });
  saveSettingsOnChange(settings, game, platform);
  const sounds = createFrameSounds(audio, game);
  const feel = createPlayerFeel();
  const afterStep = createAfterStep(game, flow.screens, view, settings);
  const followPlayer = createPlayerCamera(view, game, settings, feel);
  const playing = () => flow.screens.current() === 'playing';
  const quickShop = startQuickShop(ui, game, playing, hud, () => audio.play('noMoney'));
  game.bus.subscribe((event) => hud.react(event, game.state));
  let drawn = false;
  loop = createLoop({
    step(dtSeconds) {
      game.step(dtSeconds);
      afterStep();
      quickShop.step();
    },
    render(alpha, frameSeconds) {
      const held = flow.screens.current() === 'playing' && game.input.pull;
      view.setPulling(held);
      sounds(held, flow.screens.current(), flow.screens.overMenu());
      // Com o menu cobrindo a tela, o 3D para de desenhar (fica o último quadro).
      const covered = drawn && flow.screens.overMenu();
      if (!covered) view.update(game.state, frameSeconds, options.water);
      if (!options.fixedView) {
        if (flow.screens.overMenu()) applyMenuCamera(view.camera, performance.now() / 1000);
        else {
          followPlayer(alpha, frameSeconds);
        }
        view.shake(frameSeconds);
      } else clearForInspection(view);
      showScoreboard(view, game);
      showIntro(intro, view, hud, flow.screens, frameSeconds);
      if (!covered) view.render();
      drawn = true;
      hud.update(game.state);
      quickShop.frame();
      options.onFrame(frameSeconds);
      const paused = flow.screens.current() === 'paused';
      if (options.watchQuality(frameSeconds, paused)) hud.warnSlow();
    },
  });
  loop.setPaused(pause.isPaused());
  watchFocus(pause, autosave.now);
  if (options.skipMenu) flow.screens.go('playing');
  runLoop(loop, settings);
  return { game, screens: flow.screens };
}
