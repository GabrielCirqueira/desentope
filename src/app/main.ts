import type { WebGLRenderer } from 'three';
import { FLOOR_MODELS } from '../config/floor-tools';
import { LAYERS } from '../config/layers';
import type { ModelName } from '../config/models';
import { QUALITY_PRESETS } from '../config/quality';
import type { Platform } from '../platform/platform';
import { createWebPlatform } from '../platform/web';
import { createAdaptiveResolution } from '../render/adaptive-resolution';
import { createDebugOverlay } from '../render/debug-overlay';
import { isSoftwareRenderer, probeGpuName } from '../render/gpu-info';
import {
  getDetailedTargetModels,
  getLayerModels,
  getPlazaModels,
  getRareModels,
  getTargetModels,
  getToolModels,
} from '../render/layer-assets';
import { createModelStore, ModelLoadError } from '../render/model-loader';
import { createPerfRecorder } from '../render/perf-recorder';
import { resolveLevel } from '../render/quality-manager';
import { getRegionModels } from '../render/region-view';
import { createRenderer } from '../render/renderer';
import { getReopeningModels } from '../render/reopening-view';
import { createSceneView, type SceneView } from '../render/scene';
import { createLoadingScreen } from '../ui/screens/loading';
import { applyDebugView } from './debug-view';
import { loadFonts } from './fonts';
import type { Game } from './game';
import { createPlayLog } from './play-log';
import { pickAutoLevel, startQualityWatch } from './quality';
import { createSampler } from './samples';
import type { Screens } from './screens';
import { startSession } from './session';
import { sanitizeSettings } from './settings-store';
import type { StageDeps } from './stage';
import { readSettings, readStored, type Stored } from './storage';

/** Atalhos de endereço: `?camera=mid`, `?water=2`, `?nolock`. Só em desenvolvimento. */
function readDevParams() {
  const params = new URLSearchParams(import.meta.env.DEV ? window.location.search : '');
  const water = params.get('water');
  return {
    camera: params.get('camera'),
    water: water === null ? undefined : Number(water),
    /** Fotos e medições: sem aviso de desempenho na frente. */
    quiet: params.has('soak'),
    /** O palco de provas: o relógio só anda quando o roteiro manda. */
    stage: params.has('palco'),
    // A foto da abertura para nela.
    skipMenu:
      params.get('tela') !== 'Abertura' &&
      (params.has('nolock') || params.has('camera') || params.has('water')),
  };
}

/** As ferramentas de chão e o placar. */
const getFloorModels = (): ModelName[] => [
  ...Object.values(FLOOR_MODELS).map((entry) => entry.model),
  'scoreboard',
  'fountain',
];

/** O medidor de desenvolvimento, que não entra nas fotos das telas (`?tela=`). */
function devOverlay(...args: Parameters<typeof createDebugOverlay>) {
  if (!import.meta.env.DEV || /tela=|palco/.test(window.location.search)) return null;
  return createDebugOverlay(...args);
}

function devLevel(search: string): keyof typeof QUALITY_PRESETS | null {
  const asked = new URLSearchParams(search).get('nivel');
  return asked && asked in QUALITY_PRESETS ? (asked as keyof typeof QUALITY_PRESETS) : null;
}

/** A foto do carregamento, só em desenvolvimento. */
function holdsLoadingShot(loading: ReturnType<typeof createLoadingScreen>): boolean {
  if (!import.meta.env.DEV || !window.location.search.includes('tela=Carregando')) return false;
  loading.setProgress(0.67);
  Object.assign(window, { __ready: true });
  return true;
}

/** O nível escolhido nas opções ou, no automático, o guardado para esta placa. */
async function chooseLevel(
  platform: Platform,
  choice: Parameters<typeof resolveLevel>[0],
  gpuName: string | null,
  softwareRenderer: boolean,
) {
  // `?nivel=high` força o nível nas fotos, só em desenvolvimento.
  const forced = import.meta.env.DEV ? devLevel(window.location.search) : null;
  if (forced) return forced;
  const ruleLevel = resolveLevel(choice, softwareRenderer);
  return choice === 'auto' ? await pickAutoLevel(platform, gpuName, ruleLevel) : ruleLevel;
}

/** Só em desenvolvimento: ganchos que as fotos e as medições usam. */
function exposeDebug(
  renderer: WebGLRenderer,
  view: SceneView,
  level: string,
  gpuName: string | null | undefined,
): void {
  Object.assign(window, {
    __quality: { level, gpuName },
    __view: view,
    __programs: () => renderer.info.programs?.length ?? 0,
    __memory: () => ({ ...renderer.info.memory }),
    // Ler um pixel obriga a placa a terminar o desenho: sem isto a medição conta só o pedido.
    __sync: () => {
      const gl = renderer.getContext();
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    },
  });
}

/** Uma partida salva na feira ou no parque precisa dos modelos da região antes de abrir. */
/** Os modelos da região salva, para virem junto com os da praça (F43). */
function savedRegionModels(stored: Stored) {
  const region = stored.save.status === 'ok' ? stored.save.snapshot.region : undefined;
  return region && region !== 'plaza' ? getRegionModels(region) : [];
}

async function prepareSavedRegion(view: SceneView, stored: Stored): Promise<void> {
  const region = stored.save.status === 'ok' ? stored.save.snapshot.region : undefined;
  if (region && region !== 'plaza') await view.prepareRegion(region);
}

/** `?tela=<Nome>`; as `Partida*` já começam numa região de fora, que se carrega antes. */
async function openDevTela(
  tela: string,
  { view, game, screens }: { view: SceneView; game: Game; screens: Screens },
): Promise<void> {
  if (tela.startsWith('Partida')) {
    await view.prepareRegion('market');
    await view.prepareRegion('park');
  }
  (await import('./dev-screens')).openDevScreen(tela, game, screens);
}

/** Só em desenvolvimento: os atalhos de endereço, as telas prontas e o palco de provas. */
async function openDevHooks(deps: StageDeps, stage: boolean): Promise<void> {
  const { search } = window.location;
  const { applyDevJump } = await import('./dev-jump');
  applyDevJump(deps.game, search);
  // `?tela=<Nome>`: a tela já no estado da foto do design.
  const tela = new URLSearchParams(search).get('tela');
  if (tela) await openDevTela(tela, deps);
  if (stage) (await import('./stage')).openStage(deps);
  // Só para a partida automática de `tests/soak`.
  if (search.includes('soak')) Object.assign(window, { __game: deps.game });
}

async function main(root: HTMLElement): Promise<void> {
  const loading = createLoadingScreen(root);
  await loadFonts();
  if (holdsLoadingShot(loading)) return;
  const platform = createWebPlatform();
  // O antialias só vale na criação do desenho: o nível sai antes dele.
  const choice = sanitizeSettings(await readSettings(platform)).quality;
  const gpuName = probeGpuName();
  const softwareRenderer = isSoftwareRenderer(gpuName);
  const level = await chooseLevel(platform, choice, gpuName, softwareRenderer);
  const preset = QUALITY_PRESETS[level];
  const renderer = createRenderer(root, level);
  const models = createModelStore(preset.modelsDir, preset.detailShadows);
  const stored = await readStored(platform);
  const ahead = savedRegionModels(stored);
  try {
    const used = [
      ...getLayerModels(LAYERS.length),
      ...getToolModels(),
      ...getRareModels(),
      ...getTargetModels(),
      ...getFloorModels(),
    ];
    // No nível Leve a região salva usa a mesma pasta; nos outros, a leve, logo abaixo.
    if (preset.modelsDir === 'models-light') used.push(...ahead);
    await models.load(used, (ratio) => loading.setProgress(ratio * 0.8));
    // O mapa da praça só existe na versão leve (a normal dele nunca é desenhada); os alvos usam a
    // leve de longe e a normal de perto.
    const light = [...getDetailedTargetModels(), ...getPlazaModels(), ...getReopeningModels()];
    light.push(...ahead);
    await models.loadLight(light, (ratio) => loading.setProgress(0.8 + ratio * 0.2));
  } catch (error) {
    console.error(error);
    const file = error instanceof ModelLoadError ? error.file : String(error);
    loading.fail(file, platform.quit);
    return;
  }
  // A foto do carregamento para nele.
  const view = createSceneView(renderer, models, preset);
  await prepareSavedRegion(view, stored);
  const dev = readDevParams();
  const fixedView = applyDebugView(view.camera, dev.camera);
  const overlay = devOverlay(root, renderer, `${level} · ${choice} · ${gpuName ?? '?'}`);
  const perf = import.meta.env.DEV ? createPerfRecorder(renderer) : null;
  if (perf) Object.assign(window, { __perf: perf });
  const resolution = createAdaptiveResolution(renderer, root, preset);
  const watchQuality = startQualityWatch({
    root,
    platform,
    level,
    choice,
    softwareRenderer,
    gpuName,
  });
  if (import.meta.env.DEV) exposeDebug(renderer, view, level, gpuName);
  loading.remove();
  let playLog: ReturnType<typeof createPlayLog> | null = null;
  const { game, screens, loop } = startSession({
    watchQuality: dev.quiet ? () => false : watchQuality,
    ...{ root, canvas: renderer.domElement, view, fixedView },
    ...{ platform, stored },
    water: dev.water,
    skipMenu: dev.skipMenu,
    manualClock: dev.stage,
    onFrame(frameSeconds) {
      resolution.add(frameSeconds);
      overlay?.update(frameSeconds);
      perf?.add(frameSeconds);
      playLog?.add(frameSeconds);
    },
  });
  createSampler(platform, game);
  if (import.meta.env.DEV) await openDevHooks({ view, game, screens, loop, platform }, dev.stage);
  // Só em desenvolvimento: o que a pessoa fez, para o relatório do tópico 53 (`window.__playLog`).
  if (import.meta.env.DEV) playLog = createPlayLog(game);
}

const root = document.querySelector<HTMLElement>('#app');
if (!root) throw new Error('Elemento #app não encontrado no index.html');
void main(root);
