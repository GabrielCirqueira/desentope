import { PerspectiveCamera, Scene, type WebGLRenderer } from 'three';
import { ACTIVE_LAYERS } from '../config/build';
import { CAMERA } from '../config/camera';
import { WORLD } from '../config/world';
import type { GameEvent } from '../sim/events';
import type { GameState } from '../sim/state';
import { getTool } from '../sim/stats';
import { getWaterLevel } from '../sim/water';
import { addRepeatedProps } from './buildings';
import { addLights } from './lights';
import { createLoosePieces } from './loose-pieces';
import type { ModelStore } from './model-loader';
import { createPileBlocks } from './pile-blocks';
import { addPlaza } from './plaza';
import { createPullEffects } from './pull-effects';
import { addSky } from './sky';
import { castShadows } from './static-object';
import { createToolView } from './tool-view';
import { createWaterView } from './water-view';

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
  /** A sombra só é refeita quando algo grande muda. */
  invalidateShadows(): void;
}

// Provisório até o tópico 14, que faz a plataforma seguir a água.
function addPlatform(scene: Scene, models: ModelStore): void {
  const platform = models.getModel('platform').clone();
  platform.position.y = WORLD.initialWaterMeters;
  const rise = WORLD.sidewalkHeightMeters - WORLD.initialWaterMeters - WORLD.platformDeckMeters;
  const ramp = platform.getObjectByName('ramp');
  if (ramp) ramp.rotation.x = -Math.atan2(rise, WORLD.rampRunMeters);
  castShadows(platform);
  scene.add(platform);
}

export function createSceneView(renderer: WebGLRenderer, models: ModelStore): SceneView {
  const scene = new Scene();
  const { clientWidth, clientHeight } = renderer.domElement;
  const camera = new PerspectiveCamera(
    CAMERA.fovDegrees,
    clientWidth / clientHeight,
    CAMERA.nearMeters,
    CAMERA.farMeters,
  );
  addSky(scene);
  addLights(scene);
  addPlaza(scene, models);
  addRepeatedProps(scene, models);
  addPlatform(scene, models);
  const water = createWaterView();
  scene.add(water.mesh);
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const blocks = createPileBlocks(scene, models, ACTIVE_LAYERS);
  const pieces = createLoosePieces(scene, models, ACTIVE_LAYERS);
  const tool = createToolView(models);
  tool.setAspect(camera.aspect);
  // O mundo e a ferramenta são dois desenhos: limpar e contar fica por nossa conta.
  renderer.autoClear = false;
  renderer.info.autoReset = false;
  let shadowLayer = -1;
  const effects = createPullEffects(scene, camera, models, tool, ACTIVE_LAYERS);

  window.addEventListener('resize', () => {
    const parent = renderer.domElement.parentElement;
    if (!parent) return;
    camera.aspect = parent.clientWidth / parent.clientHeight;
    camera.updateProjectionMatrix();
    tool.setAspect(camera.aspect);
    renderer.setSize(parent.clientWidth, parent.clientHeight);
  });

  return {
    scene,
    camera,
    render() {
      renderer.info.reset();
      renderer.clear();
      renderer.render(scene, camera);
      tool.render(renderer);
    },
    update(state, frameSeconds, waterOverride) {
      water.update(waterOverride ?? getWaterLevel(state), frameSeconds);
      blocks.update(state, frameSeconds);
      pieces.update(state, frameSeconds);
      tool.setTool(getTool(state.levels.strength));
      tool.update(frameSeconds);
      effects.update(frameSeconds);
      if (shadowLayer !== state.layerIndex) {
        shadowLayer = state.layerIndex;
        renderer.shadowMap.needsUpdate = true;
      }
    },
    react: effects.react,
    shake: effects.shake,
    invalidateShadows() {
      renderer.shadowMap.needsUpdate = true;
    },
  };
}
