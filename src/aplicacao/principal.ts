import type { WebGLRenderer } from 'three';
import type { Screens } from '#aplicacao/abertura/caminhos-entre-telas';
import { loadFonts } from '#aplicacao/abertura/letras';
import { lightModels, mainModels } from '#aplicacao/abertura/modelos-usados';
import type { Game } from '#aplicacao/ciclo/jogo';
import { applyDebugView } from '#aplicacao/desenvolvimento/camera-fixa';
import type { StageDeps } from '#aplicacao/desenvolvimento/palco';
import { createPlayLog } from '#aplicacao/desenvolvimento/registro-de-tempo';
import { pickAutoLevel, startQualityWatch } from '#aplicacao/ligacoes/qualidade';
import { createSampler } from '#aplicacao/partida/amostras';
import { readSettings, readStored, type Stored } from '#aplicacao/partida/armazenamento';
import { sanitizeSettings } from '#aplicacao/partida/opcoes-guardadas';
import { startSession } from '#aplicacao/partida/sessao';
import { QUALITY_PRESETS } from '#configuracao/qualidade/niveis';
import { createSceneView, type SceneView } from '#desenho/cena/cena';
import { createRenderer } from '#desenho/cena/desenhista';
import { createModelStore, ModelLoadError } from '#desenho/cena/modelos/carregador';
import { resolveLevel } from '#desenho/qualidade/escolha-do-nivel';
import { createPerfRecorder } from '#desenho/qualidade/gravador-de-quadros';
import { createDebugOverlay } from '#desenho/qualidade/medidor-na-tela';
import { isSoftwareRenderer, probeGpuName } from '#desenho/qualidade/placa-de-video';
import { createAdaptiveResolution } from '#desenho/qualidade/resolucao-que-se-ajusta';
import { getRegionModels } from '#desenho/regioes/regiao';
import { createLoadingScreen } from '#interface/telas/entrada/carregando';
import { createWebPlatform } from '#plataforma/navegador';
import type { Platform } from '#plataforma/plataforma';
import '../interface/estilos/estilos.css';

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

/** Os modelos da região salva, para virem junto com os da praça (F43). */
function savedRegionModels(stored: Stored) {
  const region = stored.save.status === 'ok' ? stored.save.snapshot.region : undefined;
  return region && region !== 'plaza' ? getRegionModels(region) : [];
}

/** Uma partida salva na feira ou no parque precisa dos modelos da região antes de abrir. */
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
  (await import('#aplicacao/desenvolvimento/telas-prontas')).openDevScreen(tela, game, screens);
}

/** Só em desenvolvimento: os atalhos de endereço, as telas prontas e o palco de provas. */
async function openDevHooks(deps: StageDeps, stage: boolean): Promise<void> {
  const { search } = window.location;
  const { applyDevJump } = await import('#aplicacao/desenvolvimento/atalhos-de-endereco');
  applyDevJump(deps.game, search);
  // `?tela=<Nome>`: a tela já no estado da foto do design.
  const tela = new URLSearchParams(search).get('tela');
  if (tela) await openDevTela(tela, deps);
  if (stage) (await import('#aplicacao/desenvolvimento/palco')).openStage(deps);
  // Só para a partida automática de `testes/horas`.
  if (search.includes('soak')) Object.assign(window, { __game: deps.game });
}

async function main(root: HTMLElement): Promise<void> {
  const loading = createLoadingScreen(root);
  await loadFonts();
  if (holdsLoadingShot(loading)) return;
  const ready = import.meta.env.DEV
    ? await (await import('#aplicacao/desenvolvimento/partidas-prontas')).openReadyGame()
    : null;
  const platform = ready ?? createWebPlatform();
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
    const used = mainModels();
    // No nível Leve a região salva usa a mesma pasta; nos outros, a leve, logo abaixo.
    if (preset.modelsDir === 'models-light') used.push(...ahead);
    await models.load(used, (ratio) => loading.setProgress(ratio * 0.8));
    await models.loadLight([...lightModels(), ...ahead], (ratio) =>
      loading.setProgress(0.8 + ratio * 0.2),
    );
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
