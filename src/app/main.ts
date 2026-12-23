import type { InputState } from '../input/input-state';
import { createDebugOverlay } from '../render/debug-overlay';
import { createModelStore, ModelLoadError } from '../render/model-loader';
import { createRenderer } from '../render/renderer';
import { createSceneView, type SceneView } from '../render/scene';
import { createLoadingScreen } from '../ui/screens/loading';
import { type Controls, createControls } from './controls';
import { applyDebugView } from './debug-view';
import { createGame } from './game';
import { createLoop } from './loop';

/** `?water=1.5` mostra a praça com a água nessa altura. Só em desenvolvimento. */
function readWaterOverride(params: URLSearchParams): number | undefined {
  const value = import.meta.env.DEV ? params.get('water') : null;
  return value === null ? undefined : Number(value);
}

let lastInputLog = '';

function logInput({ move, pull, interact, pause }: InputState): void {
  const line = `andar ${move.x},${move.y} puxar ${pull} interagir ${interact} pausar ${pause}`;
  if (line !== lastInputLog) console.warn(`[dev] ${line}`);
  lastInputLog = line;
}

function startLoop(
  view: SceneView,
  controls: Controls,
  onFrame: (frameSeconds: number) => void,
): void {
  // O sorteio nasce aqui: sim/ só recebe a semente.
  const seed = Math.floor(Math.random() * 2_147_483_646) + 1;
  const game = createGame(seed, (out) => controls.input.read(out));
  const water = readWaterOverride(new URLSearchParams(window.location.search));
  const loop = createLoop({
    step(dtSeconds) {
      game.step(dtSeconds);
      if (import.meta.env.DEV) logInput(game.input);
    },
    render(_alpha, frameSeconds) {
      view.update(game.state, frameSeconds, water);
      view.render();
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
  applyDebugView(view.camera, (import.meta.env.DEV && params.get('camera')) || 'start');
  const overlay = import.meta.env.DEV ? createDebugOverlay(root, renderer) : null;
  loading.remove();
  const controls = createControls(root, renderer.domElement);
  startLoop(view, controls, (frameSeconds) => overlay?.update(frameSeconds));
}

const root = document.querySelector<HTMLElement>('#app');
if (!root) throw new Error('Elemento #app não encontrado no index.html');
void main(root);
