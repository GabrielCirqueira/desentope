import type { Object3D, PerspectiveCamera, Scene, WebGLRenderer } from 'three';

/**
 * Desenha uma vez tudo, inclusive o que ainda está escondido, atrás da tela de
 * carregamento. Sem isto a placa só recebe cada modelo quando ele aparece, e o jogo
 * engasga na troca de camada.
 */
export function warmUp(renderer: WebGLRenderer, scene: Scene, camera: PerspectiveCamera): void {
  const changed: Array<{ object: Object3D; visible: boolean; culled: boolean }> = [];
  scene.traverse((object) => {
    changed.push({ object, visible: object.visible, culled: object.frustumCulled });
    object.visible = true;
    object.frustumCulled = false;
  });
  renderer.render(scene, camera);
  for (const { object, visible, culled } of changed) {
    object.visible = visible;
    object.frustumCulled = culled;
  }
}
