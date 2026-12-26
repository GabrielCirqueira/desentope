// Antes e depois: a praça desenhada duas vezes do ponto do começo, com todo o lodo e sem nenhum.
// Não guarda foto em lugar nenhum: desenha na hora de mostrar o resultado.

import { PerspectiveCamera, type Scene, type WebGLRenderer } from 'three';
import { WORLD } from '#configuracao/agua/agua-na-tela';
import { INTRO } from '#configuracao/jogador/camera';
import { PLAZA_BASE } from '#configuracao/regioes/mapa';
import { type RegionId, SLUDGE_TINT } from '#configuracao/regioes/regioes';
import { previewSludge, SLUDGE_UNIFORMS } from '#desenho/lodo/lodo';
import { REVIVAL_UNIFORMS } from '#desenho/praca/copas-que-voltam';

export interface Comparison {
  before: string;
  after: string;
}

export function captureComparison(
  renderer: WebGLRenderer,
  scene: Scene,
  setWater: (meters: number) => void,
  reflect: (scene: Scene, camera: PerspectiveCamera) => void,
  region: RegionId,
): Comparison {
  const canvas = renderer.domElement;
  const camera = new PerspectiveCamera(42, canvas.width / canvas.height, 0.5, 500);
  camera.position.set(...INTRO.from);
  camera.lookAt(...INTRO.target);
  camera.layers.enableAll();

  const shot = (dirty: boolean): string => {
    const restore = previewSludge(dirty);
    const tint = SLUDGE_UNIFORMS.uSludgeTint.value;
    const shown = [tint.x, tint.y, tint.z] as const;
    tint.set(...SLUDGE_TINT[region]);
    REVIVAL_UNIFORMS.uAlive.value.fill(dirty ? 0 : 1);
    const water = dirty ? PLAZA_BASE.waterMeters : WORLD.plazaFinalWaterMeters;
    setWater(region === 'park' ? 0 : water);
    reflect(scene, camera);
    renderer.clear();
    renderer.render(scene, camera);
    // Lido na mesma tarefa do desenho: depois dela a placa pode apagar a tela.
    const image = canvas.toDataURL('image/jpeg', 0.85);
    restore();
    tint.set(...shown);
    return image;
  };

  // De tão alto, a névoa lavaria a foto inteira: afasta só durante as duas.
  const fog = scene.fog as { near: number; far: number } | null;
  const reach = fog ? { near: fog.near, far: fog.far } : null;
  if (fog) Object.assign(fog, { near: 1e4, far: 2e4 });
  const images = { before: shot(true), after: shot(false) };
  if (fog && reach) Object.assign(fog, reach);
  return images;
}
