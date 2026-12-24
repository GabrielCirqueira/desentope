// Antes e depois: a praça desenhada duas vezes do ponto do começo, com todo o lodo e sem nenhum.
// Não guarda foto em lugar nenhum: desenha na hora de mostrar o resultado.
import { PerspectiveCamera, type Scene, type WebGLRenderer } from 'three';
import { INTRO } from '../config/camera';
import { PLAZA_BASE } from '../config/layout';
import { WORLD } from '../config/world';
import { REVIVAL_UNIFORMS } from './revival-uniforms';
import { previewSludge } from './sludge-view';

export interface Comparison {
  before: string;
  after: string;
}

export function captureComparison(
  renderer: WebGLRenderer,
  scene: Scene,
  setWater: (meters: number) => void,
  reflect: (scene: Scene, camera: PerspectiveCamera) => void,
): Comparison {
  const canvas = renderer.domElement;
  const camera = new PerspectiveCamera(55, canvas.width / canvas.height, 0.5, 500);
  camera.position.set(...INTRO.from);
  camera.lookAt(...INTRO.target);
  camera.layers.enableAll();

  const shot = (dirty: boolean): string => {
    const restore = previewSludge(dirty);
    REVIVAL_UNIFORMS.uAlive.value.fill(dirty ? 0 : 1);
    setWater(dirty ? PLAZA_BASE.waterMeters : WORLD.plazaFinalWaterMeters);
    reflect(scene, camera);
    renderer.clear();
    renderer.render(scene, camera);
    // Lido na mesma tarefa do desenho: depois dela a placa pode apagar a tela.
    const image = canvas.toDataURL('image/jpeg', 0.85);
    restore();
    return image;
  };

  return { before: shot(true), after: shot(false) };
}
