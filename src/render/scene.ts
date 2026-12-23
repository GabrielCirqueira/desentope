import { PerspectiveCamera, Scene, type WebGLRenderer } from 'three';
import { CAMERA } from '../config/camera';
import { WORLD } from '../config/world';
import { addRepeatedProps } from './buildings';
import { addLights } from './lights';
import type { ModelStore } from './model-loader';
import { addPlaza } from './plaza';
import { addSky } from './sky';
import { castShadows } from './static-object';

export interface SceneView {
  readonly scene: Scene;
  readonly camera: PerspectiveCamera;
  render(): void;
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
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;

  window.addEventListener('resize', () => {
    const parent = renderer.domElement.parentElement;
    if (!parent) return;
    camera.aspect = parent.clientWidth / parent.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(parent.clientWidth, parent.clientHeight);
  });

  return {
    scene,
    camera,
    render: () => renderer.render(scene, camera),
    invalidateShadows() {
      renderer.shadowMap.needsUpdate = true;
    },
  };
}
