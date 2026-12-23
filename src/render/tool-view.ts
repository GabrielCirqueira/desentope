import { type Object3D, PerspectiveCamera, Scene, type WebGLRenderer } from 'three';
import { CAMERA } from '../config/camera';
import { FEEL } from '../config/feel';
import { TOOL_FOV_DEGREES, TOOL_POSES } from '../config/tool-view';
import type { ToolId } from '../config/tools';
import { addLights } from './lights';
import type { ModelStore } from './model-loader';

export interface ToolView {
  setTool(tool: ToolId): void;
  /** No menu a ferramenta não aparece. */
  setVisible(visible: boolean): void;
  setAspect(aspect: number): void;
  /** A mão avança e volta a cada puxada. */
  kick(): void;
  update(dtSeconds: number): void;
  /** Desenha por cima do mundo, para a ferramenta nunca entrar numa parede. */
  render(renderer: WebGLRenderer): void;
}

export function createToolView(models: ModelStore): ToolView {
  const scene = new Scene();
  addLights(scene);
  const camera = new PerspectiveCamera(TOOL_FOV_DEGREES, 1, CAMERA.nearMeters, 10);
  let shown: ToolId | null = null;
  let object: Object3D | null = null;
  let kickLeft = 0;

  return {
    setVisible(visible) {
      scene.visible = visible;
    },
    setTool(tool) {
      if (tool === shown) return;
      shown = tool;
      if (object) scene.remove(object);
      const pose = TOOL_POSES[tool];
      object = models.getModel(pose.model).clone();
      object.position.set(...pose.position);
      object.rotation.set(...pose.rotation);
      object.scale.setScalar(pose.scale);
      scene.add(object);
    },
    setAspect(aspect) {
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
    },
    kick() {
      kickLeft = FEEL.tool.seconds;
    },
    update(dtSeconds) {
      if (!object || !shown) return;
      kickLeft = Math.max(0, kickLeft - dtSeconds);
      const push = Math.sin(Math.PI * (1 - kickLeft / FEEL.tool.seconds));
      const [x, y, z] = TOOL_POSES[shown].position;
      object.position.set(x, y - push * FEEL.tool.dipMeters, z - push * FEEL.tool.reachMeters);
    },
    render(renderer) {
      renderer.clearDepth();
      renderer.render(scene, camera);
    },
  };
}
