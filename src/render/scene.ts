import { PerspectiveCamera, Scene, Vector3, type WebGLRenderer } from 'three';
import { ACTIVE_LAYERS } from '../config/build';
import { CAMERA } from '../config/camera';
import { LIGHTING } from '../config/lighting';
import type { QualityPreset } from '../config/quality';
import { aimAtPile } from '../sim/aim';
import type { GameEvent } from '../sim/events';
import { getRemainingPieces, getTotalPieces } from '../sim/progress';
import type { GameState } from '../sim/state';
import { getTool } from '../sim/stats';
import { addRepeatedProps } from './buildings';
import { createDumpsterView } from './dumpster-view';
import { createConfetti } from './effects/confetti';
import { getSwirl } from './effects/whirlpool';
import { createFinaleView } from './finale-view';
import { addLights } from './lights';
import { createLoosePieces } from './loose-pieces';
import type { ModelStore } from './model-loader';
import { renderRareSheet } from './model-thumbnails';
import { createPileBlocks } from './pile-blocks';
import { createPlatformView } from './platform-view';
import { addPlaza } from './plaza';
import { createPullEffects } from './pull-effects';
import { createRareView } from './rare-view';
import { fitRenderer } from './renderer';
import { createShelfView } from './shelf-view';
import { addSky } from './sky';
import { createToolView, type ToolView } from './tool-view';
import { warmUp } from './warm-up';
import { createWaterView } from './water-view';
import { createWeatherView } from './weather';

export interface SceneView {
  readonly scene: Scene;
  readonly camera: PerspectiveCamera;
  render(): void;
  /** Lê o estado e acerta o que se move. `waterOverride` é o atalho de desenvolvimento. */
  update(state: GameState, frameSeconds: number, waterOverride?: number): void;
  /** Resposta visual a um evento das regras. */
  react(event: GameEvent, state: GameState): void;
  /** Depois de posicionar a câmera no quadro. */
  shake(frameSeconds: number): void;
  setShakeScale(scale: number): void;
  setToolVisible(visible: boolean): void;
  /** Miniaturas dos raros, desenhadas na primeira vez que forem pedidas. */
  getRareSheet(): string;
  /** O botão de puxar está segurado. */
  setPulling(held: boolean): void;
  /** A sombra só é refeita quando algo grande muda. */
  invalidateShadows(): void;
}

/** Tudo dos raros: os da pilha, os da prateleira e as miniaturas. */
function createRares(
  scene: Scene,
  camera: PerspectiveCamera,
  renderer: WebGLRenderer,
  models: ModelStore,
) {
  const inPile = createRareView(scene, camera, models);
  const shelfModel = scene.getObjectByName('shelf');
  if (!shelfModel) throw new Error('A praça não tem a prateleira');
  const shelf = createShelfView(shelfModel, models);
  const aim = new Vector3();
  let sheet = '';
  return {
    react: inPile.react,
    update(state: GameState, dtSeconds: number): void {
      inPile.update(state, dtSeconds, aimAtPile(state, aim) ? aim : null);
      shelf.update(state);
    },
    getSheet(): string {
      sheet ||= renderRareSheet(renderer, models);
      return sheet;
    },
  };
}

/** Céu, luzes e água, que mudam juntos conforme a partida anda. */
function createSkyAndWater(scene: Scene, refreshShadows: () => void) {
  addSky(scene);
  const { ambient, sun } = addLights(scene);
  const water = createWaterView();
  scene.add(water.mesh);
  const weather = createWeatherView({ scene, ambient, sun, water: water.color, refreshShadows });
  return {
    update(state: GameState, dtSeconds: number, waterOverride?: number): void {
      water.update(waterOverride ?? state.waterMeters, dtSeconds);
      water.setSwirl(getSwirl(state.finale));
      const total = getTotalPieces(state.layerCount);
      weather.update(1 - getRemainingPieces(state) / total, dtSeconds);
    },
  };
}

function createDumpster(scene: Scene, models: ModelStore) {
  const model = scene.getObjectByName('dumpster');
  if (!model) throw new Error('A praça não tem a coleta');
  return createDumpsterView(scene, models, model, ACTIVE_LAYERS);
}

function followWindowSize(
  renderer: WebGLRenderer,
  camera: PerspectiveCamera,
  tool: ToolView,
  maxRenderPixels: number,
): void {
  window.addEventListener('resize', () => {
    const parent = renderer.domElement.parentElement;
    if (!parent) return;
    camera.aspect = parent.clientWidth / parent.clientHeight;
    camera.updateProjectionMatrix();
    tool.setAspect(camera.aspect);
    fitRenderer(renderer, parent, maxRenderPixels);
  });
}

/** O tampão no cano e o confete de quando tudo acaba. */
function createEnding(scene: Scene, models: ModelStore) {
  const plug = createFinaleView(scene, models);
  const confetti = createConfetti(scene);
  return {
    update(state: GameState, dtSeconds: number): void {
      plug.update(state, dtSeconds);
      confetti.update(dtSeconds);
    },
    react(event: GameEvent): void {
      if (event.type === 'finaleEnded') confetti.burst();
    },
  };
}

export function createSceneView(
  renderer: WebGLRenderer,
  models: ModelStore,
  preset: QualityPreset,
): SceneView {
  const scene = new Scene();
  const { clientWidth, clientHeight } = renderer.domElement;
  const camera = new PerspectiveCamera(
    CAMERA.fovDegrees,
    clientWidth / clientHeight,
    CAMERA.nearMeters,
    CAMERA.farMeters,
  );
  const sky = createSkyAndWater(scene, () => {
    renderer.shadowMap.needsUpdate = true;
  });
  addPlaza(scene, models);
  addRepeatedProps(scene, models);
  const platform = createPlatformView(scene, models);
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const blocks = createPileBlocks(scene, models, ACTIVE_LAYERS);
  const pieces = createLoosePieces(scene, models, ACTIVE_LAYERS, preset.loosePieces);
  const tool = createToolView(models);
  tool.setAspect(camera.aspect);
  // O mundo e a ferramenta são dois desenhos: limpar e contar fica por nossa conta.
  renderer.autoClear = false;
  renderer.info.autoReset = false;
  let shadowLayer = -1;
  // Com a câmera no alto, a ferramenta na mão sobraria na tela.
  let overview = false;
  let shadowWater = 0;
  const dumpster = createDumpster(scene, models);
  const effects = createPullEffects(scene, camera, models, tool, ACTIVE_LAYERS);

  const rares = createRares(scene, camera, renderer, models);
  const finale = createEnding(scene, models);

  followWindowSize(renderer, camera, tool, preset.maxRenderPixels);

  warmUp(renderer, scene, camera);
  renderer.shadowMap.needsUpdate = true;

  return {
    scene,
    camera,
    render() {
      renderer.info.reset();
      renderer.clear();
      renderer.render(scene, camera);
      if (!overview) tool.render(renderer);
    },
    update(state, frameSeconds, waterOverride) {
      sky.update(state, frameSeconds, waterOverride);
      platform.update(state, frameSeconds);
      blocks.update(state, frameSeconds);
      pieces.update(state, frameSeconds);
      tool.setTool(getTool(state.levels.strength));
      tool.update(frameSeconds);
      rares.update(state, frameSeconds);
      finale.update(state, frameSeconds);
      overview = state.finale.stage === 'draining';
      effects.follow(state);
      effects.update(frameSeconds);
      dumpster.update(frameSeconds);
      const sank = Math.abs(shadowWater - state.waterMeters) > LIGHTING.shadowRefreshMeters;
      if (sank || shadowLayer !== state.layerIndex) {
        shadowWater = state.waterMeters;
        shadowLayer = state.layerIndex;
        renderer.shadowMap.needsUpdate = true;
      }
    },
    react(event, state) {
      rares.react(event, effects.burst);
      effects.react(event, state);
      dumpster.react(event, state);
      finale.react(event);
    },
    shake: effects.shake,
    setShakeScale: effects.setShakeScale,
    setToolVisible: tool.setVisible,
    setPulling: tool.setPulling,
    getRareSheet: rares.getSheet,
    invalidateShadows() {
      renderer.shadowMap.needsUpdate = true;
    },
  };
}
