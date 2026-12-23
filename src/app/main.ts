import { createAudioEngine } from '../audio/audio-engine';
import { createSoundReactions } from '../audio/sound-reactions';
import { applyPlayerCamera } from '../render/camera-rig';
import { createDebugOverlay } from '../render/debug-overlay';
import { createModelStore, ModelLoadError } from '../render/model-loader';
import { createRenderer } from '../render/renderer';
import { createSceneView, type SceneView } from '../render/scene';
import { getCrosshair } from '../sim/aim';
import { type CrosshairView, createCrosshair } from '../ui/hud/crosshair';
import { createLoadingScreen } from '../ui/screens/loading';
import { type Controls, createControls } from './controls';
import { applyDebugView } from './debug-view';
import { createGame, type Game } from './game';
import { createLoop } from './loop';

/** `?water=1.5` mostra a praça com a água nessa altura. Só em desenvolvimento. */
function readWaterOverride(params: URLSearchParams): number | undefined {
  const value = import.meta.env.DEV ? params.get('water') : null;
  return value === null ? undefined : Number(value);
}

/** V vende de qualquer lugar. Só em desenvolvimento, até a coleta existir. */
function listenDevShortcuts(game: Game): void {
  window.addEventListener('keydown', (event) => {
    if (event.code === 'KeyV') game.dispatch({ type: 'sell' });
  });
}

function startAudio(game: Game): void {
  const audio = createAudioEngine();
  audio.load().catch((error: unknown) => console.warn(error));
  window.addEventListener('mousedown', () => audio.unlock());
  game.bus.subscribe(createSoundReactions(audio));
}

function startLoop(
  view: SceneView,
  controls: Controls,
  fixedView: boolean,
  crosshair: CrosshairView,
  onFrame: (frameSeconds: number) => void,
): void {
  // O sorteio nasce aqui: sim/ só recebe a semente.
  const seed = Math.floor(Math.random() * 2_147_483_646) + 1;
  const game = createGame(seed, (out) => controls.input.read(out));
  if (import.meta.env.DEV) listenDevShortcuts(game);
  game.bus.subscribe((event) => view.react(event, game.state));
  startAudio(game);
  const water = readWaterOverride(new URLSearchParams(window.location.search));
  const loop = createLoop({
    step: (dtSeconds) => game.step(dtSeconds),
    render(alpha, frameSeconds) {
      view.update(game.state, frameSeconds, water);
      if (!fixedView) {
        applyPlayerCamera(view.camera, game.state, alpha);
        view.shake(frameSeconds);
      }
      view.render();
      crosshair.set(getCrosshair(game.state));
      onFrame(frameSeconds);
    },
  });

  document.addEventListener('visibilitychange', () => loop.setPaused(document.hidden));
  window.addEventListener('blur', () => loop.setPaused(true));
  window.addEventListener('focus', () => loop.setPaused(false));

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
  startLoop(view, controls, fixedView, crosshair, (frameSeconds) => overlay?.update(frameSeconds));
}

const root = document.querySelector<HTMLElement>('#app');
if (!root) throw new Error('Elemento #app não encontrado no index.html');
void main(root);
