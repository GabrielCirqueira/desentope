import { PerspectiveCamera, Scene, type WebGLRenderer } from 'three';
import { TARGET_COUNT } from '../config/areas';
import { CAMERA } from '../config/camera';
import { DRAW } from '../config/draw-distance';
import { LAYERS } from '../config/layers';
import { getLowArea, PLAZA_BASE } from '../config/layout';
import { LIGHTING } from '../config/lighting';
import type { QualityPreset } from '../config/quality';
import type { GameEvent } from '../sim/events';
import { getRemainingPieces, getTotalPieces } from '../sim/progress';
import type { GameState } from '../sim/state';
import { type Comparison, captureComparison } from './before-after';
import { getSwirl } from './effects/whirlpool';
import { setGlow } from './glow';
import { createHandTool } from './hand-tool';
import { createImpacts } from './impacts';
import { addLayout } from './layout-view';
import { addLights } from './lights';
import type { ModelStore } from './model-loader';
import { createPullEffects } from './pull-effects';
import { fitRenderer } from './renderer';
import {
  createBigObjects,
  createCleaning,
  createEnding,
  createRares,
  createRevival,
} from './scene-parts';
import { addSky } from './sky';
import { addSkyline } from './skyline';
import { createTargetsView } from './targets-view';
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
  /** 1 é o normal; menos, com "reduzir brilhos". */
  setGlowScale(scale: number): void;
  setToolVisible(visible: boolean): void;
  /** A mão se desloca do lugar de sempre, em metros, no espaço dos olhos. */
  setHandSway(x: number, y: number, z: number): void;
  /** Miniaturas dos raros, desenhadas na primeira vez que forem pedidas. */
  getRareSheet(): string;
  /** O botão de puxar está segurado. */
  setPulling(held: boolean): void;
  /** A sombra só é refeita quando algo grande muda. */
  invalidateShadows(): void;
  /** O texto do placar na fachada: quem chama traduz. */
  setScoreboard(text: string): void;
  /** As duas imagens do antes e depois. */
  compare(state: GameState): Comparison;
}

/** Céu, luzes e água, que mudam juntos conforme a partida anda. */
function createSkyAndWater(
  scene: Scene,
  renderer: WebGLRenderer,
  preset: QualityPreset,
  refreshShadows: () => void,
) {
  const sky = addSky(scene, renderer);
  const { ambient, sun } = addLights(scene, preset.shadowMapSize);
  const water = createWaterView(getLowArea(PLAZA_BASE), sky, renderer, preset.reflection);
  scene.add(water.mesh);
  const weather = createWeatherView({
    scene,
    sky,
    ambient,
    sun,
    water: water.color,
    refreshShadows,
  });
  return {
    sunDirection: sky.sunDirection,
    reflect: water.reflect,
    update(state: GameState, dtSeconds: number, waterMeters: number): void {
      sky.tick(dtSeconds);
      water.update(waterMeters, dtSeconds, sky.sunDirection);
      water.setSwirl(getSwirl(state.finale));
      const total = getTotalPieces();
      weather.update(1 - getRemainingPieces(state) / total, dtSeconds);
    },
  };
}

function followWindowSize(
  renderer: WebGLRenderer,
  camera: PerspectiveCamera,
  tool: ToolView,
  preset: QualityPreset,
): void {
  const parent = renderer.domElement.parentElement;
  if (!parent) return;
  // Observa o elemento, não a janela: o evento da janela pode chegar antes de o tamanho novo valer.
  new ResizeObserver(() => {
    camera.aspect = parent.clientWidth / parent.clientHeight;
    camera.updateProjectionMatrix();
    tool.setAspect(camera.aspect);
    fitRenderer(renderer, parent, preset);
  }).observe(parent);
}

function takeOverRenderer(renderer: WebGLRenderer): void {
  // A sombra só é refeita quando algo grande muda.
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  // O mundo e a ferramenta são dois desenhos: limpar e contar fica por nossa conta.
  renderer.autoClear = false;
  renderer.info.autoReset = false;
}

/** A câmera do jogo vê também a camada do que fica fora do reflexo. */
function createCamera({ clientWidth, clientHeight }: HTMLCanvasElement): PerspectiveCamera {
  const aspect = clientWidth / clientHeight;
  const { fovDegrees, nearMeters, farMeters } = CAMERA;
  const camera = new PerspectiveCamera(fovDegrees, aspect, nearMeters, farMeters);
  camera.layers.enable(DRAW.unreflectedLayer);
  return camera;
}

/** A sombra é parada: só se redesenha quando a água ou a área mudam. */
function createShadowRefresh(renderer: WebGLRenderer) {
  let shadowLayer = -1;
  let shadowWater = 0;
  return (state: GameState): void => {
    const sank = Math.abs(shadowWater - state.waterMeters) > LIGHTING.shadowRefreshMeters;
    if (!sank && shadowLayer === state.layerIndex) return;
    shadowWater = state.waterMeters;
    shadowLayer = state.layerIndex;
    renderer.shadowMap.needsUpdate = true;
  };
}

export function createSceneView(
  renderer: WebGLRenderer,
  models: ModelStore,
  preset: QualityPreset,
): SceneView {
  const scene = new Scene();
  const camera = createCamera(renderer.domElement);
  const sky = createSkyAndWater(scene, renderer, preset, () => {
    renderer.shadowMap.needsUpdate = true;
  });
  addLayout(scene, models, PLAZA_BASE);
  addSkyline(scene);
  const targets = createTargetsView(scene, models, preset, TARGET_COUNT);
  const revival = createRevival(scene);
  const cleaning = createCleaning(scene, camera, models);
  const tool = createToolView(models);
  tool.setAspect(camera.aspect);
  takeOverRenderer(renderer);
  // Com a câmera no alto, a ferramenta na mão sobraria na tela.
  let overview = false;
  const refreshShadow = createShadowRefresh(renderer);
  const impacts = createImpacts(scene, models);
  const effects = createPullEffects(scene, camera, models, tool, LAYERS.length);
  const updateHand = createHandTool(tool);
  const bigObjects = createBigObjects(scene, models, impacts, effects);
  const rares = createRares(scene, camera, renderer, models);
  const finale = createEnding(scene, models);
  followWindowSize(renderer, camera, tool, preset);

  warmUp(renderer, scene, camera);
  renderer.shadowMap.needsUpdate = true;

  return {
    scene,
    camera,
    compare: (state) =>
      captureComparison(renderer, scene, (meters) => sky.update(state, 0, meters), sky.reflect),
    render() {
      renderer.info.reset();
      if (!overview) sky.reflect(scene, camera);
      renderer.clear();
      renderer.render(scene, camera);
      // Com a ferramenta de chão na mão, a mão vazia não aparece.
      if (!overview && !cleaning.isHeld()) tool.render(renderer);
    },
    update(state, frameSeconds, waterOverride) {
      if (impacts.holds(frameSeconds)) return;
      const water = impacts.waterMeters(state, frameSeconds, waterOverride);
      sky.update(state, frameSeconds, water);
      models.updateSurfaces(frameSeconds, water, sky.sunDirection);
      updateHand(state);
      tool.update(frameSeconds);
      targets.update(state.targets, camera, water, state.aimTarget, frameSeconds);
      revival.update(state, frameSeconds);
      cleaning.update(state, frameSeconds);
      rares.update(state, frameSeconds);
      finale.update(state, frameSeconds);
      overview = state.finale.stage === 'draining';
      effects.follow(state);
      effects.update(frameSeconds);
      bigObjects.update(frameSeconds);
      impacts.update(state, water, frameSeconds);
      refreshShadow(state);
    },
    react(event, state) {
      rares.react(event, effects.burst);
      revival.react(event, state);
      targets.react(event, state);
      bigObjects.react(event, state);
      effects.react(event, state);
      impacts.react(event, state);
      finale.react(event);
    },
    shake: effects.shake,
    setGlowScale(scale) {
      setGlow(scene, scale);
    },
    setShakeScale(scale) {
      effects.setShakeScale(scale);
      impacts.setShakeScale(scale);
    },
    setToolVisible(visible) {
      tool.setVisible(visible);
      cleaning.setToolVisible(visible);
    },
    setHandSway: tool.setSway,
    setPulling: tool.setPulling,
    getRareSheet: rares.getSheet,
    setScoreboard: cleaning.setScoreboard,
    invalidateShadows() {
      renderer.shadowMap.needsUpdate = true;
    },
  };
}
