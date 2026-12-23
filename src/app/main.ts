import { ACTIVE_LAYERS } from '../config/build';
import { createWebPlatform } from '../platform/web';
import { createAdaptiveResolution } from '../render/adaptive-resolution';
import { createDebugOverlay } from '../render/debug-overlay';
import { getLayerModels, getRareModels, getToolModels } from '../render/layer-assets';
import { createModelStore, ModelLoadError } from '../render/model-loader';
import { createPerfRecorder } from '../render/perf-recorder';
import { createRenderer } from '../render/renderer';
import { createSceneView } from '../render/scene';
import { createLoadingScreen } from '../ui/screens/loading';
import { applyDebugView } from './debug-view';
import { startSession } from './session';
import { readStored } from './storage';

/** Atalhos de endereço: `?camera=mid`, `?water=2`, `?nolock`. Só em desenvolvimento. */
function readDevParams() {
  const params = new URLSearchParams(import.meta.env.DEV ? window.location.search : '');
  const water = params.get('water');
  return {
    camera: params.get('camera'),
    water: water === null ? undefined : Number(water),
    skipMenu: params.has('nolock') || params.has('camera') || params.has('water'),
  };
}

async function main(root: HTMLElement): Promise<void> {
  const loading = createLoadingScreen(root);
  const models = createModelStore();
  const renderer = createRenderer(root);
  try {
    const extra = [...getLayerModels(ACTIVE_LAYERS), ...getToolModels(), ...getRareModels()];
    await models.load('lote1', loading.setProgress, extra);
  } catch (error) {
    console.error(error);
    loading.fail(error instanceof ModelLoadError ? error.file : String(error));
    return;
  }
  const view = createSceneView(renderer, models);
  const platform = createWebPlatform();
  const stored = await readStored(platform);
  const dev = readDevParams();
  const fixedView = applyDebugView(view.camera, dev.camera);
  const overlay = import.meta.env.DEV ? createDebugOverlay(root, renderer) : null;
  const perf = import.meta.env.DEV ? createPerfRecorder(renderer) : null;
  if (perf) Object.assign(window, { __perf: perf });
  const resolution = createAdaptiveResolution(renderer, root);
  loading.remove();
  const game = startSession({
    ...{ root, canvas: renderer.domElement, view, fixedView },
    ...{ platform, stored },
    water: dev.water,
    skipMenu: dev.skipMenu,
    onFrame(frameSeconds) {
      resolution.add(frameSeconds);
      overlay?.update(frameSeconds);
      perf?.add(frameSeconds);
    },
  });
  // Só para a partida automática de `tests/soak`.
  if (import.meta.env.DEV && window.location.search.includes('soak')) {
    Object.assign(window, { __game: game });
  }
}

const root = document.querySelector<HTMLElement>('#app');
if (!root) throw new Error('Elemento #app não encontrado no index.html');
void main(root);
