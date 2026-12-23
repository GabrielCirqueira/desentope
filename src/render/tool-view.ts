import { type Object3D, PerspectiveCamera, Scene, type WebGLRenderer } from 'three';
import { CAMERA } from '../config/camera';
import { TOOL_FOV_DEGREES, TOOL_POSES } from '../config/tool-view';
import type { ToolId } from '../config/tools';
import { addLights } from './lights';
import type { ModelStore } from './model-loader';

export interface ToolView {
  setTool(tool: ToolId): void;
  setAspect(aspect: number): void;
  /** Desenha por cima do mundo, para a ferramenta nunca entrar numa parede. */
  render(renderer: WebGLRenderer): void;
}

export function createToolView(models: ModelStore): ToolView {
  const scene = new Scene();
  addLights(scene);
  const camera = new PerspectiveCamera(TOOL_FOV_DEGREES, 1, CAMERA.nearMeters, 10);
  let shown: ToolId | null = null;
  let object: Object3D | null = null;

  return {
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
    render(renderer) {
      renderer.clearDepth();
      renderer.render(scene, camera);
    },
  };
}
