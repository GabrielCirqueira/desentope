// Desenha tudo uma vez antes de jogar, para não engasgar depois.
import type { Object3D, PerspectiveCamera, Scene, WebGLRenderer } from 'three';

/**
 * Desenha uma vez tudo, inclusive o que ainda está escondido, atrás da tela de
 * carregamento. Sem isto a placa só recebe cada modelo quando ele aparece, e o jogo
 * engasga na troca de camada.
 */
export function aquecer(desenhista: WebGLRenderer, cena: Scene, camera: PerspectiveCamera): void {
  const mudou: Array<{ objeto: Object3D; visivel: boolean; escondido: boolean }> = [];
  cena.traverse((objeto) => {
    mudou.push({ objeto, visivel: objeto.visible, escondido: objeto.frustumCulled });
    objeto.visible = true;
    objeto.frustumCulled = false;
  });
  desenhista.render(cena, camera);
  for (const { objeto, visivel, escondido } of mudou) {
    objeto.visible = visivel;
    objeto.frustumCulled = escondido;
  }
}
