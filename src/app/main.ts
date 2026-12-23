import { createAudioEngine } from '../audio/audio-engine';
import { createSoundReactions } from '../audio/sound-reactions';
import { applyPlayerCamera } from '../render/camera-rig';
import { createDebugOverlay } from '../render/debug-overlay';
import { createModelStore, ModelLoadError } from '../render/model-loader';
import { createRenderer } from '../render/renderer';
import { createSceneView, type SceneView } from '../render/scene';
import { getCrosshair } from '../sim/aim';
import { getNearbyInteraction } from '../sim/interactions';
import { type CrosshairView, createCrosshair } from '../ui/hud/crosshair';
import { createHud } from '../ui/hud/hud';
import { createLoadingScreen } from '../ui/screens/loading';
import { createShop } from '../ui/screens/shop';
import { createUiRoot } from '../ui/ui-root';
import { type Controls, createControls } from './controls';
import { applyDebugView } from './debug-view';
import { createGame, type Game } from './game';
import { createLoop } from './loop';
import { createPause, type Pause } from './pause';

/** `?water=1.5` mostra a praça com a água nessa altura. Só em desenvolvimento. */
function readWaterOverride(params: URLSearchParams): number | undefined {
  const value = import.meta.env.DEV ? params.get('water') : null;
  return value === null ? undefined : Number(value);
}

function startAudio(game: Game): void {
  const audio = createAudioEngine();
  audio.load().catch((error: unknown) => console.warn(error));
  window.addEventListener('mousedown', () => audio.unlock());
  game.bus.subscribe(createSoundReactions(audio));
}

/** Devolve a função que abre a loja quando a pessoa interage diante dela. */
function setupShop(game: Game, controls: Controls, pause: Pause, ui: HTMLElement): () => void {
  const shop = createShop(ui, {
    onBuy: (upgrade) => game.perform({ type: 'buyUpgrade', upgrade }),
    onClose() {
      pause.set('shop', false);
      controls.setMenuOpen(false);
    },
  });
  game.bus.subscribe((event) => {
    if (event.type === 'upgradeBought') shop.update(game.state, event.upgrade);
  });
  return () => {
    if (!game.input.interact || getNearbyInteraction(game.state) !== 'shop') return;
    pause.set('shop', true);
    controls.setMenuOpen(true);
    shop.open(game.state);
  };
}

function startLoop(
  view: SceneView,
  controls: Controls,
  fixedView: boolean,
  crosshair: CrosshairView,
  ui: HTMLElement,
  onFrame: (frameSeconds: number) => void,
): void {
  // O sorteio nasce aqui: sim/ só recebe a semente.
  const seed = Math.floor(Math.random() * 2_147_483_646) + 1;
  const game = createGame(seed, (out) => controls.input.read(out));
  game.bus.subscribe((event) => view.react(event, game.state));
  startAudio(game);
  const water = readWaterOverride(new URLSearchParams(window.location.search));
  const loop = createLoop({
    step(dtSeconds) {
      game.step(dtSeconds);
      openShop();
    },
    render(alpha, frameSeconds) {
      view.update(game.state, frameSeconds, water);
      if (!fixedView) {
        applyPlayerCamera(view.camera, game.state, alpha);
        view.shake(frameSeconds);
      }
      view.render();
      crosshair.set(getCrosshair(game.state));
      hud.update(game.state);
      onFrame(frameSeconds);
    },
  });

  const pause = createPause((paused) => loop.setPaused(paused));
  const openShop = setupShop(game, controls, pause, ui);
  const hud = createHud(ui);
  document.addEventListener('visibilitychange', () => pause.set('hidden', document.hidden));
  window.addEventListener('blur', () => pause.set('blur', true));
  window.addEventListener('focus', () => pause.set('blur', false));

  const tick = (timeMs: number) => {
    loop.frame(timeMs / 1000);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

async function main(root: HTMLElement): Promise<void> {
  const loading = createLoadingScreen(root);
  const models = createModelStore();
  const renderer = createRenderer(root);
  try {
    await models.load('lote1', loading.setProgress);
  } catch (error) {
    console.error(error);
    loading.fail(error instanceof ModelLoadError ? error.file : String(error));
    return;
  }
  const view = createSceneView(renderer, models);
  const params = new URLSearchParams(window.location.search);
  const fixedView = import.meta.env.DEV && applyDebugView(view.camera, params.get('camera'));
  const overlay = import.meta.env.DEV ? createDebugOverlay(root, renderer) : null;
  loading.remove();
  const controls = createControls(root, renderer.domElement);
  const crosshair = createCrosshair(root);
  const ui = createUiRoot(root);
  startLoop(view, controls, fixedView, crosshair, ui, (frameSeconds) =>
    overlay?.update(frameSeconds),
  );
}

const root = document.querySelector<HTMLElement>('#app');
if (!root) throw new Error('Elemento #app não encontrado no index.html');
void main(root);
